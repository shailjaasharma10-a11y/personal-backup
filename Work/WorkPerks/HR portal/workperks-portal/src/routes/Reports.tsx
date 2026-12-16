import { Tile, Tag, ProgressBar } from '@carbon/react';
import PageHead from '../components/PageHead';
import { COVERAGE, coveragePct, BUDGET_SUMMARY, burnPct, inrShort } from '../mock/data';

/**
 * Reports owns every calculation in the portal. Home and Budgets display those
 * figures; they never compute their own.
 *
 * Charts are deliberately not drawn here yet — @carbon/charts-react is a
 * separate dependency and a separate decision. The numbers below are the ones
 * the programme is judged on, and each is shown with the denominator it came
 * from.
 */
const REPORTS = [
  {
    id: 'coverage',
    name: 'Coverage',
    lede: 'Distinct people recognised, over everyone eligible. A programme that recognises the same 200 people four times has covered 200 people, not 800.',
    fixed: true,
  },
  {
    id: 'never',
    name: 'Never recognised',
    lede: 'Who has had nothing this year, and which manager they report to.',
  },
  {
    id: 'scorecard',
    name: 'Manager scorecard',
    lede: 'Giving per manager, and how concentrated it is.',
  },
  {
    id: 'burn',
    name: 'Budget burn',
    lede: 'Where the money went, against how much of the year has passed.',
  },
  {
    id: 'tax',
    name: 'Tax exposure',
    lede: 'Position against the ₹15,000 line, per person and in total.',
  },
  {
    id: 'redemption',
    name: 'Redemption',
    lede: 'What awards were actually spent on. Aggregate only — never one person’s purchases.',
  },
];

export default function Reports() {
  return (
    <>
      <PageHead
        title="Reports"
        lede="Coverage first, measured against everyone eligible. Every percentage is shown with the count it came from."
        cadence="Watched weekly"
      />

      <section className="wp-section">
        <div className="wp-tile-grid">
          <Tile className="wp-metric">
            <div>
              <p className="wp-metric-label cds--type-label-01">Coverage, this cycle</p>
              <p className="wp-metric-value">{coveragePct}%</p>
            </div>
            <div>
              <ProgressBar
                label=""
                hideLabel
                value={coveragePct}
                max={100}
                helperText={`${COVERAGE.recognisedThisCycle.toLocaleString('en-IN')} of ${COVERAGE.eligible.toLocaleString('en-IN')} eligible · target ${COVERAGE.target}%`}
              />
            </div>
          </Tile>
          <Tile className="wp-metric">
            <div>
              <p className="wp-metric-label cds--type-label-01">Budget committed</p>
              <p className="wp-metric-value">{burnPct}%</p>
            </div>
            <div>
              <ProgressBar
                label=""
                hideLabel
                value={burnPct}
                max={100}
                helperText={`${inrShort(BUDGET_SUMMARY.spent)} spent · ${BUDGET_SUMMARY.yearElapsedPct}% of the year gone`}
              />
            </div>
          </Tile>
        </div>
      </section>

      <section className="wp-section">
        <div className="wp-section-head">
          <h2 className="cds--type-productive-heading-03">The six reports</h2>
          <span className="cds--type-helper-text-01">
            Each exportable, each showing its denominator
          </span>
        </div>
        <div className="wp-tile-grid">
          {REPORTS.map((r) => (
            <Tile key={r.id} style={{ minHeight: '10rem' }}>
              <p className="cds--type-productive-heading-02">{r.name}</p>
              {r.fixed && (
                <Tag type="cool-gray" size="sm" style={{ margin: '0.5rem 0' }}>
                  Calculation fixed
                </Tag>
              )}
              <p
                className="cds--type-body-long-01"
                style={{ color: 'var(--cds-text-secondary)', marginTop: '0.5rem' }}
              >
                {r.lede}
              </p>
            </Tile>
          ))}
        </div>
      </section>

      <section className="wp-section">
        <Tile style={{ maxWidth: '34rem' }}>
          <p className="cds--type-productive-heading-01">
            The one number that can't be rebuilt later
          </p>
          <p
            className="cds--type-body-long-01"
            style={{ color: 'var(--cds-text-secondary)', marginTop: '0.5rem' }}
          >
            Coverage depends on a monthly headcount snapshot being taken and
            frozen. If that logging isn't running from the first day of the
            first client, that period is simply gone — it cannot be
            reconstructed afterwards.
          </p>
        </Tile>
      </section>
    </>
  );
}
