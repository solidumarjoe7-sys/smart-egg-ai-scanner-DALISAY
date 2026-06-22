/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { Camera, LayoutDashboard, History, Settings, Sparkles, Database } from "lucide-react";
import { DashboardStats } from "../types";

interface LandingPageProps {
  onNavigate: (view: "landing" | "scanner" | "history" | "dashboard" | "settings") => void;
  stats: DashboardStats;
}

export default function LandingPage({ onNavigate, stats }: LandingPageProps) {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-800 dark:text-slate-100 overflow-hidden">
      
      {/* Decorative Blur Orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-blue-600/10 dark:bg-blue-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-cyan-600/10 dark:bg-cyan-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full text-center space-y-10 z-10">
        
        {/* Animated Logo Container */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="relative"
          >
            {/* Glowing Aura */}
            <div className="absolute inset-0 bg-blue-500 rounded-full blur-2xl opacity-20 dark:opacity-35 animate-pulse" />
            
            <div className="relative bg-gradient-to-tr from-blue-600 to-sky-400 p-8 rounded-full shadow-2xl flex items-center justify-center text-6xl">
              <span role="img" aria-label="Camera and Egg" className="drop-shadow-lg select-none">
                📷🥚
              </span>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                className="absolute -inset-2 border-2 border-dashed border-sky-300/40 rounded-full"
              />
            </div>
          </motion.div>
        </div>

        {/* Text Header Section */}
        <div className="space-y-4">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-yellow-500 dark:text-yellow-400" />
            Next-gen Incubation Monitor
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight"
          >
            <span className="text-slate-900 dark:text-white">SMART EGG</span>{" "}
            <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 bg-clip-text text-transparent">
              AI SCANNER
            </span>
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-base sm:text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium"
          >
            AI-Powered Egg Age Detection & Incubation Health Assessment System using computer vision models
          </motion.p>
        </div>

        {/* Rapid Navigation Action Cards */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 text-left max-w-3xl mx-auto"
        >
          {/* Action 1: Scanner */}
          <button
            onClick={() => onNavigate("scanner")}
            id="btn-nav-scanner"
            className="group relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 p-6 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between h-44 text-white hover:shadow-blue-500/20 shadow-md cursor-pointer"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-300">
              <Camera className="w-24 h-24 stroke-[1]" />
            </div>
            <div className="bg-white/10 dark:bg-white/15 p-3 rounded-xl w-12 h-12 flex items-center justify-center">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Start Scanning</h3>
              <p className="text-blue-100 text-xs mt-1">Open camera to capture and classify incubating egg age</p>
            </div>
          </button>

          {/* Action 2: History */}
          <button
            onClick={() => onNavigate("history")}
            id="btn-nav-history"
            className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 hover:scale-[1.02] flex flex-col justify-between h-44 cursor-pointer"
          >
            <div className="bg-blue-50 dark:bg-slate-800 p-3 rounded-xl w-12 h-12 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform duration-200">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">View History</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Access stored records, filter scan categories, and export reports
              </p>
            </div>
          </button>

          {/* Action 3: Analytics */}
          <button
            onClick={() => onNavigate("dashboard")}
            id="btn-nav-dashboard"
            className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 hover:scale-[1.02] flex flex-col justify-between h-44 cursor-pointer"
          >
            <div className="bg-blue-50 dark:bg-slate-800 p-3 rounded-xl w-12 h-12 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform duration-200">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Dashboard</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                Monitor accuracy metrics, weekly scans, and age distribution
              </p>
            </div>
          </button>
        </motion.div>

        {/* Dynamic Metric Dashboard Summary Pill */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="inline-flex flex-wrap shadow-sm border border-slate-200/60 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 sm:p-5 max-w-xl mx-auto w-full justify-around items-center gap-4 text-xs font-mono"
        >
          <div className="text-center px-4">
            <span className="block text-slate-400 dark:text-slate-500 tracking-wider uppercase text-[10px]">Total Scans</span>
            <span className="block text-lg font-bold text-blue-600 dark:text-blue-400 mt-0.5">{stats.totalScans}</span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div className="text-center px-4">
            <span className="block text-slate-400 dark:text-slate-500 tracking-wider uppercase text-[10px]">Today Scans</span>
            <span className="block text-lg font-bold text-sky-500 dark:text-sky-300 mt-0.5">{stats.todayScans}</span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div className="text-center px-4">
            <span className="block text-slate-400 dark:text-slate-500 tracking-wider uppercase text-[10px]">Optimal Accuracy</span>
            <span className="block text-lg font-bold text-emerald-500 dark:text-emerald-400 mt-0.5">{stats.accuracyRate}%</span>
          </div>
        </motion.div>

        {/* Admin note about dynamic model configuration */}
        <div className="text-center text-[11px] text-slate-400 max-w-md mx-auto leading-relaxed border-t border-slate-100 dark:border-slate-800/40 pt-4">
          <Database className="inline-block w-3 h-3 mr-1 text-slate-400" />
          Teachable Machine model integration can be dynamically reconfigured inside the <b>Settings</b> menu.
        </div>

      </div>
    </div>
  );
}
