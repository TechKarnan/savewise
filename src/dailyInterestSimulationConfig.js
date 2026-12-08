export const dailyInterestSimulationConfig = {
  timeZone: 'Asia/Kolkata',
  checkIntervalMs: 15_000,
  banks: [
    { bankId: 'axis', principal: 865000, annualRatePercent: 6.5, notifyAt: '08:00' },
    { bankId: 'canara', principal: 130000, annualRatePercent: 6.6, notifyAt: '10:05' },
    { bankId: 'idfc', principal: 50000, annualRatePercent: 7.2, notifyAt: '11:00' },
    { bankId: 'kotak', principal: 70000, annualRatePercent: 6.7, notifyAt: '14:30' },
    { bankId: 'ujjivan', principal: 110000, annualRatePercent: 8.1, notifyAt: '18:30' }
  ]
};
