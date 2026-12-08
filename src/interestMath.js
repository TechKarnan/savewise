export function getEffectiveDailyRate(annualRatePercent) {
  const annualRate = Math.max(0, Math.min(100, Number(annualRatePercent) || 0)) / 100;
  return Math.pow(1 + annualRate, 1 / 365) - 1;
}

export function calculateDailyInterest(principal, annualRatePercent) {
  return Math.max(0, Number(principal) || 0) * getEffectiveDailyRate(annualRatePercent);
}
