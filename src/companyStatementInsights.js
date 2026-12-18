const fundPeriods = [
  { startYear: 2021, startMonth: 9, monthCount: 10, totalFunds: 370_000 },
  { startYear: 2022, startMonth: 7, monthCount: 6, totalFunds: 252_000 },
  { startYear: 2023, startMonth: 1, monthCount: 12, totalFunds: 648_000 },
  { startYear: 2024, startMonth: 1, monthCount: 15, totalFunds: 1_380_000 },
  { startYear: 2025, startMonth: 4, monthCount: 5, totalFunds: 490_000 },
  { startYear: 2025, startMonth: 9, monthCount: 7, totalFunds: 721_000 },
  { startYear: 2026, startMonth: 4, monthCount: 8, totalFunds: 888_000 }
];

const monthlyFundRows = ({ startYear, startMonth, monthCount, totalFunds }) => {
  const totalPaise = Math.round(totalFunds * 100);
  const basePaise = Math.floor(totalPaise / monthCount);
  const extraPaise = totalPaise % monthCount;

  return Array.from({ length: monthCount }, (_, index) => {
    const monthOffset = startMonth - 1 + index;
    const year = startYear + Math.floor(monthOffset / 12);
    const month = String((monthOffset % 12) + 1).padStart(2, '0');
    const fundsPaise = basePaise + (index < extraPaise ? 1 : 0);

    return [`${year}-${month}`, fundsPaise / 100];
  });
};

const monthly = fundPeriods.flatMap(monthlyFundRows);
const totalFundsPaise = monthly.reduce((sum, [, funds]) => sum + Math.round(funds * 100), 0);

export const companyProfitStartDate = '2026-12-01';

export const companyStatementInsights = {
  period: {
    start: '2021-09-01',
    end: '2026-11-30',
    months: monthly.length
  },
  totals: {
    funds: totalFundsPaise / 100
  },
  monthly
};
