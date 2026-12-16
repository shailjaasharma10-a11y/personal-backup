import {
  Tile,
  ProgressBar,
  Tag,
  InlineNotification,
  Button,
} from '@carbon/react';
import PageHead from '../components/PageHead';
import { BUDGETS, BUDGET_SUMMARY, inrShort, inr, type Budget } from '../mock/data';

/**
 * Budgets is its own destination rather than the sixth group inside programme
 * configuration. Allocation is a set-once act; a budget is then operated
 * continuously — top-ups, low balance, owners leaving, burn against time.
 */
export default function Budgets() {
  const root = BUDGETS[0];

  return (
    <>
      <PageHead
        title="Budgets"
        lede="Where money is attached to the org chart. What each team has to spend, what is held, and what is left."
        cadence="Watched weekly"
      />

      <section className="wp-section">
        <div className="wp-tile-grid">
          {[
            ['Allocated', BUDGET_SUMMARY.allocated],
            ['Reserved', BUDGET_SUMMARY.reserved],
            ['Spent', BUDGET_SUMMARY.spent],
            [
              'Remaining',
              BUDGET_SUMMARY.allocated -
                BUDGET_SUMMARY.reserved -
                BUDGET_SUMMARY.spent,
            ],
          ].map(([label, value]) => (
            // Four figures, same order every time.
            <Tile key={label as string} className="wp-metric">
              <div>
                <p className="wp-metric-label cds--type-label-01">{label}</p>
                <p className="wp-metric-value">{inrShort(value as number)}</p>
              </div>
              <p className="wp-metric-sub cds--type-helper-text-01">
                {inr(value as number)}
              </p>
            </Tile>
          ))}
        </div>
      </section>

      <section className="wp-section">
        <div className="wp-section-head">
          <h2 className="cds--type-productive-heading-03">{root.name}</h2>
          <span className="cds--type-helper-text-01">
            Company → entity → department → manager
          </span>
        </div>

        {root.children?.map((b) => (
          <BudgetRow key={b.id} budget={b} />
        ))}
      </section>
    </>
  );
}

function BudgetRow({ budget }: { budget: Budget }) {
  const committed = budget.spent + budget.reserved;
  const pct = Math.round((committed / budget.allocated) * 100);
  const yearPct = BUDGET_SUMMARY.yearElapsedPct;
  const overpace = pct > yearPct + 10;

  return (
    <Tile style={{ marginBottom: '1px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <span className="cds--type-productive-heading-02">{budget.name}</span>
          <span
            className="cds--type-helper-text-01"
            style={{ marginLeft: '0.75rem', color: 'var(--cds-text-secondary)' }}
          >
            {budget.costCentre} · {budget.owner}
          </span>
          {overpace && (
            <Tag type="magenta" size="sm" style={{ marginLeft: '0.5rem' }}>
              Ahead of pace
            </Tag>
          )}
        </div>
        <span className="cds--type-productive-heading-02">
          {inrShort(budget.allocated - committed)} left
        </span>
      </div>

      <ProgressBar
        label={`${pct}% committed`}
        helperText={`${inrShort(budget.spent)} spent · ${inrShort(budget.reserved)} held · ${yearPct}% of the year gone`}
        value={pct}
        max={100}
        status={pct >= 100 ? 'error' : 'active'}
      />

      {/* A budget whose owner has left: the low-balance email goes nowhere. */}
      {budget.ownerLeft && (
        <div style={{ marginTop: '1rem' }}>
          <InlineNotification
            kind="warning"
            lowContrast
            hideCloseButton
            title="This budget has no reachable owner"
            subtitle={`${budget.owner} has left. Low-balance alerts are going nowhere. Name a new owner before the festival window opens.`}
          />
          <Button kind="tertiary" size="sm" style={{ marginTop: '0.5rem' }}>
            Assign an owner
          </Button>
        </div>
      )}
    </Tile>
  );
}
