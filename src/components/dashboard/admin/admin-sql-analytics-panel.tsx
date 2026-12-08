"use client";

import React, { useEffect, useState } from "react";
import { Database, RefreshCw } from "lucide-react";

type SqlTabKey = "aggregates" | "boarding" | "joins" | "subquery" | "groupby";

interface AnalyticsReportPayload {
  summary: {
    totalActivities: number;
    uniqueDrivers: number;
    totalKilometers: number;
    avgKilometers: number;
    minKilometers: number;
    maxKilometers: number;
    totalHoursDriven: number;
  };
  aggregateByBus: Array<{
    busNumber: string;
    tripCount: number;
    totalKilometers: number;
    avgKilometers: number;
    minKilometers: number;
    maxKilometers: number;
    totalHoursDriven: number;
  }>;
  joins: {
    inner: Array<{ busNumber: string; status: string; driverName: string | null; driverEmail: string | null }>;
    left: Array<{ busNumber: string; status: string; routeName: string | null }>;
    right: Array<{ routeName: string; busNumber: string | null; status: string | null }>;
    full: Array<{ busNumber: string | null; busStatus: string | null; driverName: string | null; driverRole: string | null }>;
  };
  groupBy: {
    boardingsByBus: Array<{ busNumber: string; boardingCount: number; uniqueStudents: number }>;
    havingAtLeastTwoBoardings: Array<{ busNumber: string; boardingCount: number }>;
  };
  subqueries: {
    aboveAverageCapacityBuses: Array<{ busNumber: string; capacity: number; status: string }>;
    perBusCounts: Array<{ busNumber: string; boardingCount: number; tripCount: number }>;
  };
}

interface BoardingHistoryRow {
  id: string;
  studentId: string;
  studentName: string;
  busNumber: string;
  timestamp: string;
}

