"use client";

import React from "react";
import { Activity, Compass } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

interface AdminOverviewChartsProps {
  fleetStatusData: Array<{ name: string; count: number }>;
  routeStopsData: Array<{ name: string; stops: number }>;
}

export default function AdminOverviewCharts({
  fleetStatusData,
  routeStopsData,
}: AdminOverviewChartsProps) {
  const tooltipStyle = {
    backgroundColor: "var(--surface-dark)",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    fontSize: "12px",
    color: "var(--foreground)",
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Fleet Status Distribution Bar Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-[#D4AF37]" />
          <span>Fleet Status Distribution</span>
        </h3>
        <div className="h-[250px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fleetStatusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Route Stops Distribution Line Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-blue-400" />
          <span>Route Stops Densities</span>
        </h3>
        <div className="h-[250px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={routeStopsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="stops" stroke="#003087" strokeWidth={3} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
