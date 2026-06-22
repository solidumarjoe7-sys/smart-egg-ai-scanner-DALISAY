/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
  Layers,
  CheckCircle,
  Clock,
  Sparkles,
  Award
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from "recharts";
import { ScanRecord, DashboardStats } from "../types";
import { getDashboardStats } from "../utils/db";

interface DashboardProps {
  history: ScanRecord[];
}

const COLORS = [
  "#2563EB", // Primary Blue
  "#3B82F6", // Light Blue
  "#06B6D4", // Cyan
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#8B5CF6", // Purple
  "#EC4899"  // Pink
];

export default function Dashboard({ history }: DashboardProps) {
  // Compute Stats
  const stats = useMemo(() => getDashboardStats(history), [history]);

  // Egg Age distribution calculations
  const distributionData = useMemo(() => {
    const counts: { [age: string]: number } = {};
    history.forEach((rec) => {
      counts[rec.prediction] = (counts[rec.prediction] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [history]);

  // Weekly scan count calculations
  const weeklyTrendData = useMemo(() => {
    // Generate representable days of the past week
    const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const days = Array.from({ length: 7 })
      .map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return {
          dateStr: d.toLocaleDateString(),
          name: weekdayNames[d.getDay()],
          count: 0,
        };
      })
      .reverse();

    history.forEach((rec) => {
      try {
        const recDateStr = new Date(rec.date).toLocaleDateString();
        const found = days.find((d) => d.dateStr === recDateStr);
        if (found) {
          found.count++;
        }
      } catch {
        // Fallback for simple date strings
      }
    });

    return days;
  }, [history]);

  // Monthly activity tracking calculations
  const monthlyTrendData = useMemo(() => {
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const months = Array.from({ length: 6 })
      .map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return {
          monthIdx: d.getMonth(),
          name: monthNames[d.getMonth()],
          scans: 0,
        };
      })
      .reverse();

    history.forEach((rec) => {
      try {
        const recDate = new Date(rec.date);
        const found = months.find((m) => m.monthIdx === recDate.getMonth());
        if (found) {
          found.scans++;
        }
      } catch {
        // fallback
      }
    });

    return months;
  }, [history]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Hatchery Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Real-time egg incubation aging analysis, candling counts, and status accuracy report.
          </p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-mono">
          <Activity className="w-4 h-4 text-blue-500 animate-pulse" />
          <span>Active Calibration: Day 1 to 21 • Healthy Egg models</span>
        </div>
      </div>

      {/* STATISTICS METRICS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Metric 1: Total scans */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">Total Scans</span>
            <span className="p-1.5 bg-blue-50 dark:bg-slate-800 text-blue-600 rounded-lg text-xs font-semibold">All Time</span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{stats.totalScans}</h3>
            <span className="text-[10px] text-slate-400 block mt-1">✓ Logged in IndexedDB</span>
          </div>
        </motion.div>

        {/* Metric 2: Today scans */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">Today's Scans</span>
            <span className="p-1.5 bg-sky-50 dark:bg-slate-800 text-sky-600 rounded-lg text-xs font-semibold">Today</span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{stats.todayScans}</h3>
            <span className="text-[10px] text-emerald-500 inline-flex items-center gap-0.5 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" /> Auto-tracked
            </span>
          </div>
        </motion.div>

        {/* Metric 3: Weekly scans */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">Weekly Scans</span>
            <span className="p-1.5 bg-violet-50 dark:bg-slate-800 text-violet-600 rounded-lg text-xs font-semibold">7 Days</span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{stats.weeklyScans}</h3>
            <span className="text-[10px] text-slate-450 block mt-1">Rolling week performance</span>
          </div>
        </motion.div>

        {/* Metric 4: Monthly scans */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">Monthly Scans</span>
            <span className="p-1.5 bg-cyan-50 dark:bg-slate-800 text-cyan-600 rounded-lg text-xs font-semibold">30 Days</span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{stats.monthlyScans}</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Current batch incubation schedule</span>
          </div>
        </motion.div>

        {/* Metric 5: Accuracy rate */}
        <motion.div
          whileHover={{ y: -2 }}
          className="bg-gradient-to-br from-blue-600 to-sky-500 p-5 rounded-2xl shadow-lg flex flex-col justify-between text-white col-span-2 lg:col-span-1"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs uppercase tracking-wider text-blue-100 font-mono">Confidence Index</span>
            <Award className="w-5 h-5 text-yellow-300" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl sm:text-3xl font-black text-white">{stats.accuracyRate}%</h3>
            <span className="text-[10px] text-blue-50 font-mono flex items-center gap-1.5 mt-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-300" /> Optimal Scans Ratio
            </span>
          </div>
        </motion.div>

      </div>

      {/* RECHARTS PLOTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Column Left: Egg Age Distribution Pie chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col">
          <div className="mb-4">
            <h3 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">Egg Age Distribution</h3>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Summary of currently scanned eggs grouped by days/incubation stage</p>
          </div>

          <div className="flex-1 min-h-[260px] flex items-center justify-center relative">
            {distributionData.length === 0 ? (
              <div className="text-center text-slate-400 text-xs py-10 space-y-2">
                <span>No egg classification records found. Capture scans to populate.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "none",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Column Right: Bar chart (Weekly counts) & Line chart (Monthly Activity) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Bar Chart: Weekly Scan counts */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800/80">
            <div className="mb-4 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">Weekly Scan Volume</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Candling logs registered across the current week</p>
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-md">Mon-Sun</span>
            </div>

            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyTrendData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(37, 99, 235, 0.05)" }}
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "none",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Line Chart: Monthly Activity */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800/80">
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">Monthly Active candling</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Incubator batch throughput over the last 6 months</p>
            </div>

            <div className="h-[180px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-800/50" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "none",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scans"
                    stroke="#10B981"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
