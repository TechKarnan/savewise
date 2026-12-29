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

export function calculateMonthsToPayout({
  initialInvestment,
  monthlyInvestment,
  annualRatePercent,
  targetMonthlyPayout
}) {
  if (
    !Number.isFinite(initialInvestment) ||
    initialInvestment < 0 ||
    !Number.isFinite(monthlyInvestment) ||
    monthlyInvestment < 0 ||
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0 ||
    annualRatePercent > 100 ||
    !Number.isFinite(targetMonthlyPayout) ||
    targetMonthlyPayout <= 0 ||
    initialInvestment === 0 && monthlyInvestment === 0
  ) {
    throw new RangeError('At least one investment must be positive, the target payout must be positive, and the annual rate must be from 0% to 100%.');
  }

  if (annualRatePercent === 0) return null;

  const targetPrincipal = targetMonthlyPayout * 1200 / annualRatePercent;
  if (initialInvestment >= targetPrincipal) return 0;

  const monthlyRate = annualRatePercent / 1200;
  const quadratic = monthlyInvestment * monthlyRate / 2;
  const linear = monthlyInvestment * (1 + monthlyRate / 2) + initialInvestment * monthlyRate;
  const remainingPrincipal = targetPrincipal - initialInvestment;
  const discriminant = linear * linear + 4 * quadratic * remainingPrincipal;
  if (
    !Number.isFinite(targetPrincipal) ||
    !Number.isFinite(quadratic) ||
    !Number.isFinite(linear) ||
    !Number.isFinite(discriminant)
  ) {
    return null;
  }
  const estimatedMonths = quadratic === 0
    ? remainingPrincipal / linear
    : 2 * remainingPrincipal / (linear + Math.sqrt(discriminant));

  if (!Number.isFinite(estimatedMonths) || estimatedMonths > Number.MAX_SAFE_INTEGER) return null;

  const balanceAt = months =>
    initialInvestment +
    initialInvestment * monthlyRate * months +
    monthlyInvestment * months +
    monthlyInvestment * monthlyRate * months * (months + 1) / 2;
  let months = Math.max(1, Math.ceil(estimatedMonths));

  if (months > 1 && balanceAt(months - 1) >= targetPrincipal) months -= 1;
  if (balanceAt(months) < targetPrincipal) months += 1;

  return Number.isSafeInteger(months) ? months : null;
}
