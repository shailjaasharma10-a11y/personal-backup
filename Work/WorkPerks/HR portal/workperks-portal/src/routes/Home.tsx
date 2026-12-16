import { useState } from 'react';
import {
  ClickableTile,
  Tile,
  ActionableNotification,
  Tag,
  Button,
} from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import PageHead from '../components/PageHead';
import {
  ACTION_ROWS,
  COVERAGE,
  coveragePct,
  BUDGET_SUMMARY,
  burnPct,
  TAX,
  inrShort,
  inr,
} from '../mock/data';

/**
 * Home. Two jobs: say what needs a decision, then point at the four numbers
 * that matter and get out of the way.
 *
 * Every figure here is a link into Reports. Home displays; Reports calculates.
 * A tile that cannot be clicked through to its report does not belong here.
 */
export default function Home() {
  const navigate = useNavigate();
  const [syncBanner, setSyncBanner] = useState(true);
  const [rows] = useState(ACTION_ROWS);

  return (
    <>
      <PageHead
        title="Home"
        lede="What needs a decision, and how the programme is doing. Nothing is configured here."
        cadence="Opened daily"
      />

      {syncBanner && (
        <div style={{ marginBottom: '2rem' }}>
          {/* Loud, not a number. Nothing works properly underneath it. */}
          <ActionableNotification
            kind="warning"
            lowContrast
            title="People data last synced 31 hours ago"
            subtitle="Joiners, leavers and manager changes since yesterday are not reflected anywhere in this portal."
            actionButtonLabel="Check the connection"
            onActionButtonClick={() => navigate('/setup')}
            onClose={() => setSyncBanner(false)}
            style={{ maxWidth: '100%' }}
          />
        </div>
      )}

      <section className="wp-section">
        <div className="wp-section-head">
          <h2 className="cds--type-productive-heading-03">Needs action</h2>
          <span className="cds--type-helper-text-01">
            Sorted by how long each has been waiting
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="wp-empty">
            <p className="cds--type-productive-heading-02">Nothing waiting</p>
            <p className="cds--type-body-long-01">
              This is the finished state. The tab can close.
            </p>
          </div>
        ) : (
          <div>
            {rows.map((row) => (
              <div key={row.id} className="wp-action-row">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span className="wp-action-count">{row.count}</span>
                  <div>
                    <div className="cds--type-productive-heading-01">
                      {row.label}
                      {row.kind === 'warning' && (
                        <Tag
                          type="red"
                          size="sm"
                          style={{ marginLeft: '0.5rem' }}
                        >
                          Chased by finance
                        </Tag>
                      )}
                    </div>
                    <div
                      className="cds--type-helper-text-01"
                      style={{ color: 'var(--cds-text-secondary)' }}
                    >
                      {row.detail}
                    </div>
                  </div>
                </div>
                <Button
                  kind="ghost"
                  size="sm"
                  renderIcon={ArrowRight}
                  onClick={() => navigate(row.to)}
                >
                  Open
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="wp-section">
        <div className="wp-section-head">
          <h2 className="cds--type-productive-heading-03">Where the programme is</h2>
          <span className="cds--type-helper-text-01">
            Displayed here, calculated in Reports
          </span>
        </div>

        <div className="wp-tile-grid">
          <ClickableTile
            className="wp-metric"
            onClick={() => navigate('/reports')}
            href="/reports"
          >
            <div>
              <p className="wp-metric-label cds--type-label-01">
                Recognised this cycle
              </p>
              <p className="wp-metric-value">{coveragePct}%</p>
            </div>
            {/* Always shown with the count it came from. A percentage with no
                visible bottom number is what breaks the HR lead. */}
            <p className="wp-metric-sub cds--type-helper-text-01">
              {COVERAGE.recognisedThisCycle.toLocaleString('en-IN')} of{' '}
              {COVERAGE.eligible.toLocaleString('en-IN')} eligible ·{' '}
              {coveragePct - COVERAGE.target} points above target
            </p>
          </ClickableTile>

          <ClickableTile
            className="wp-metric"
            onClick={() => navigate('/reports')}
            href="/reports"
          >
            <div>
              <p className="wp-metric-label cds--type-label-01">Never recognised</p>
              <p className="wp-metric-value">{COVERAGE.neverRecognised}</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              People who have had nothing this year, and their managers
            </p>
          </ClickableTile>

          <ClickableTile
            className="wp-metric"
            onClick={() => navigate('/budgets')}
            href="/budgets"
          >
            <div>
              <p className="wp-metric-label cds--type-label-01">Budget burn</p>
              <p className="wp-metric-value">{burnPct}%</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              {inrShort(BUDGET_SUMMARY.spent)} spent of{' '}
              {inrShort(BUDGET_SUMMARY.allocated)} ·{' '}
              {BUDGET_SUMMARY.yearElapsedPct}% of the year gone
            </p>
          </ClickableTile>

          <ClickableTile
            className="wp-metric"
            onClick={() => navigate('/payroll')}
            href="/payroll"
          >
            <div>
              <p className="wp-metric-label cds--type-label-01">
                Near the {inr(TAX.exemptionLimit)} line
              </p>
              <p className="wp-metric-value">{TAX.nearLimit}</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              Within {inr(TAX.nearLimitWithin)} of the limit ·{' '}
              {TAX.daysToCutoff} days to the payroll cut-off
            </p>
          </ClickableTile>
        </div>
      </section>

      <section className="wp-section">
        <Tile style={{ maxWidth: '34rem' }}>
          <p className="cds--type-productive-heading-01">
            Why this screen is read only
          </p>
          <p
            className="cds--type-body-long-01"
            style={{ color: 'var(--cds-text-secondary)', marginTop: '0.5rem' }}
          >
            Its job is to point somewhere else and then be empty. Anything
            configured here would be a second home for a setting that already
            has one — which is how the instant limit ends up with two values.
          </p>
        </Tile>
      </section>
    </>
  );
}
