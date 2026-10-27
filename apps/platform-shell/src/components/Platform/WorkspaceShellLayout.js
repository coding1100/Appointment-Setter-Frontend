import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import { Menu, X } from "lucide-react";

import { usePlatform } from "../../contexts/PlatformContext";
import { useActiveTenant } from "../../shared/tenant/ActiveTenantContext";
import { WORKSPACE_NAV, findActiveNavKey } from "../../platform/appCatalog";
import { useNavBadges } from "../../domains/front-office/api/useNavBadges";
import WorkspaceUserMenu from "./WorkspaceUserMenu";

const sidebarSelectClass =
  "mt-2 w-full rounded-md border border-white/15 bg-ink-800 px-2 py-1.5 text-xs text-white/80 focus:border-lime focus:outline-none";

const TenantLabel = () => {
  const { tenantName, tenants, selectTenant, tenantId } = useActiveTenant();
  const { activeOrg, switchableOrgs, canSwitchOrg, switchActiveOrg, switchOrgLoading } = usePlatform();

  if (selectTenant) {
    return (
      <select
        aria-label="Tenant"
        className={sidebarSelectClass}
        value={tenantId || ""}
        onChange={(event) => selectTenant(event.target.value)}
      >
        {tenants.map((tenant) => (
          <option key={tenant.id} value={tenant.id}>
            {tenant.name}
          </option>
        ))}
      </select>
    );
  }

  if (canSwitchOrg) {
    return (
      <select
        aria-label="Organization"
        className={sidebarSelectClass}
        value={activeOrg?.id || ""}
        disabled={switchOrgLoading}
        onChange={(event) => switchActiveOrg(event.target.value)}
      >
        {switchableOrgs.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
      </select>
    );
  }

  return <p className="mt-1 truncate text-xs text-white/55">{tenantName}</p>;
};

const NavBadge = ({ active, children }) => (
  <span
    className={clsx(
      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
      active ? "bg-lime text-ink" : "bg-white/15 text-white",
    )}
  >
    {children}
  </span>
);

const SidebarContent = ({ onNavigate }) => {
  const { pathname } = useLocation();
  const { branding, isPlatformAdmin, hasAppAccess } = usePlatform();
  const badges = useNavBadges();

  const isVisible = (item) => {
    if (item.soon) return true;
    if (item.adminOnly) return isPlatformAdmin;
    if (item.onlyWithout && hasAppAccess(item.onlyWithout)) return false;
    return hasAppAccess(item.appId || "appointment_setter");
  };
  const activeKey = findActiveNavKey(pathname, isVisible);

  return (
    <>
      <div className="px-5 pb-4 pt-6">
        <p className="truncate font-display text-xl font-bold text-white">{branding?.brand_name}</p>
        <TenantLabel />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Workspace">
        {WORKSPACE_NAV.map((section) => {
          const items = section.items.filter(isVisible);
          if (!items.length) return null;

          return (
            <div key={section.key} className="mt-3 first:mt-0">
              {section.label ? (
                <p className="px-3 pb-1.5 pt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white/45">
                  {section.label}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = item.key === activeKey;
                  const badge = badges[item.key];

                  if (item.soon) {
                    return (
                      <li
                        key={item.key}
                        className="flex items-center justify-between px-3 py-2 text-sm text-white/70"
                      >
                        {item.label}
                        <span className="rounded-full border border-white/20 px-2 py-0.5 text-[11px] text-white/60">
                          Soon
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li key={item.key}>
                      <Link
                        to={item.to}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "flex items-center justify-between rounded-lg px-3 py-2 text-sm no-underline transition",
                          active ? "bg-ink-700 font-medium text-white" : "text-white/80 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        {item.label}
                        {badge ? <NavBadge active={active}>{badge}</NavBadge> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="space-y-3 px-3 pb-4">
        <div className="rounded-lg bg-ink-800 p-3">
          <p className="flex items-center justify-between text-[13px] font-semibold text-lime">
            Human backup on
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/60">Sample</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-white/70">Our team covers 24/7.</p>
        </div>
        <WorkspaceUserMenu />
      </div>
    </>
  );
};

const WorkspaceShellLayout = ({ children }) => {
  const { branding } = usePlatform();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-ink">
      {mobileNavOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
          onClick={closeMobileNav}
        />
      ) : null}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col bg-ink transition-transform duration-300 lg:static lg:z-auto lg:shrink-0 lg:translate-x-0",
          mobileNavOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <button
          type="button"
          onClick={closeMobileNav}
          className="absolute right-3 top-5 rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
        <SidebarContent onNavigate={closeMobileNav} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-line bg-canvas px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="truncate font-display font-bold">{branding?.brand_name}</span>
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
};

export default WorkspaceShellLayout;
