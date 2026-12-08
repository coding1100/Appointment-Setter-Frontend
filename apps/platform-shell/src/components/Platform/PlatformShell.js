import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";

import { usePlatform } from "../../contexts/PlatformContext";
import { ActiveTenantProvider } from "../../shared/tenant/ActiveTenantContext";
import WorkspaceShellLayout from "./WorkspaceShellLayout";

const StatusScreen = ({ eyebrow, title, body, actions }) => (
  <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
    <div className="w-full max-w-xl rounded-xl border border-line bg-white p-8">
      <p className="text-[13px] text-ink-500">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-ink-500">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
    </div>
  </div>
);

const primaryButton =
  "rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-700";
const secondaryButton =
  "rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas";

export const PlatformBootstrapError = () => {
  const { refetchBootstrap, logout } = usePlatform();

  return (
    <StatusScreen
      eyebrow="Workspace"
      title="We could not load your workspace."
      body="Retry, or sign out and back in if your session may be stale."
      actions={
        <>
          <button type="button" onClick={() => refetchBootstrap()} className={primaryButton}>
            Retry
          </button>
          <button type="button" onClick={() => logout()} className={secondaryButton}>
            Sign out
          </button>
        </>
      }
    />
  );
};

export const PlatformAccessBlocked = () => {
  const { accessBlockedMessage, logout } = usePlatform();

  return (
    <StatusScreen
      eyebrow="Workspace access"
      title="Your organization access is currently blocked."
      body={
        accessBlockedMessage ||
        "Your active organization is inactive or suspended. Please contact your administrator."
      }
      actions={
        <button type="button" onClick={() => logout()} className={primaryButton}>
          Sign out
        </button>
      }
    />
  );
};

export const AppWorkspaceLayout = () => {
  const location = useLocation();

  return (
    <ActiveTenantProvider>
      <WorkspaceShellLayout>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <Outlet />
        </motion.div>
      </WorkspaceShellLayout>
    </ActiveTenantProvider>
  );
};
