export function getEffectiveDailyRate(annualRatePercent) {
  const annualRate = Math.max(0, Math.min(100, Number(annualRatePercent) || 0)) / 100;
  return Math.pow(1 + annualRate, 1 / 365) - 1;
}

export function calculateDailyInterest(principal, annualRatePercent) {
  return Math.max(0, Number(principal) || 0) * getEffectiveDailyRate(annualRatePercent);
}

export function calculateSimpleInterestPayouts(principal, annualRatePercent, duration, durationUnit) {
  const durationInYears = durationUnit === 'days'
    ? duration / 365
    : durationUnit === 'months'
      ? duration / 12
      : durationUnit === 'years'
        ? duration
        : null;

  if (durationInYears === null) {
    throw new Error(`Unsupported investment duration unit: ${durationUnit}`);
  }

  const yearlyPayout = principal * annualRatePercent / 100;
  const totalInterest = yearlyPayout * durationInYears;

  return {
    monthly: yearlyPayout / 12,
    quarterly: yearlyPayout / 4,
    yearly: yearlyPayout,
    totalInterest,
    totalValue: principal + totalInterest
  };
}
