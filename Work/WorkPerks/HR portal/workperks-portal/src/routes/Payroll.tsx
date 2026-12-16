import {
  Tile,
  Button,
  Tag,
  InlineNotification,
  StructuredListWrapper,
  StructuredListHead,
  StructuredListBody,
  StructuredListRow,
  StructuredListCell,
} from '@carbon/react';
import { Download } from '@carbon/icons-react';
import PageHead from '../components/PageHead';
import { PAYROLL_ROWS, TAX, inr, inrShort } from '../mock/data';

/**
 * Payroll is its own destination because a different person uses it — finance,
 * on a deadline the client sets — and because a finance viewer must reach it
 * without seeing the approvals queue.
 *
 * We never write back into the client's payroll system. The human step is
 * deliberate.
 */
export default function Payroll() {
  const unmatched = PAYROLL_ROWS.filter((r) => !r.matched);

  return (
    <>
      <PageHead
        title="Payroll"
        lede="This month's taxable value, the file, and the rows that didn't match. The cut-off date drives the whole calendar."
        cadence="Monthly"
      />

      <section className="wp-section">
        <div className="wp-tile-grid">
          <Tile className="wp-metric">
            <div>
              <p className="wp-metric-label cds--type-label-01">
                Taxable value this month
              </p>
              <p className="wp-metric-value">{inrShort(TAX.taxableThisMonth)}</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              Reconciles exactly with the file below
            </p>
          </Tile>
          <Tile className="wp-metric">
            <div>
              <p className="wp-metric-label cds--type-label-01">
                Taxable value this FY
              </p>
              <p className="wp-metric-value">{inrShort(TAX.taxableThisFy)}</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              Accrues as awards land, not at year end
            </p>
          </Tile>
          <Tile className="wp-metric">
            <div>
              <p className="wp-metric-label cds--type-label-01">
                Days to the cut-off
              </p>
              <p className="wp-metric-value">{TAX.daysToCutoff}</p>
            </div>
            <p className="wp-metric-sub cds--type-helper-text-01">
              Miss it and someone's taxable value lands a month late in their
              own tax record
            </p>
          </Tile>
        </div>
      </section>

      <section className="wp-section">
        <div className="wp-section-head">
          <h2 className="cds--type-productive-heading-03">
            August 2026 perquisite file
          </h2>
          <Button size="sm" renderIcon={Download} kind="tertiary">
            Download for payroll
          </Button>
        </div>

        {unmatched.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <InlineNotification
              kind="warning"
              lowContrast
              hideCloseButton
              title={`${unmatched.length} rows didn't match`}
              subtitle="Usually someone who left mid-month. Resolve these before the file goes to payroll — they are the rows finance chases."
            />
          </div>
        )}

        <StructuredListWrapper aria-label="Perquisite file rows">
          <StructuredListHead>
            <StructuredListRow head>
              <StructuredListCell head>Person</StructuredListCell>
              <StructuredListCell head>Taxable value</StructuredListCell>
              <StructuredListCell head>Status</StructuredListCell>
            </StructuredListRow>
          </StructuredListHead>
          <StructuredListBody>
            {PAYROLL_ROWS.map((r) => (
              <StructuredListRow key={r.id}>
                <StructuredListCell>
                  <div>{r.person}</div>
                  <div
                    className="cds--type-helper-text-01"
                    style={{ color: 'var(--cds-text-secondary)' }}
                  >
                    {r.employeeId}
                  </div>
                </StructuredListCell>
                <StructuredListCell>{inr(r.taxableValue)}</StructuredListCell>
                <StructuredListCell>
                  {r.matched ? (
                    <Tag type="green" size="sm">
                      Matched
                    </Tag>
                  ) : (
                    <>
                      <Tag type="red" size="sm">
                        No match
                      </Tag>
                      <div
                        className="cds--type-helper-text-01"
                        style={{
                          color: 'var(--cds-text-secondary)',
                          marginTop: '0.25rem',
                        }}
                      >
                        {r.reason}
                      </div>
                    </>
                  )}
                </StructuredListCell>
              </StructuredListRow>
            ))}
          </StructuredListBody>
        </StructuredListWrapper>
      </section>
    </>
  );
}