export default function AdminSqlAnalyticsPanel() {
  const [activeTab, setActiveTab] = useState<SqlTabKey>("aggregates");
  const [report, setReport] = useState<AnalyticsReportPayload | null>(null);
  const [boardingRows, setBoardingRows] = useState<BoardingHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSqlAnalytics = async () => {
    const [analyticsRes, selectRes] = await Promise.all([
      fetch("/api/admin/analytics", { cache: "no-store" }),
      fetch("/api/sql-operations/select", { cache: "no-store" }),
    ]);

    if (!analyticsRes.ok) {
      throw new Error(`Analytics request failed (${analyticsRes.status})`);
    }
    const analyticsJson = await analyticsRes.json();
    const selectJson = selectRes.ok ? await selectRes.json() : null;

    return {
      report: (analyticsJson.report ?? null) as AnalyticsReportPayload | null,
      boardingRows: (selectJson?.data?.boardingHistory ?? []) as BoardingHistoryRow[],
    };
  };

  const loadSqlAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchSqlAnalytics();
      setReport(result.report);
      setBoardingRows(result.boardingRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load SQL analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchSqlAnalytics()
      .then((result) => {
        if (cancelled) return;
        setReport(result.report);
        setBoardingRows(result.boardingRows);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load SQL analytics");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const tabs: Array<{ key: SqlTabKey; label: string }> = [
    { key: "aggregates", label: "Aggregates & HAVING" },
    { key: "boarding", label: "Boarding SELECT" },
    { key: "joins", label: "JOINs (4 Types)" },
    { key: "subquery", label: "Subqueries" },
    { key: "groupby", label: "GROUP BY" },
  ];

  return (
    <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-[#D4AF37]" />
            <span>PostgreSQL Raw SQL Analytics &amp; Boarding History</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Live read-only queries executed directly on Neon PostgreSQL via node-postgres (pg).
          </p>
        </div>

        <button
          type="button"
          onClick={loadSqlAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#003087]/40 border border-[#D4AF37]/30 text-white hover:bg-[#003087]/60 transition disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-[#D4AF37] ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Refreshing..." : "Refresh SQL"}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
              activeTab === tab.key
                ? "bg-[#D4AF37]/20 border-[#D4AF37]/50 text-[#D4AF37]"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {error}
        </div>
      )}

      {!error && report && activeTab === "aggregates" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">COUNT Trips</div>
              <div className="text-lg font-bold text-white">{report.summary.totalActivities}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">SUM Kilometers</div>
              <div className="text-lg font-bold text-[#D4AF37]">{report.summary.totalKilometers} km</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">AVG Kilometers</div>
              <div className="text-lg font-bold text-white">{report.summary.avgKilometers} km</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">MIN Kilometers</div>
              <div className="text-lg font-bold text-sky-300">{report.summary.minKilometers} km</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">MAX Kilometers</div>
              <div className="text-lg font-bold text-emerald-300">{report.summary.maxKilometers} km</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[11px] text-slate-400">SUM Hours</div>
              <div className="text-lg font-bold text-white">{report.summary.totalHoursDriven} hrs</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2 pr-4">Bus (GROUP BY + HAVING)</th>
                  <th className="py-2 pr-4">Trips</th>
                  <th className="py-2 pr-4">Total Km</th>
                  <th className="py-2 pr-4">Avg Km</th>
                  <th className="py-2 pr-4">Min / Max Km</th>
                  <th className="py-2">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {report.aggregateByBus.map((row) => (
                  <tr key={row.busNumber}>
                    <td className="py-2 pr-4 font-semibold text-white">{row.busNumber}</td>
                    <td className="py-2 pr-4">{row.tripCount}</td>
                    <td className="py-2 pr-4 text-[#D4AF37]">{row.totalKilometers} km</td>
                    <td className="py-2 pr-4">{row.avgKilometers} km</td>
                    <td className="py-2 pr-4">
                      {row.minKilometers} / {row.maxKilometers}
                    </td>
                    <td className="py-2">{row.totalHoursDriven} hrs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!error && activeTab === "boarding" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-white/10">
              <tr>
                <th className="py-2 pr-4">Student Name</th>
                <th className="py-2 pr-4">Student ID</th>
                <th className="py-2 pr-4">Bus</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {boardingRows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-slate-400">
                    No boarding records found.
                  </td>
                </tr>
              ) : (
                boardingRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-4 font-medium text-white">{row.studentName}</td>
                    <td className="py-2 pr-4 font-mono">{row.studentId}</td>
                    <td className="py-2 pr-4 text-[#D4AF37]">{row.busNumber}</td>
                    <td className="py-2 text-slate-400">{new Date(row.timestamp).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {!error && report && activeTab === "joins" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">INNER JOIN (Bus ↔ User Driver)</div>
            <ul className="space-y-1.5 text-slate-200">
              {report.joins.inner.map((r) => (
                <li key={r.busNumber}>
                  <span className="font-semibold text-white">{r.busNumber}</span> — {r.driverName} ({r.driverEmail})
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">LEFT JOIN (All Buses → Route)</div>
            <ul className="space-y-1.5 text-slate-200">
              {report.joins.left.map((r, i) => (
                <li key={`${r.busNumber}-${i}`}>
                  <span className="font-semibold text-white">{r.busNumber}</span> ({r.status}) →{" "}
                  {r.routeName ?? "No Route Assigned"}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">RIGHT JOIN (All Routes → Bus)</div>
            <ul className="space-y-1.5 text-slate-200">
              {report.joins.right.map((r) => (
                <li key={r.routeName}>
                  <span className="font-semibold text-white">{r.routeName}</span> →{" "}
                  {r.busNumber ?? "Unassigned"}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">FULL JOIN (Bus ⟗ User)</div>
            <div className="max-h-40 overflow-y-auto space-y-1 text-slate-200">
              {report.joins.full.map((r, i) => (
                <div key={i}>
                  {r.busNumber ?? "No Bus"} ↔ {r.driverName ?? "No Driver"} ({r.driverRole ?? "N/A"})
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!error && report && activeTab === "subquery" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">
              WHERE Subquery: Capacity &gt; AVG(Capacity)
            </div>
            <ul className="space-y-1.5 text-slate-200">
              {report.subqueries.aboveAverageCapacityBuses.map((b) => (
                <li key={b.busNumber}>
                  <span className="font-semibold text-white">{b.busNumber}</span> — {b.capacity} seats ({b.status})
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">
              SELECT Subqueries: Boarding &amp; Trip Counts
            </div>
            <ul className="space-y-1.5 text-slate-200">
              {report.subqueries.perBusCounts.map((b) => (
                <li key={b.busNumber}>
                  <span className="font-semibold text-white">{b.busNumber}</span> — {b.boardingCount} boardings,{" "}
                  {b.tripCount} trips
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {!error && report && activeTab === "groupby" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">GROUP BY BoardingRecord.busNumber</div>
            <ul className="space-y-1.5 text-slate-200">
              {report.groupBy.boardingsByBus.map((row) => (
                <li key={row.busNumber}>
                  <span className="font-semibold text-white">{row.busNumber}</span> — {row.boardingCount} check-ins (
                  {row.uniqueStudents} unique students)
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-semibold text-[#D4AF37] mb-2">GROUP BY + HAVING (Count &gt;= 1)</div>
            <ul className="space-y-1.5 text-slate-200">
              {report.groupBy.havingAtLeastTwoBoardings.map((row) => (
                <li key={row.busNumber}>
                  <span className="font-semibold text-white">{row.busNumber}</span> — {row.boardingCount} boardings
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
