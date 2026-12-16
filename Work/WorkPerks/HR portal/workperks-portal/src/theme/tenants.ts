/**
 * Client branding over Carbon.
 *
 * Carbon v11 compiles every theme token to a CSS custom property
 * (`--cds-interactive`, `--cds-button-primary`, …). That means the brand layer
 * is a runtime concern, not a build concern: one bundle serves every client and
 * a tenant's colours are set by writing custom properties onto <html>.
 *
 * Carbon supplies the structure — spacing, density, interaction, contrast
 * relationships, accessibility. The tenant supplies the brand. Nothing in the
 * app hard-codes a brand colour, which is what keeps the spec rule "every
 * screen carries the client's branding, never ours" true.
 */

export type Tenant = {
  id: string;
  /** Shown in the header. This is the client's product name, not ours. */
  name: string;
  shortName: string;
  /** Carbon base theme the tenant sits on. */
  base: 'white' | 'g10' | 'g90' | 'g100';
  fontSans: string;
  /** Carbon token overrides, keyed without the `--cds-` prefix. */
  tokens: Record<string, string>;
};

/** The tokens that actually carry brand. Everything else stays Carbon's. */
const brand = (base: string, hover: string, active: string) => ({
  interactive: base,
  'link-primary': base,
  'link-primary-hover': hover,
  'link-visited': active,
  focus: base,
  'background-brand': base,
  'border-interactive': base,
  'icon-interactive': base,
  'support-info': hover,
  'button-primary': base,
  'button-primary-hover': hover,
  'button-primary-active': active,
});

export const TENANTS: Tenant[] = [
  {
    id: 'carbon',
    name: 'Carbon default',
    shortName: 'Carbon',
    base: 'white',
    fontSans: "'IBM Plex Sans', system-ui, sans-serif",
    tokens: brand('#0f62fe', '#0043ce', '#002d9c'),
  },
  {
    id: 'northwind',
    name: 'Northwind Industries',
    shortName: 'Northwind',
    base: 'white',
    fontSans: "'IBM Plex Sans', system-ui, sans-serif",
    tokens: brand('#0e6b52', '#0a5240', '#073b2e'),
  },
  {
    id: 'meridian',
    name: 'Meridian Health',
    shortName: 'Meridian',
    base: 'g10',
    fontSans: "'IBM Plex Sans', system-ui, sans-serif",
    tokens: brand('#7c3aed', '#6025c9', '#4a1ba0'),
  },
];

export const DEFAULT_TENANT = TENANTS[1];

export function applyTenant(tenant: Tenant) {
  const root = document.documentElement;
  root.style.setProperty('--wp-font-sans', tenant.fontSans);
  for (const [token, value] of Object.entries(tenant.tokens)) {
    root.style.setProperty(`--cds-${token}`, value);
  }
}
