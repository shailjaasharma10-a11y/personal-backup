import { Tag } from '@carbon/react';
import { Locked } from '@carbon/icons-react';

type Props = {
  label: string;
  value: string;
  /** `lock` = fixed for everyone. `us` = we set it, not the client. */
  owner?: 'lock' | 'us';
  why?: string;
};

/**
 * The visual language for the spec's `lock` and `us` field tags.
 *
 * These fields are scattered through client-facing configuration in the source
 * document, where they read as things HR might be able to change. Rendering
 * them as a distinct, non-interactive treatment is what stops that.
 */
export default function LockedField({ label, value, owner = 'lock', why }: Props) {
  return (
    <div className="wp-locked">
      <Locked size={16} style={{ marginTop: '0.125rem', flexShrink: 0 }} />
      <div className="wp-locked-body">
        <strong className="wp-locked-label cds--type-productive-heading-01">
          {label}
        </strong>
        <span className="wp-locked-value cds--type-body-short-01">{value}</span>
        {why && (
          <p
            className="cds--type-helper-text-01"
            style={{ marginTop: '0.25rem', color: 'var(--cds-text-helper)' }}
          >
            {why}
          </p>
        )}
      </div>
      <Tag type="cool-gray" size="sm">
        {owner === 'lock' ? 'Fixed' : 'We set this'}
      </Tag>
    </div>
  );
}
