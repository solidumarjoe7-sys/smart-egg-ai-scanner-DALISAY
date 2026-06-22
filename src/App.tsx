/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { jsPDF } from "jspdf";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  LayoutDashboard,
  History,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Sparkles,
  Award,
  Egg,
  TrendingUp,
  FileText
} from "lucide-react";
import { AppSettings, ScanRecord, ThemeMode } from "./types";
import {
  getStoredSettings,
  saveStoredSettings,
  getScanHistory,
  saveScanHistory,
  getDashboardStats
} from "./utils/db";

// import subcomponents
import LandingPage from "./components/LandingPage";
import CameraScanner from "./components/CameraScanner";
import ResultsPage from "./components/ResultsPage";
import Dashboard from "./components/Dashboard";
import ScanHistory from "./components/ScanHistory";
import SettingsPage from "./components/SettingsPage";

export default function App() {
  const [currentView, setCurrentView] = useState<"landing" | "scanner" | "history" | "dashboard" | "settings">("landing");
  const [settings, setSettings] = useState<AppSettings>(() => getStoredSettings());
  const [history, setHistory] = useState<ScanRecord[]>(() => getScanHistory());
  const [activeResult, setActiveResult] = useState<ScanRecord | null>(null);

  // Auto-wipe default mock stats on mount to start fresh if the user has never scanned anything
  useEffect(() => {
    const isOnlyMockData = history.length === 5 && history.every((h) => h.id.startsWith("scan-"));
    if (isOnlyMockData) {
      setHistory([]);
      saveScanHistory([]);
    }
  }, []);

  // Sync class based theme triggers
  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const updateTheme = () => {
      const isDark =
        settings.theme === "dark" ||
        (settings.theme === "system" && mediaQuery.matches);

      if (isDark) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    updateTheme();

    if (settings.theme === "system") {
      mediaQuery.addEventListener("change", updateTheme);
      return () => mediaQuery.removeEventListener("change", updateTheme);
    }
  }, [settings.theme]);

  // Handle saving new/modified application configurations
  const handleSaveSettings = (updated: AppSettings) => {
    setSettings(updated);
    saveStoredSettings(updated);
  };

  // Handle resetting settings back to standard hatchery anchors
  const handleResetSettings = () => {
    localStorage.removeItem("smart_egg_settings");
    setSettings(getStoredSettings());
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveScanHistory([]);
  };

  const handleLoadDemoData = () => {
    const records: ScanRecord[] = [
      {
        id: "scan-1",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%231E293B'/><ellipse cx='200' cy='200' rx='100' ry='130' fill='%23EA580C' opacity='0.8' filter='blur(15px)'/><circle cx='180' cy='220' r='10' fill='%23000' opacity='0.5'/></svg>",
        prediction: "Day 14",
        confidence: 97.8,
        status: "Healthy Embryo",
        date: "2026-06-18",
        time: "10:30 AM",
        probabilityBreakdown: { "Day 14": 97.8, "Day 18": 2.2, "Day 10": 0.0 }
      },
      {
        id: "scan-2",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%2319202D'/><ellipse cx='200' cy='200' rx='100' ry='130' fill='%23CA8A04' opacity='0.7' filter='blur(10px)'/></svg>",
        prediction: "Day 7",
        confidence: 91.2,
        status: "Healthy Embryo",
        date: "2026-06-19",
        time: "02:15 PM",
        probabilityBreakdown: { "Day 7": 91.2, "Day 5": 6.3, "Fertile Egg": 2.5 }
      },
      {
        id: "scan-3",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23161D2A'/><ellipse cx='200' cy='200' rx='98' ry='128' fill='%23DC2626' opacity='0.5' filter='blur(25px)'/></svg>",
        prediction: "Dead Embryo",
        confidence: 88.5,
        status: "Dead Embryo",
        date: "2026-06-20",
        time: "11:05 AM",
        probabilityBreakdown: { "Dead Embryo": 88.5, "Day 7": 8.0, "Day 5": 3.5 }
      }
    ];
    setHistory(records);
    saveScanHistory(records);
  };

  // Log active records right after capture completed, merging with state
  const handleScanCompleted = (record: ScanRecord) => {
    const updated = [record, ...history];
    setHistory(updated);
    saveScanHistory(updated);
    setActiveResult(record); // transition focus to the classification details report
  };

  // Modify local record (append comments/remarks)
  const handleSaveWithNotes = (id: string, notes: string) => {
    const updated = history.map((rec) => {
      if (rec.id === id) {
        return { ...rec, notes };
      }
      return rec;
    });
    setHistory(updated);
    saveScanHistory(updated);
    // synchronize active result as well
    if (activeResult && activeResult.id === id) {
      setActiveResult({ ...activeResult, notes });
    }
  };

  // Delete a single record log
  const handleDeleteRecord = (id: string) => {
    const updated = history.filter((rec) => rec.id !== id);
    setHistory(updated);
    saveScanHistory(updated);
    if (activeResult && activeResult.id === id) {
      setActiveResult(null);
    }
  };

  // Bulk-delete groups of records
  const handleBulkDelete = (ids: string[]) => {
    const updated = history.filter((rec) => !ids.includes(rec.id));
    setHistory(updated);
    saveScanHistory(updated);
    if (activeResult && ids.includes(activeResult.id)) {
      setActiveResult(null);
    }
  };

  // Individual jsPDF receipt report download
  const handleExportPDFReceipt = (record: ScanRecord) => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [140, 200] // handy half-page index card format
      });

      // Frame card colors
      doc.setFillColor(37, 99, 235); // Blue Accent
      doc.rect(0, 0, 140, 32, "F");

      // Header labels
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("SMART EGG AI SCANNER", 10, 15);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.text("POULTRY INCUBATION CERTIFICATE", 10, 22);
      doc.text(`ID: ${record.id.toUpperCase()}`, 10, 26);

      // Metas grid
      doc.setTextColor(15, 23, 42); // slate dark
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("SCAN ANALYSIS INFORMATION", 10, 44);

      // Underline
      doc.setFillColor(226, 232, 240);
      doc.rect(10, 46, 120, 0.5, "F");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text(`Age Prediction:`, 10, 54);
      doc.setFont("helvetica", "bold");
      doc.text(record.prediction, 48, 54);

      doc.setFont("helvetica", "normal");
      doc.text(`Model Confidence:`, 10, 61);
      doc.setFont("helvetica", "bold");
      doc.text(`${record.confidence.toFixed(1)}%`, 48, 61);

      doc.setFont("helvetica", "normal");
      doc.text(`Embryo Development Status:`, 10, 68);
      doc.setFont("helvetica", "bold");
      doc.text(record.status, 48, 68);

      doc.setFont("helvetica", "normal");
      doc.text(`Timestamp:`, 10, 75);
      doc.setTextColor(100, 116, 139);
      doc.text(`${record.date} ${record.time}`, 48, 75);

      // Probabilities breakdown list
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.text("PROBABILITY DISTRIBUTION", 10, 88);
      doc.setFillColor(226, 232, 240);
      doc.rect(10, 90, 120, 0.5, "F");

      doc.setFont("helvetica", "normal");
      let spacingY = 98;
      Object.entries(record.probabilityBreakdown)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 4)
        .forEach(([lbl, score]) => {
          doc.text(`${lbl}:`, 12, spacingY);
          doc.text(`${score}%`, 80, spacingY);
          spacingY += 6;
        });

      // Remarks / notes box
      doc.setFillColor(248, 250, 252);
      doc.rect(10, 130, 120, 32, "F");
      
      doc.setTextColor(71, 85, 105);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text("HATCHERY REMARKS / REMINDER NOTES:", 14, 136);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      const notesLines = doc.splitTextToSize(
        record.notes || "No custom batch details joined. Please tag active incubators row values under administrative setup.",
        110
      );
      doc.text(notesLines, 14, 142);

      // footer
      doc.setFontSize(6.5);
      doc.setTextColor(148, 163, 184);
      doc.text("Smart Egg AI Scanner • Verification Index Report • Teachable Machine SDK", 10, 185);

      doc.save(`smart_egg_receipt_${record.id}.pdf`);
    } catch (e) {
      console.error("Individual PDF receipt generation error", e);
    }
  };

  // Computes dashboard stats directly
  const stats = useMemo(() => getDashboardStats(history), [history]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 font-sans transition-colors duration-200">
      
      {/* GLOBAL TOP NAVIGATION GLASS NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-850 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo brand */}
          <button
            onClick={() => {
              setActiveResult(null);
              setCurrentView("landing");
            }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 p-0.5 shadow-md flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
              <span role="img" aria-label="Egg Logo">🥚</span>
            </div>
            <div className="text-left">
              <span className="block font-black text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                SMART EGG
              </span>
              <span className="block text-[10px] text-blue-600 dark:text-blue-300 font-bold tracking-wider leading-none mt-1">
                AI SCANNING HUB
              </span>
            </div>
          </button>

          {/* Quick tab controllers */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
            
            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("landing");
              }}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
                currentView === "landing" && !activeResult
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              }`}
            >
              Home
            </button>

            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("scanner");
              }}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                currentView === "scanner" || activeResult
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              }`}
            >
              <Camera className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Incubator Lens</span>
            </button>

            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("history");
              }}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                currentView === "history"
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              }`}
            >
              <History className="w-4 h-4 text-slate-500" />
              <span>Logs ({history.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("dashboard");
              }}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                currentView === "dashboard"
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-slate-500" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("settings");
              }}
              className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                currentView === "settings"
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-sm font-semibold"
                  : "hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              }`}
            >
              <SettingsIcon className="w-4 h-4 text-slate-500" />
              <span>Admin Setup</span>
            </button>

          </nav>

          {/* Quick theme status tag & trigger details */}
          <div className="flex items-center gap-2">
            
            {/* Quick launch Scanner trigger for mobile/desktop headers */}
            <button
              onClick={() => {
                setActiveResult(null);
                setCurrentView("scanner");
              }}
              id="header-cta-scan"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md shadow-blue-500/10 cursor-pointer transition md:mr-1"
            >
              <Camera className="w-4 h-4 animate-pulse" />
              <span className="hidden sm:inline">Launch Lens</span>
            </button>

            {/* Configured Mode Toggle right inside Header */}
            <button
              onClick={() => {
                const nextTheme = settings.theme === "light" ? "dark" : settings.theme === "dark" ? "system" : "light";
                handleSaveSettings({ ...settings, theme: nextTheme });
              }}
              className="p-2.5 rounded-xl bg-slate-55 dark:bg-slate-850 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/40 dark:border-slate-800 cursor-pointer"
              title={`Active Theme: ${settings.theme}. Click to change.`}
            >
              {settings.theme === "dark" ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : settings.theme === "light" ? (
                <Sun className="w-4 h-4 text-orange-500" />
              ) : (
                <div className="w-4 h-4 flex gap-0.5">
                  <Sun className="w-2 h-4 text-orange-400" />
                  <Moon className="w-2 h-4 text-indigo-400" />
                </div>
              )}
            </button>

          </div>

        </div>
      </header>

      {/* RENDER VIEWER PAGES WITH SMOOTH ENTRANCES */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeResult ? (
            <motion.div
              key="results-report-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <ResultsPage
                record={activeResult}
                onSaveWithNotes={handleSaveWithNotes}
                onClearResult={() => setActiveResult(null)}
                onNavigateToHistory={() => {
                  setActiveResult(null);
                  setCurrentView("history");
                }}
                onExportPDFReceipt={handleExportPDFReceipt}
              />
            </motion.div>
          ) : (
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              {currentView === "landing" && (
                <LandingPage
                  onNavigate={setCurrentView}
                  stats={stats}
                />
              )}
              
              {currentView === "scanner" && (
                <CameraScanner
                  settings={settings}
                  onScanCompleted={handleScanCompleted}
                  onNavigate={setCurrentView}
                />
              )}

              {currentView === "history" && (
                <ScanHistory
                  history={history}
                  onDeleteRecord={handleDeleteRecord}
                  onBulkDelete={handleBulkDelete}
                />
              )}

              {currentView === "dashboard" && (
                <Dashboard
                  history={history}
                />
              )}

              {currentView === "settings" && (
                <SettingsPage
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onResetSettings={handleResetSettings}
                  onClearHistory={handleClearHistory}
                  onLoadDemoData={handleLoadDemoData}
                  hasRecords={history.length > 0}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* MOBILE BAR TAB NAVIGATION FOOTER (ONLY ON MOBILE WIDTH) */}
      <div className="md:hidden sticky bottom-0 z-40 bg-white/95 dark:bg-slate-900/95 border-t border-slate-150 dark:border-slate-850 flex justify-around py-3 px-2 text-[10px] font-bold text-slate-500">
        
        <button
          onClick={() => {
            setActiveResult(null);
            setCurrentView("landing");
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none ${
            currentView === "landing" && !activeResult ? "text-blue-600 dark:text-blue-400" : ""
          }`}
        >
          <span role="img" aria-label="home" className="text-lg">🏡</span>
          <span>Home</span>
        </button>

        <button
          onClick={() => {
            setActiveResult(null);
            setCurrentView("scanner");
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none ${
            currentView === "scanner" || activeResult ? "text-blue-600 dark:text-blue-400" : ""
          }`}
        >
          <span role="img" aria-label="lens" className="text-lg">📷</span>
          <span>Camera</span>
        </button>

        <button
          onClick={() => {
            setActiveResult(null);
            setCurrentView("history");
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none ${
            currentView === "history" ? "text-blue-600 dark:text-blue-400" : ""
          }`}
        >
          <span role="img" aria-label="logs" className="text-lg">📋</span>
          <span>Logs ({history.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveResult(null);
            setCurrentView("dashboard");
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none ${
            currentView === "dashboard" ? "text-blue-600 dark:text-blue-400" : ""
          }`}
        >
          <span role="img" aria-label="charts" className="text-lg">📊</span>
          <span>Stats</span>
        </button>

        <button
          onClick={() => {
            setActiveResult(null);
            setCurrentView("settings");
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer select-none ${
            currentView === "settings" ? "text-blue-600 dark:text-blue-400" : ""
          }`}
        >
          <span role="img" aria-label="settings" className="text-lg">⚙️</span>
          <span>Admin</span>
        </button>

      </div>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-850 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p>© 2026 Smart Egg AI Scanner Inc. • Production Ready Incubation Candler Logs• All rights reserved.</p>
          <p className="text-[10px] text-slate-500/85">
            Optimized for Mobile, Tablet and Desktop Viewports. Compliant with Adobe Scan interface standards • IndexedDB local persistent container.
          </p>
        </div>
      </footer>

    </div>
  );
}
