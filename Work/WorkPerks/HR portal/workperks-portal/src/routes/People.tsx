import { useState } from 'react';
import {
  Search,
  StructuredListWrapper,
  StructuredListHead,
  StructuredListBody,
  StructuredListRow,
  StructuredListCell,
  Tile,
  Tag,
  Button,
  Modal,
  TextArea,
  InlineNotification,
} from '@carbon/react';
import PageHead from '../components/PageHead';
import { PEOPLE, TAX, inr, type Person } from '../mock/data';

/**
 * People does not exist in the source document, and it should.
 *
 * Two of the three weekly HR tickets in the spec are person-specific — a
 * balance query, a name on a certificate — and the Adjustments group, which the
 * spec itself calls the riskiest thing in the product, has nowhere to live.
 * This is that screen.
 */
export default function People() {
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Person | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [reason, setReason] = useState('');

  const matches = PEOPLE.filter((p) =>
    (p.name + p.id + p.unit).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHead
        title="People"
        lede="One record per person: what they have been given, what they hold, when it expires, and where they stand against the tax line."
        cadence="Opened on demand"
      />

      <div style={{ maxWidth: '34rem', marginBottom: '2rem' }}>
        <Search
          size="lg"
          labelText="Find a person"
          placeholder="Name, employee ID or team"
          value={q}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setQ(e.target.value)
          }
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 22rem', gap: '2rem' }}>
        <StructuredListWrapper selection aria-label="People">
          <StructuredListHead>
            <StructuredListRow head>
              <StructuredListCell head>Person</StructuredListCell>
              <StructuredListCell head>Balance</StructuredListCell>
              <StructuredListCell head>Next expiry</StructuredListCell>
              <StructuredListCell head>Tax used</StructuredListCell>
            </StructuredListRow>
          </StructuredListHead>
          <StructuredListBody>
            {matches.map((p) => (
              <StructuredListRow
                key={p.id}
                onClick={() => setSelected(p)}
                tabIndex={0}
              >
                <StructuredListCell>
                  <div>{p.name}</div>
                  <div
                    className="cds--type-helper-text-01"
                    style={{ color: 'var(--cds-text-secondary)' }}
                  >
                    {p.id} · {p.grade} · {p.unit}
                  </div>
                </StructuredListCell>
                <StructuredListCell>{inr(p.balance)}</StructuredListCell>
                <StructuredListCell>{p.nextExpiry}</StructuredListCell>
                <StructuredListCell>
                  {inr(p.taxUsedFy)} of {inr(TAX.exemptionLimit)}
                  {p.status !== 'Active' && (
                    <Tag
                      type={p.status === 'Left' ? 'red' : 'warm-gray'}
                      size="sm"
                      style={{ marginLeft: '0.5rem' }}
                    >
                      {p.status}
                    </Tag>
                  )}
                </StructuredListCell>
              </StructuredListRow>
            ))}
          </StructuredListBody>
        </StructuredListWrapper>

        <aside>
          {selected ? (
            <Tile>
              <h3 className="cds--type-productive-heading-03">{selected.name}</h3>
              <p
                className="cds--type-helper-text-01"
                style={{ color: 'var(--cds-text-secondary)', marginBottom: '1rem' }}
              >
                {selected.id} · {selected.grade} · {selected.unit}
              </p>

              {selected.status === 'Left' && (
                <div style={{ marginBottom: '1rem' }}>
                  <InlineNotification
                    kind="error"
                    lowContrast
                    hideCloseButton
                    title="Balance frozen"
                    subtitle="Frozen on the last working day, from the people feed. Awards in flight cannot be approved."
                  />
                </div>
              )}

              <dl style={{ display: 'grid', gap: '0.75rem' }}>
                <Row label="Balance" value={inr(selected.balance)} />
                <Row label="Next expiry" value={selected.nextExpiry} />
                <Row
                  label="Tax position this FY"
                  value={`${inr(selected.taxUsedFy)} of ${inr(TAX.exemptionLimit)}`}
                />
                <Row label="Awards this FY" value={String(selected.awardsFy)} />
              </dl>

              <Button
                kind="danger--tertiary"
                size="sm"
                style={{ marginTop: '1.5rem' }}
                disabled={selected.status === 'Left'}
                onClick={() => setAdjusting(true)}
              >
                Adjust balance or expiry
              </Button>
            </Tile>
          ) : (
            <Tile>
              <p
                className="cds--type-body-long-01"
                style={{ color: 'var(--cds-text-secondary)' }}
              >
                Select a person to see their balance, expiry dates, tax position
                and award history.
              </p>
            </Tile>
          )}
        </aside>
      </div>

      {/* Adjustments are the riskiest thing in the product. Danger modal,
          mandatory reason, and the extension limit stated up front. */}
      <Modal
        open={adjusting}
        danger
        modalHeading="Adjust balance or expiry"
        primaryButtonText="Record this adjustment"
        secondaryButtonText="Cancel"
        primaryButtonDisabled={reason.trim().length === 0}
        onRequestClose={() => {
          setAdjusting(false);
          setReason('');
        }}
        onSecondarySubmit={() => {
          setAdjusting(false);
          setReason('');
        }}
        onRequestSubmit={() => {
          setAdjusting(false);
          setReason('');
        }}
      >
        <p className="cds--type-body-long-01" style={{ marginBottom: '1rem' }}>
          An expiry can be extended once, with a reason. A second extension is
          refused. The adjustment is recorded against your name and cannot be
          edited afterwards.
        </p>
        <TextArea
          id="adjust-reason"
          labelText="Why is this being adjusted?"
          placeholder="Award landed while the employee was on medical leave; extending once to 14 October."
          rows={3}
          value={reason}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setReason(e.target.value)
          }
        />
      </Modal>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <dt className="cds--type-label-01" style={{ color: 'var(--cds-text-secondary)' }}>
        {label}
      </dt>
      <dd className="cds--type-body-short-01">{value}</dd>
    </div>
  );
}
