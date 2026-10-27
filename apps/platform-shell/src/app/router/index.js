import React, { lazy } from "react";
import {
  Link,
  Navigate,
  Outlet,
  createBrowserRouter,
  useParams,
} from "react-router-dom";

import RouteSuspense from "../../shared/ui/RouteSuspense";
import { AbilityContext } from "../../shared/permissions/ability";
import { useAuth } from "../../contexts/AuthContext";
import { usePlatform } from "../../contexts/PlatformContext";
import Loader from "../../components/Loader";
import {
  PlatformAccessBlocked,
  AppWorkspaceLayout,
  PlatformBootstrapError,
} from "../../components/Platform/PlatformShell";
import { getAppointmentSetterRoutes } from "../../domains/appointment-setter/routes";
import { getChatbotAgentRoutes } from "../../domains/chatbot-agents/routes";
import { getSmsRoutes } from "../../domains/sms/routes";
import { getUsersRoutes } from "../../domains/users/routes";
import { WORKSPACE_ROUTES } from "../../platform/appCatalog";
import { useLandingRoute } from "../../platform/landingRoute";

const LoginForm = lazy(() => import("../../components/Auth/LoginForm"));
const RegisterForm = lazy(() => import("../../components/Auth/RegisterForm"));
const ForgotPasswordForm = lazy(() => import("../../components/Auth/ForgotPasswordForm"));
const SetupPasswordForm = lazy(() => import("../../components/Auth/SetupPasswordForm"));
const ResetPasswordForm = lazy(() => import("../../components/Auth/ResetPasswordForm"));

const RootRedirect = () => {
  const { isAuthenticated, loading } = useAuth();
  const { loading: platformLoading } = usePlatform();
  const landingRoute = useLandingRoute();

  if (loading || (isAuthenticated && platformLoading)) {
    return <Loader message="Preparing workspace..." fullScreen />;
  }

  return <Navigate to={isAuthenticated ? landingRoute : "/login"} replace />;
};

const PublicOnlyRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const { loading: platformLoading } = usePlatform();
  const landingRoute = useLandingRoute();

  if (loading || (isAuthenticated && platformLoading)) {
    return <Loader message="Preparing workspace..." fullScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to={landingRoute} replace />;
  }

  return <Outlet />;
};

const LandingRedirect = () => <Navigate to={useLandingRoute()} replace />;

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const { loading: platformLoading, error, accessBlocked, ability } = usePlatform();

  if (loading || platformLoading) {
    return <Loader message="Loading platform..." fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (error) {
    if (accessBlocked) {
      return <PlatformAccessBlocked />;
    }
    return <PlatformBootstrapError />;
  }

  return (
    <AbilityContext.Provider value={ability}>
      <Outlet />
    </AbilityContext.Provider>
  );
};

const AppGate = ({ appId }) => {
  const { hasAppAccess } = usePlatform();

  if (!hasAppAccess(appId)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="max-w-lg rounded-xl border border-line bg-white p-8">
          <p className="text-[13px] text-ink-500">App access</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink">
            This app is not assigned to your account.
          </h1>
          <p className="mt-3 text-sm leading-6 text-ink-500">
            Ask an administrator to grant access, or go back to the workspace your account can open.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-ink-700"
          >
            Go to my workspace
          </Link>
        </div>
      </div>
    );
  }

  return <AppWorkspaceLayout />;
};

const LegacyTenantDetailRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/app/appointment-setter/tenants/${id}`} replace />;
};

const LegacyTenantEditRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/app/appointment-setter/tenants/${id}/edit`} replace />;
};

const withSuspense = (Component, message, fullScreen = false) => (
  <RouteSuspense message={message}>
    <Component fullScreen={fullScreen} />
  </RouteSuspense>
);

export const createAppRouter = () =>
  createBrowserRouter([
    { path: "/", element: <RootRedirect /> },
    {
      element: <PublicOnlyRoute />,
      children: [
        {
          path: "/login",
          element: withSuspense(LoginForm, "Preparing sign in..."),
        },
        {
          path: "/mindrind/admin/signup",
          element: withSuspense(RegisterForm, "Preparing registration..."),
        },
        {
          path: "/mindrind/admin/forgot-password",
          element: withSuspense(ForgotPasswordForm, "Preparing password reset..."),
        },
        {
          path: "/mindrind/admin/setup-password",
          element: withSuspense(SetupPasswordForm, "Preparing account setup..."),
        },
        {
          path: "/mindrind/admin/reset-password",
          element: withSuspense(ResetPasswordForm, "Preparing password reset..."),
        },
        {
          path: "/register",
          element: <Navigate to="/mindrind/admin/signup" replace />,
        },
        {
          path: "/forgot-password",
          element: <Navigate to="/mindrind/admin/forgot-password" replace />,
        },
        {
          path: "/setup-password",
          element: <Navigate to="/mindrind/admin/setup-password" replace />,
        },
        {
          path: "/reset-password",
          element: <Navigate to="/mindrind/admin/reset-password" replace />,
        },
      ],
    },
    {
      element: <ProtectedRoute />,
      children: [
        { path: "/apps", element: <LandingRedirect /> },
        { path: "/app", element: <LandingRedirect /> },
        {
          path: "/app/appointment-setter",
          element: <AppGate appId="appointment_setter" />,
          children: getAppointmentSetterRoutes(),
        },
        {
          path: "/app/chatbot-agents",
          element: <AppGate appId="chatbot_agents" />,
          children: getChatbotAgentRoutes(),
        },
        {
          path: "/app/sms",
          element: <AppGate appId="sms" />,
          children: getSmsRoutes(),
        },
        {
          path: "/app/users",
          element: <AppGate appId="users" />,
          children: getUsersRoutes(),
        },
        {
          path: "/dashboard",
          element: <Navigate to={WORKSPACE_ROUTES.frontDesk} replace />,
        },
        {
          path: "/appointments",
          element: <Navigate to={WORKSPACE_ROUTES.schedule} replace />,
        },
        {
          path: "/tenants",
          element: <Navigate to="/app/appointment-setter/tenants" replace />,
        },
        {
          path: "/tenants/create",
          element: (
            <Navigate to="/app/appointment-setter/tenants/create" replace />
          ),
        },
        { path: "/tenants/:id", element: <LegacyTenantDetailRedirect /> },
        { path: "/tenants/:id/edit", element: <LegacyTenantEditRedirect /> },
        {
          path: "/agents",
          element: (
            <Navigate to="/app/appointment-setter/voice-agents" replace />
          ),
        },
        {
          path: "/voice-agent",
          element: (
            <Navigate to="/app/appointment-setter/voice-testing" replace />
          ),
        },
        {
          path: "/twilio-integration",
          element: <Navigate to="/app/appointment-setter/twilio" replace />,
        },
      ],
    },
    { path: "*", element: <Navigate to="/" replace /> },
  ]);
