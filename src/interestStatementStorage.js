import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';
import { calculateDailyInterest } from './interestMath.js';

export const interestStatementStorageKey = 'savewise.interest-statement-entries.v1';
export const interestStatementUpdatedEvent = 'savewise:interest-statement-updated';
const legacyDemoTransferStorageKey = 'savewise.payment-demo-transfers.v1';
const calculationMethod = 'effective-daily-compound-v1';
const demoTransferRecipient = 'Preetham Investment Bank';
const legacyDemoTransferRecipient = 'Preetham Private Limited';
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
          ? ![demoTransferRecipient, legacyDemoTransferRecipient].includes(entry.recipient)
          : true)
  )) {
    throw new Error('Saved interest statement entries are invalid.');
  }

  let migrated = false;
  const currentEntries = entries.map(entry => {
    if (entry.type === 'demo-transfer') {
      if (entry.recipient !== legacyDemoTransferRecipient) return entry;
      migrated = true;
      return { ...entry, recipient: demoTransferRecipient };
    }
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

  const legacyTransfersJSON = localStorage.getItem(legacyDemoTransferStorageKey);
  if (legacyTransfersJSON) {
    const legacyTransfers = JSON.parse(legacyTransfersJSON);
    if (!Array.isArray(legacyTransfers) || legacyTransfers.some(transfer =>
      !transfer ||
      typeof transfer.id !== 'string' ||
      !Number.isFinite(transfer.amount) ||
      transfer.amount <= 0 ||
      typeof transfer.createdAt !== 'string' ||
      !Number.isFinite(new Date(transfer.createdAt).getTime())
    )) {
      throw new Error('Saved demo transfer history is invalid.');
    }

    const existingIds = new Set(currentEntries.map(entry => entry.id));
    legacyTransfers.forEach(transfer => {
      const id = `demo-payment-${transfer.id}`;
      if (existingIds.has(id)) return;
      const createdAt = new Date(transfer.createdAt);
      currentEntries.push({
        id,
        type: 'demo-transfer',
        date: `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, '0')}-${String(createdAt.getDate()).padStart(2, '0')}`,
        amount: transfer.amount,
        recipient: demoTransferRecipient,
        createdAt: transfer.createdAt
      });
      migrated = true;
    });
  }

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

export function recordDemoTransfer(amount) {
  const entries = getInterestStatementEntries();
  const roundedAmount = Math.round(amount * 100) / 100;
  const available = entries.reduce((balance, entry) =>
    balance + (
      entry.type === 'scheduled-estimate' || entry.type === 'daily-total'
        ? entry.amount
        : -entry.amount
    ), 0);
  if (!Number.isFinite(roundedAmount) || roundedAmount <= 0 || roundedAmount > available + 0.001) {
    throw new Error('Transfer amount exceeds your available saved estimated interest.');
  }

  const now = new Date();
  const transfer = {
    id: `demo-payment-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    type: 'demo-transfer',
    date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
    amount: roundedAmount,
    recipient: demoTransferRecipient,
    createdAt: now.toISOString()
  };
  entries.push(transfer);
  localStorage.setItem(interestStatementStorageKey, JSON.stringify(entries));
  window.dispatchEvent(new Event(interestStatementUpdatedEvent));
  return transfer;
}
