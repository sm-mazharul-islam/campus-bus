"use client";

import React, { useEffect, useState } from "react";
import { Compass, LogOut, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/theme/theme-toggle";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface DashboardShellProps {
  user: {
    name: string;
    subtitle?: string | null;
  };
  roleLabel: string;
  navItems: DashboardNavItem[];
  activeId: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
  title?: string;
  fill?: boolean;
  children: React.ReactNode;
}

export default function DashboardShell({
  user,
  roleLabel,
  navItems,
  activeId,
  onNavigate,
  onLogout,
  title,
  fill = false,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleNavigate = (id: string) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  return (
    <div
      className={`dash-root w-full flex font-sans ${
        fill ? "min-h-screen xl:h-screen xl:overflow-hidden" : "min-h-screen"
      }`}
    >
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`dash-sidebar fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 h-16 border-b dash-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-[#003087] p-2 rounded-xl border border-[#D4AF37]/30 shadow-lg shrink-0">
              <Compass className="h-5 w-5 text-[#D4AF37] animate-spin-slow" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight dash-heading truncate">CampusBus</p>
              <p className="text-[10px] dash-muted truncate">{roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg dash-muted hover:opacity-80 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-1" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`dash-nav-item group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive ? "dash-nav-item-active" : ""
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive ? "text-[#D4AF37]" : "text-[#D4AF37]/70 group-hover:text-[#D4AF37]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-[#D4AF37] text-slate-950 text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t dash-border shrink-0">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37] p-0.5 flex items-center justify-center font-bold text-white text-sm shrink-0">
              {user.name.charAt(0) || "C"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold dash-heading truncate">{user.name}</p>
              <p className="text-[10px] dash-muted truncate">{user.subtitle || roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col lg:pl-72 xl:min-h-0">
        <header className="dash-topbar sticky top-0 z-30 border-b h-16 px-4 md:px-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl dash-nav-item cursor-pointer lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm md:text-base font-bold tracking-tight dash-heading truncate">
                {title || roleLabel}
              </h1>
              <p className="text-[10px] md:text-[11px] dash-muted truncate hidden sm:block">
                Bangladesh University Transit Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <ThemeToggle variant="compact" />
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-semibold dash-heading">{user.name}</span>
              <span className="text-[10px] text-[#D4AF37]">{roleLabel}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#003087] to-[#D4AF37] flex items-center justify-center font-bold text-white text-xs md:hidden">
              {user.name.charAt(0) || "C"}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-all duration-300 cursor-pointer"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main
          className={`flex-1 w-full mx-auto p-4 md:p-6 ${
            fill
              ? "max-w-[1600px] xl:min-h-0 xl:overflow-hidden"
              : "max-w-7xl"
          }`}
        >
          <div key={activeId} className="animate-rise-in h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
