import React, { Fragment } from 'react';

export default function InvestmentJar() {
  return (
    <Fragment>
      <section className="investment-jar-panel" aria-labelledby="investmentJarTitle">
        <div className="investment-jar-intro">
          <span className="investment-jar-kicker">10% OF TOTAL CONTRIBUTIONS</span>
          <h2 id="investmentJarTitle">Buy more time...!</h2>
          <p>See how long 10% could cover life at ₹15,000 per month.</p>
        </div>

        <div className="investment-jar-visual" aria-hidden="true">
          <div className="investment-jar-neck" />
          <div className="investment-jar-glass" id="investmentJarGlass">
            <div className="investment-jar-remaining" />
            <div className="investment-jar-coverage">
              <span className="investment-jar-coverage-label" id="investmentJarCoverageLabel" />
            </div>
            <span className="investment-jar-shine" />
          </div>
          <div className="investment-jar-base" />
        </div>

        <div className="investment-jar-values">
          <div className="investment-jar-value principal">
            <span><i />10% of contributions</span>
            <strong id="investmentJarIncome">₹0</strong>
          </div>
          <div className="investment-jar-value coverage">
            <span><i />At ₹15,000/month</span>
            <strong id="investmentJarCoverage">0 years</strong>
          </div>
          <p id="investmentJarNote">
            Estimate uses 10% of total contributions as a one-time amount; excludes growth, inflation and taxes.
          </p>
        </div>
      </section>

      <section className="month-progress-plant-panel" aria-labelledby="monthProgressPlantTitle">
        <div className="month-progress-jar-copy">
          <span className="investment-jar-kicker">A LITTLE PROGRESS, EVERY DAY</span>
          <h2 id="monthProgressPlantTitle">This month’s progress</h2>
          <p>Watch your plant grow each day, with fruit ready to harvest on the last day.</p>
        </div>
        <div className="month-progress-plant-visual" aria-hidden="true">
          <svg
            className="month-progress-plant"
            id="monthProgressPlant"
            viewBox="0 0 160 170"
            role="presentation"
          >
            <defs>
              <linearGradient id="monthTreeBark" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#79583b" />
                <stop offset=".48" stopColor="#a77a4e" />
                <stop offset="1" stopColor="#76553b" />
              </linearGradient>
              <radialGradient id="monthTreeFoliage" cx=".35" cy=".25" r=".8">
                <stop offset="0" stopColor="#9acb79" />
                <stop offset=".65" stopColor="#57965c" />
                <stop offset="1" stopColor="#39734b" />
              </radialGradient>
              <radialGradient id="monthTreeFruit" cx=".3" cy=".25" r=".8">
                <stop offset="0" stopColor="#ffba7d" />
                <stop offset=".55" stopColor="#df6547" />
                <stop offset="1" stopColor="#ae4839" />
              </radialGradient>
            </defs>
            <ellipse className="month-plant-ground" cx="80" cy="151" rx="57" ry="9" />
            <path className="month-plant-soil" d="M25 146 Q80 137 135 146 L130 154 Q80 160 30 154Z" />
            <ellipse className="month-plant-seed" cx="80" cy="140" rx="6" ry="4" />
            <g className="month-plant-stage month-plant-sprout">
              <path className="month-plant-sprout-stem" d="M80 144 C77 137 84 132 80 126 C78 123 78 120 80 117" />
              <path className="month-plant-sprout-leaf" d="M80 129 C69 128 67 120 72 117 C78 119 81 124 80 129Z" />
              <path className="month-plant-sprout-leaf" d="M80 124 C88 122 91 116 87 113 C82 115 79 119 80 124Z" />
            </g>
            <g className="month-plant-stage month-plant-sapling">
              <path className="month-plant-sapling-trunk" d="M77 146 C78 125 76 106 79 84 Q80 79 82 84 C85 107 82 126 84 146Z" />
              <path className="month-plant-sapling-branch" d="M80 119 Q67 111 59 99 M81 107 Q94 99 101 87 M80 94 Q72 87 69 78" />
              <ellipse className="month-plant-sapling-leaf" cx="57" cy="96" rx="8" ry="4" transform="rotate(32 57 96)" />
              <ellipse className="month-plant-sapling-leaf" cx="103" cy="84" rx="8" ry="4" transform="rotate(-35 103 84)" />
              <ellipse className="month-plant-sapling-leaf" cx="68" cy="75" rx="7" ry="4" transform="rotate(45 68 75)" />
              <ellipse className="month-plant-sapling-leaf" cx="82" cy="80" rx="7" ry="4" transform="rotate(-25 82 80)" />
            </g>
            <g className="month-plant-stage month-plant-tree">
              <path className="month-plant-tree-trunk" d="M74 147 C78 124 75 101 78 77 C79 68 80 58 80 49 Q84 58 85 72 C88 99 83 125 88 147Z" />
              <path className="month-plant-tree-branch" d="M80 116 Q66 105 53 89 M82 108 Q98 98 110 79 M79 91 Q68 78 64 63 M83 88 Q94 75 98 60 M80 72 Q76 62 73 53" />
              <g className="month-plant-canopy">
                <path d="M79 31 C73 29 68 34 66 40 C59 35 51 39 51 47 C43 46 39 53 43 60 C36 66 39 74 47 77 C42 84 47 92 56 91 C59 99 68 100 74 94 C81 100 89 97 91 91 C100 97 109 91 108 83 C118 82 121 73 115 67 C121 59 116 51 108 50 C109 42 102 37 95 40 C92 32 85 29 79 31Z" />
              </g>
            </g>
            <g className="month-plant-fruits">
              <g transform="translate(56 56)">
                <path className="month-plant-fruit-stem" d="M0 0 Q0 -5 4 -7" />
                <path className="month-plant-fruit" d="M-1 -2 C-7 -2 -8 4 -4 8 C-1 11 4 8 5 4 C5 1 3 -2 -1 -2Z" />
              </g>
              <g transform="translate(102 53)">
                <path className="month-plant-fruit-stem" d="M0 0 Q0 -5 4 -7" />
                <path className="month-plant-fruit" d="M-1 -2 C-7 -2 -8 4 -4 8 C-1 11 4 8 5 4 C5 1 3 -2 -1 -2Z" />
              </g>
              <g transform="translate(44 75)">
                <path className="month-plant-fruit-stem" d="M0 0 Q0 -5 4 -7" />
                <path className="month-plant-fruit" d="M-1 -2 C-7 -2 -8 4 -4 8 C-1 11 4 8 5 4 C5 1 3 -2 -1 -2Z" />
              </g>
              <g transform="translate(115 74)">
                <path className="month-plant-fruit-stem" d="M0 0 Q0 -5 4 -7" />
                <path className="month-plant-fruit" d="M-1 -2 C-7 -2 -8 4 -4 8 C-1 11 4 8 5 4 C5 1 3 -2 -1 -2Z" />
              </g>
              <g transform="translate(80 88)">
                <path className="month-plant-fruit-stem" d="M0 0 Q0 -5 4 -7" />
                <path className="month-plant-fruit" d="M-1 -2 C-7 -2 -8 4 -4 8 C-1 11 4 8 5 4 C5 1 3 -2 -1 -2Z" />
              </g>
            </g>
          </svg>
        </div>
      </section>
    </Fragment>
  );
}
