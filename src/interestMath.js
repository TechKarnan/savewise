export function getEffectiveDailyRate(annualRatePercent) {
  const annualRate = Math.max(0, Math.min(100, Number(annualRatePercent) || 0)) / 100;
  return Math.pow(1 + annualRate, 1 / 365) - 1;
}

export function calculateDailyInterest(principal, annualRatePercent) {
  return Math.max(0, Number(principal) || 0) * getEffectiveDailyRate(annualRatePercent);
}

export function calculateQuarterlyCompoundBalance(principal, annualRatePercent, years) {
  const investment = Math.max(0, Number(principal) || 0);
  const annualRate = Math.max(0, Math.min(100, Number(annualRatePercent) || 0)) / 100;
  const duration = Math.max(0, Number(years) || 0);
  return investment * Math.pow(1 + annualRate / 4, duration * 4);
}

export function calculateSimpleInterestBalance(principal, annualRatePercent, years) {
  const investment = Math.max(0, Number(principal) || 0);
  const annualRate = Math.max(0, Math.min(100, Number(annualRatePercent) || 0)) / 100;
  const duration = Math.max(0, Number(years) || 0);
  return investment * (1 + annualRate * duration);
}
