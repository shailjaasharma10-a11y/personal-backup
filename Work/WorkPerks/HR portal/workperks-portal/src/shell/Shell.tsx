import {
  Header,
  HeaderName,
  HeaderGlobalBar,
  SkipToContent,
  SideNav,
  SideNavItems,
  SideNavLink,
  Theme,
  Dropdown,
  Tag,
} from '@carbon/react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ROLE_LABELS, visibleTo, type Role } from './nav';
import { TENANTS, type Tenant } from '../theme/tenants';

type Props = {
  role: Role;
  onRoleChange: (role: Role) => void;
  tenant: Tenant;
  onTenantChange: (tenant: Tenant) => void;
};

const ROLES = Object.keys(ROLE_LABELS) as Role[];

export default function Shell({
  role,
  onRoleChange,
  tenant,
  onTenantChange,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const destinations = visibleTo(role);

  return (
    <>
      <Theme theme="g100">
        <Header aria-label={`${tenant.name} — Recognition`}>
          <SkipToContent />
          {/* The client's name, never ours. */}
          <HeaderName href="/" prefix={tenant.shortName}>
            Recognition
          </HeaderName>
          <HeaderGlobalBar />
        </Header>
      </Theme>

      <SideNav
        isFixedNav
        expanded
        isChildOfHeader={false}
        aria-label="Recognition sections"
      >
        <SideNavItems>
          {destinations.map((d) => {
            const active =
              d.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(d.path);
            return (
              <SideNavLink
                key={d.id}
                renderIcon={d.icon}
                href={d.path}
                isActive={active}
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  navigate(d.path);
                }}
              >
                {d.label}
              </SideNavLink>
            );
          })}
        </SideNavItems>
      </SideNav>

      <main id="main-content" className="wp-content">
        {/* Scaffold-only controls. Role filtering and tenant branding are real
            behaviour; exposing them as a switcher is not. */}
        <section
          className="wp-section"
          style={{
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--cds-border-subtle)',
          }}
        >
          <div style={{ minWidth: '15rem' }}>
            <Dropdown
              id="preview-role"
              titleText="Preview as"
              label="Role"
              size="sm"
              items={ROLES}
              itemToString={(r: Role) => ROLE_LABELS[r]}
              selectedItem={role}
              onChange={({ selectedItem }: { selectedItem: Role | null }) =>
                selectedItem && onRoleChange(selectedItem)
              }
            />
          </div>
          <div style={{ minWidth: '15rem' }}>
            <Dropdown
              id="preview-tenant"
              titleText="Client brand"
              label="Tenant"
              size="sm"
              items={TENANTS}
              itemToString={(t: Tenant) => t.name}
              selectedItem={tenant}
              onChange={({ selectedItem }: { selectedItem: Tenant | null }) =>
                selectedItem && onTenantChange(selectedItem)
              }
            />
          </div>
          <Tag type="cool-gray" size="md">
            {destinations.length} of 8 sections visible
          </Tag>
        </section>

        <Outlet />
      </main>
    </>
  );
}
