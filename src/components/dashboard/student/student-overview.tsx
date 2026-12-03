"use client";

import React from "react";
import { Bus, Route, Star, User } from "lucide-react";
import BusMap from "@/components/map/bus-map";
import type { BusMapProps } from "@/components/map/bus-map";
import StudentFleetList from "./student-fleet-list";

type BusItem = BusMapProps["buses"][number];
type RouteItem = BusMapProps["routes"][number];

interface StudentOverviewProps {
  buses: BusItem[];
  routes: RouteItem[];
  assignedBus: string | null;
  selectedBusNumber: string | null;
  setSelectedBusNumber: (num: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  favorites: string[];
  toggleFavorite: (num: string) => void;
  onApplyBus: (busNumber: string) => Promise<{ success?: boolean; error?: string }>;
}

export default function StudentOverview({
  buses,
  routes,
  assignedBus,
  selectedBusNumber,
  setSelectedBusNumber,
  searchQuery,
  setSearchQuery,
  favorites,
  toggleFavorite,
  onApplyBus,
}: StudentOverviewProps) {
  const activeBuses = buses.filter((bus) => bus.status === "ACTIVE").length;

  const stats = [
    {
      label: "Active Buses",
      value: `${activeBuses}/${buses.length}`,
      icon: Bus,
      accent: true,
    },
    {
      label: "Transit Lines",
      value: routes.length,
      icon: Route,
      accent: false,
    },
    {
      label: "Your Bus",
      value: assignedBus || "Unassigned",
      icon: User,
      accent: Boolean(assignedBus),
    },
    {
      label: "Saved Favorites",
      value: favorites.length,
      icon: Star,
      accent: false,
    },
  ];

  return (
    <div className="flex flex-col gap-4 xl:h-full xl:min-h-0">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="glass-panel p-3.5 rounded-2xl border border-white/5 flex items-center gap-3 min-w-0"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  stat.accent
                    ? "bg-[#D4AF37]/10 border-[#D4AF37]/25 text-[#D4AF37]"
                    : "bg-white/5 border-white/10 text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider dash-muted font-semibold truncate">
                  {stat.label}
                </p>
                <p
                  className={`text-lg font-bold leading-tight truncate ${
                    stat.accent ? "text-[#D4AF37]" : "dash-heading"
                  }`}
                >
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 xl:min-h-0 xl:flex-1 xl:flex-row">
        <div className="xl:flex xl:min-h-[200px] xl:flex-1 xl:flex-col">
          <BusMap
            buses={buses}
            selectedBusNumber={selectedBusNumber}
            routes={routes}
            onApplyBus={onApplyBus}
            currentAssignedBus={assignedBus}
            fill
          />
        </div>

        <div className="xl:w-[340px] xl:min-h-0 xl:flex xl:flex-col">
          <StudentFleetList
            buses={buses}
            routes={routes}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedBusNumber={selectedBusNumber}
            setSelectedBusNumber={setSelectedBusNumber}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        </div>
      </div>
    </div>
  );
}
