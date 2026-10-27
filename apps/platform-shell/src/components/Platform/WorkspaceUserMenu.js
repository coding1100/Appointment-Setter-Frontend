import React from "react";
import { useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronUp, LogOut } from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { usePlatform } from "../../contexts/PlatformContext";

const initialsFromUser = (user) => {
  const first = user?.first_name?.[0] || "";
  const last = user?.last_name?.[0] || "";
  return `${first}${last}`.toUpperCase() || "AI";
};

const roleLabelFromUser = (user) => {
  const platformRoleName = String(user?.platform_role_name || "").trim();
  if (platformRoleName) return platformRoleName;
  return String(user?.role || "").replace(/_/g, " ");
};

const WorkspaceUserMenu = () => {
  const { user, logout } = useAuth();
  const { actor } = usePlatform();
  const navigate = useNavigate();
  const displayActor = actor || user;
  const fullName = `${displayActor?.first_name || ""} ${displayActor?.last_name || ""}`.trim();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-white/5"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
            {initialsFromUser(displayActor)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-white">{fullName}</span>
            <span className="block truncate text-xs capitalize text-white/50">{roleLabelFromUser(displayActor)}</span>
          </span>
          <ChevronUp className="h-4 w-4 shrink-0 text-white/50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="top"
          sideOffset={8}
          align="start"
          className="z-50 min-w-[200px] rounded-lg border border-line bg-white p-1.5 shadow-lg"
        >
          <DropdownMenu.Item
            onSelect={handleLogout}
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-ink outline-none data-[highlighted]:bg-canvas"
          >
            <LogOut className="h-4 w-4 text-[#b42318]" />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

export default WorkspaceUserMenu;
