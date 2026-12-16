import { useState } from 'react';
import {
  ProgressIndicator,
  ProgressStep,
  Tile,
  TextInput,
  NumberInput,
  Select,
  SelectItem,
  Toggle,
  Button,
  InlineNotification,
  Tag,
} from '@carbon/react';
import PageHead from '../components/PageHead';
import LockedField from '../components/LockedField';
import { SETUP_STEPS, inr } from '../mock/data';

/**
 * Setup is a guided, ordered checklist with a completion state — not an
 * alphabetical list of settings pages.
 *
 * The order is the one the spec's own go-live flow gives: budgets first, award
 * types second. An HR lead should never have to work out what to do next.
 */
export default function Setup() {
  const currentIndex = SETUP_STEPS.findIndex((s) => s.state === 'current');
  const [step, setStep] = useState(currentIndex === -1 ? 0 : currentIndex);
  const done = SETUP_STEPS.filter((s) => s.state === 'complete').length;
  const active = SETUP_STEPS[step];

  return (
    <>
      <PageHead
        title="Setup"
        lede="Everything configured once, in the order it actually happens. This checklist disappears when it is complete."
        cadence="Set up once"
      />

      <div style={{ marginBottom: '2rem' }}>
        <InlineNotification
          kind="info"
          lowContrast
          hideCloseButton
          title={`${done} of ${SETUP_STEPS.length} complete`}
          subtitle={`Next unanswered item: ${SETUP_STEPS[currentIndex]?.label ?? '—'}`}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '18rem 1fr', gap: '3rem' }}>
        <ProgressIndicator
          vertical
          currentIndex={step}
          onChange={(i: number) => setStep(i)}
          spaceEqually={false}
        >
          {SETUP_STEPS.map((s) => (
            <ProgressStep
              key={s.id}
              label={s.label}
              complete={s.state === 'complete'}
              secondaryLabel={s.state === 'complete' ? 'Done' : undefined}
            />
          ))}
        </ProgressIndicator>

        <div>
          <h2 className="cds--type-productive-heading-04">{active.label}</h2>
          <p
            className="cds--type-body-long-01"
            style={{
              color: 'var(--cds-text-secondary)',
              margin: '0.5rem 0 2rem',
              maxWidth: '34rem',
            }}
          >
            {active.description}
          </p>

          {/* One step is built out to show the field patterns; the rest carry
              the same structure. Thresholds is the one worth showing — it is
              where the programme lives or dies. */}
          {active.id === 'thresholds' ? <Thresholds /> : <StepStub />}
        </div>
      </div>
    </>
  );
}

function Thresholds() {
  const [instant, setInstant] = useState(10_000);

  return (
    <>
      <div className="wp-field">
        <NumberInput
          id="instant-limit"
          label="Instant, no approval, up to ₹"
          helperText="Below this, an award credits immediately — no queue, no wait."
          value={instant}
          step={1000}
          min={0}
          max={100_000}
          onChange={(_e: unknown, { value }: { value: number | string }) =>
            setInstant(Number(value))
          }
        />
      </div>

      {/* Every setting HR changes states its effect on managers, in plain terms,
          at the moment of changing it. */}
      <div style={{ maxWidth: '30rem', marginBottom: '2rem' }}>
        <InlineNotification
          kind="info"
          lowContrast
          hideCloseButton
          title="What managers will see"
          subtitle={`A manager giving up to ${inr(instant)} gets an instant credit and no queue. Above it, they see "sent for approval" — never a silent pending state. Awards already submitted keep the old limit.`}
        />
      </div>

      <div className="wp-field">
        <NumberInput
          id="second-approver"
          label="Needs a second approver above ₹"
          helperText="Example: ₹1,00,000"
          defaultValue={100_000}
          step={10_000}
          min={0}
        />
      </div>

      <div className="wp-field">
        <Select
          id="approver-role"
          labelText="Who approves"
          helperText="Named against a role, not a person, so leavers don't break the chain."
          defaultValue="hr-head"
        >
          <SelectItem value="hr-head" text="HR Head" />
          <SelectItem value="chro" text="CHRO" />
          <SelectItem value="finance-head" text="Finance Head" />
        </Select>
      </div>

      <div className="wp-field">
        <TextInput
          id="reminder"
          labelText="Remind the approver after"
          helperText="Hours. Pushed one level up after 5 days."
          defaultValue="48"
        />
      </div>

      <div className="wp-field">
        <Toggle
          id="auto-approve"
          labelText="Auto-approve inside the instant band if nobody acts"
          labelA="Off"
          labelB="On"
        />
        <p
          className="cds--type-helper-text-01"
          style={{ color: 'var(--cds-text-helper)', marginTop: '0.25rem' }}
        >
          Off by default. Every auto-approval is labelled as one in the audit
          trail.
        </p>
      </div>

      <h3
        className="cds--type-productive-heading-02"
        style={{ margin: '2.5rem 0 1rem' }}
      >
        Fixed for every client
      </h3>
      <LockedField
        label="No awarding yourself, and no reciprocal pairs"
        value="Always on"
        why="Enforced in the product, not written in a policy."
      />
      <LockedField
        label="Money is held at approval"
        value="Always on"
        why="So two approvals can never spend the same rupee."
      />
      <LockedField
        label="An award over its budget is refused"
        value="Always on"
        why="Refused before approval, with the shortfall shown. There is no approve-anyway."
      />
      <LockedField
        label="Audit entries are never edited"
        value="Corrections are new entries"
        why="A correction sits beside the original, never in place of it."
      />
      <LockedField
        label="Audit retention"
        value="7 years"
        owner="us"
        why="Set by us, the same for every client."
      />

      <div style={{ marginTop: '2.5rem', display: 'flex', gap: '0.5rem' }}>
        <Button>Save and continue</Button>
        <Button kind="ghost">Save and come back</Button>
      </div>
    </>
  );
}

function StepStub() {
  return (
    <Tile style={{ maxWidth: '34rem' }}>
      <Tag type="cool-gray" size="sm">
        Not built in this scaffold
      </Tag>
      <p className="cds--type-body-long-01" style={{ marginTop: '0.75rem' }}>
        This step follows the same pattern as{' '}
        <strong>Approval thresholds &amp; caps</strong>: Carbon form primitives
        for what the client sets, a plain-language note stating the effect on
        managers at the moment of changing it, and the fixed rules shown as
        non-interactive locked fields underneath.
      </p>
    </Tile>
  );
}
