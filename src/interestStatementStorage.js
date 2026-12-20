import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';
import { calculateDailyInterest } from './interestMath.js';

export const interestStatementStorageKey = 'savewise.interest-statement-entries.v1';
export const interestStatementUpdatedEvent = 'savewise:interest-statement-updated';
const calculationMethod = 'effective-daily-compound-v1';
const configByBankId = new Map(
  dailyInterestSimulationConfig.banks.map(config => [config.bankId, config])
);

export function getInterestStatementEntries() {
  const storedEntries = localStorage.getItem(interestStatementStorageKey);
  const entries = storedEntries ? JSON.parse(storedEntries) : [];
  if (!Array.isArray(entries) || entries.some(entry =>
    !entry ||
    typeof entry.id !== 'string' ||
    typeof entry.date !== 'string' ||
    !Number.isFinite(entry.amount) ||
    entry.amount <= 0 ||
    (entry.type === 'daily-total'
      ? false
      : entry.type === 'scheduled-estimate'
        ? typeof entry.bankId !== 'string'
        : entry.type === 'demo-transfer'
          ? typeof entry.recipient !== 'string'
          : true)
  )) {
    throw new Error('Saved interest statement entries are invalid.');
  }

  let migrated = false;
  const currentEntries = entries.map(entry => {
    if (entry.calculationMethod === calculationMethod) return entry;

    const config = configByBankId.get(entry.bankId);
    if (!config) return entry;

    migrated = true;
    return {
      ...entry,
      principal: config.principal,
      annualRatePercent: config.annualRatePercent,
      amount: calculateDailyInterest(config.principal, config.annualRatePercent),
      calculationMethod
    };
  });

  if (migrated || !storedEntries && currentEntries.length) {
    localStorage.setItem(interestStatementStorageKey, JSON.stringify(currentEntries));
  }
  return currentEntries;
}

export function recordInterestStatementEntry(entry) {
  const entries = getInterestStatementEntries();
  const existingIndex = entries.findIndex(({ id }) => id === entry.id);
  if (existingIndex === -1) {
    entries.push(entry);
  } else {
    entries[existingIndex] = entry;
  }

  localStorage.setItem(interestStatementStorageKey, JSON.stringify(entries));
  window.dispatchEvent(new Event(interestStatementUpdatedEvent));
}
