import React, { useState } from 'react';
import { BankLogo, banks } from './Investments.jsx';
import {
  SECTOR_DISTRIBUTION,
  SECTOR_REFERENCE_INVESTMENT
} from './investmentSectorData.js';

const BANK_FILTER_ORDER = ['axis', 'canara', 'kotak', 'ujjivan', 'idfc'];
const formatRupees = amount => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(amount);

const formatCompactRupees = amount => {
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
  if (amount >= 1e3) return `₹${(amount / 1e3).toFixed(2)} K`;
  return formatRupees(amount);
};

export default function BankInvestmentsPage({
  active,
  investmentValue,
  bankInvestmentAmounts = {}
}) {
  const [selectedBankId, setSelectedBankId] = useState('all');
  const safeInvestmentValue = Number.isFinite(investmentValue)
    ? Math.max(0, investmentValue)
    : 0;
  const selectedBank = banks.find(bank => bank.id === selectedBankId);
  const selectedInvestmentValue = selectedBank
    ? Math.max(0, Number(bankInvestmentAmounts[selectedBank.id]) || 0)
    : safeInvestmentValue;
  const displayedSectors = SECTOR_DISTRIBUTION.map(sector => {
    const categoryAmount =
      selectedInvestmentValue * sector.referenceAmount / SECTOR_REFERENCE_INVESTMENT;
    const examples = selectedBank
      ? sector.examples.filter(example => example.bankIds.includes(selectedBank.id))
      : sector.examples;
    const amountPerExample = examples.length ? categoryAmount / examples.length : 0;

    return {
      ...sector,
      amount: categoryAmount,
      examples: examples.map(example => ({
        ...example,
        amount: amountPerExample
      }))
    };
  });
  const orderedBanks = BANK_FILTER_ORDER
    .map(id => banks.find(bank => bank.id === id))
    .filter(Boolean);

  return (
    <section
      id="bankInvestmentsPage"
      className="company-performance-page"
      aria-labelledby="bankInvestmentsTitle"
      hidden={!active}
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">
            ✦ save<span>wise</span>
          </a>
          <span className="statement-page-tag">BANK INVESTMENT DETAILS</span>
        </div>
      </header>

      <main className="company-performance-main bank-investments-main">
        <a className="statement-back-link" href="?view=company" data-page-link="company">
          <span aria-hidden="true">←</span> Back to company overview
        </a>

        <section className="bank-investments-heading">
          <span className="company-performance-kicker">BANK-WISE INVESTMENT LIST</span>
          <h1 id="bankInvestmentsTitle">Investment categories &amp; examples</h1>
          <p>Browse the supplied investment examples by category or bank.</p>
          <div className="bank-investments-total">
            <span>
              {selectedBank
                ? `${selectedBank.label} investments from the main page`
                : 'Total investments from the main page'}
            </span>
            <strong>{formatCompactRupees(selectedInvestmentValue)}</strong>
          </div>
        </section>

        <div className="bank-investment-filters" role="group" aria-label="Filter examples by bank">
          <button
            className="bank-investment-filter"
            type="button"
            aria-pressed={selectedBankId === 'all'}
            onClick={() => setSelectedBankId('all')}
          >
            All banks
          </button>
          {orderedBanks.map(bank => (
            <button
              className="bank-investment-filter"
              key={bank.id}
              type="button"
              aria-pressed={selectedBankId === bank.id}
              onClick={() => setSelectedBankId(bank.id)}
            >
              <BankLogo bank={bank} />
              {bank.label}
            </button>
          ))}
        </div>

        <p className="bank-investments-note">
          Category amounts use the supplied allocation shares and current main-page investment values.
          The all-banks total is divided evenly across supplied examples; a bank filter uses that bank’s
          entered total and divides each category among its associated examples. Categories without a
          supplied bank association remain unassigned. These are illustrative allocations, not verified exposures.
        </p>

        <section className="company-sector-distribution-card bank-investments-list" aria-label="Investment categories">
          <div className="company-sector-distribution-categories">
            {displayedSectors.map((sector, index) => (
              <details className="company-sector-category bank-investment-category" key={sector.label}>
                <summary className="company-sector-category-summary bank-investment-category-summary">
                  <span className="bank-investment-category-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <strong className="company-sector-category-title">{sector.label}</strong>
                  <span className="company-sector-category-value">
                    {formatCompactRupees(sector.amount)} · {sector.share.toFixed(1)}%
                    <small>{sector.examples.length} examples</small>
                  </span>
                </summary>
                {sector.examples.length > 0 ? (
                  <ol className="company-sector-example-list bank-investment-example-list">
                    {sector.examples.map(example => {
                      const associatedBanks = banks.filter(bank => example.bankIds.includes(bank.id));
                      return (
                        <li className="company-sector-example bank-investment-example" key={example.name}>
                          <div className="bank-investment-example-heading">
                            <p className="company-sector-example-copy">
                              <strong>{example.name}</strong> — {example.description}
                            </p>
                            <strong className="bank-investment-example-amount">
                              {formatRupees(example.amount)}
                            </strong>
                          </div>
                          <div className="company-sector-example-banks">
                            {associatedBanks.length > 0
                              ? associatedBanks.map(bank => (
                                <span className="company-sector-bank" key={bank.id}>
                                  {bank.label}
                                </span>
                              ))
                              : <span className="company-sector-bank">No bank specified</span>}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="bank-investment-empty">
                    No supplied examples are associated with this bank; {formatRupees(sector.amount)} remains
                    unassigned in this category.
                  </p>
                )}
              </details>
            ))}
          </div>
        </section>
      </main>
    </section>
  );
}
