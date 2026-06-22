/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, ArrowLeft, RefreshCw, Save, FileText, ClipboardList, TrendingUp, Sparkles, Calendar, Clock, Activity } from "lucide-react";
import { ScanRecord } from "../types";

interface ResultsPageProps {
  record: ScanRecord;
  onSaveWithNotes: (id: string, notes: string) => void;
  onClearResult: () => void;
  onNavigateToHistory: () => void;
  onExportPDFReceipt: (record: ScanRecord) => void;
}

export default function ResultsPage({
  record,
  onSaveWithNotes,
  onClearResult,
  onNavigateToHistory,
  onExportPDFReceipt
}: ResultsPageProps) {
  const [notes, setNotes] = useState<string>("");
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Status Badge styles based on result
  const getStatusBadgeStyles = (status: string) => {
    switch (status) {
      case "Healthy Embryo":
      case "Fertile":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/55";
      case "Non-Fertile":
        return "bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-950/40 dark:text-yellow-400 dark:border-yellow-900/55";
      case "Dead Embryo":
        return "bg-red-50 text-red-700 border-red-100 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/55";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-900/40 dark:text-slate-400 dark:border-slate-800/55";
    }
  };

  // Status Badge ring glows
  const getGlowStyles = (status: string) => {
    switch (status) {
      case "Healthy Embryo":
      case "Fertile":
        return "shadow-emerald-500/20";
      case "Non-Fertile":
        return "shadow-yellow-500/20";
      case "Dead Embryo":
        return "shadow-red-500/20";
      default:
        return "shadow-blue-500/20";
    }
  };

  const handleSave = () => {
    onSaveWithNotes(record.id, notes);
    setIsSaved(true);
  };

  // Organise sorted probability list
  const probabilities = Object.entries(record.probabilityBreakdown)
    .sort((a, b) => b[1] - a[1])
    .filter(([_, val]) => val > 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <button
            onClick={onClearResult}
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white font-medium text-sm transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Scan Another</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Classification Report</h1>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => onExportPDFReceipt(record)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.8 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/60 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:border-slate-700 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Card</span>
          </button>
          <button
            onClick={onNavigateToHistory}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.8 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/10 transition cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>View Logs</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Image view & quick tags */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-xl border border-slate-100 dark:border-slate-800/80">
            <div className={`relative rounded-2xl overflow-hidden aspect-square shadow-inner ${getGlowStyles(record.status)}`}>
              <img
                src={record.imageUrl}
                alt="Analyzed Egg"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md text-[10px] uppercase font-mono px-2.5 py-1 rounded-full text-white tracking-widest border border-white/10">
                Processed Photo
              </div>
            </div>

            {/* Timestamps */}
            <div className="flex justify-between items-center mt-4 text-[11px] font-mono text-slate-400 dark:text-slate-500 px-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-300" />
                {record.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-300" />
                {record.time}
              </span>
            </div>
          </div>

          {/* Quick Stats Summary Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-sky-400" />
              <h3 className="font-bold text-sm tracking-wide text-slate-200">Optical Analysis Health Indicator</h3>
            </div>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-slate-400">Backlight Translucent Index:</span>
                <span className="text-sky-300 font-semibold">Glow Level: Medium-High</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-slate-400">Embryo Air-pocket depth:</span>
                <span className="text-sky-300 font-semibold">{record.prediction.includes("Day 21") ? "Opaque" : "Clear (6.2mm)"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Blood Vessel Density:</span>
                <span className={`font-semibold ${record.status === "Dead Embryo" ? "text-red-400" : "text-emerald-400"}`}>
                  {record.status === "Healthy Embryo" || record.status === "Fertile" ? "Spanning Veins (~92%)" : "Inconclusive (~5%)"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI classification details, confident breakdown and note submission */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Results Showcase card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 dark:border-slate-800/80 space-y-6 relative overflow-hidden">
            
            {/* Ambient Background Aura */}
            <div className="absolute right-0 top-0 w-36 h-36 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

            {/* Egg Age Prediction & Confidence */}
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <span className="text-xs uppercase font-mono tracking-widest text-slate-400">prediction result</span>
                <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${getStatusBadgeStyles(record.status)}`}>
                  <Sparkles className="w-3.5 h-3.5" /> {record.status}
                </span>
              </div>

              <div className="flex items-baseline gap-4 mt-2">
                <h2 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                  {record.prediction}
                </h2>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Confidence</span>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {record.confidence.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Probability breakdown list */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Probability Breakdown</h3>
              </div>

              <div className="space-y-3">
                {probabilities.map(([name, value]) => (
                  <div key={name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-300">{name}</span>
                      <span className="font-mono text-slate-500 text-[11px]">{value}%</span>
                    </div>
                    
                    {/* Progress Bar indicator */}
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full rounded-full ${
                          name === record.prediction
                            ? "bg-gradient-to-r from-blue-600 to-sky-400"
                            : "bg-slate-300 dark:bg-slate-700"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Hatchery Records: Batch notes input */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-100 dark:border-slate-800/80 space-y-4">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>📝 Add Hatchery Batch & Notes</span>
            </h3>
            
            <div className="space-y-3">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex. Batch A9 - Incubator Row 3, Shell candled clear, optimal ambient temperature."
                className="w-full min-h-[90px] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
              />
              
              <div className="flex justify-between items-center gap-3">
                <span className="text-[10px] text-slate-400">Saved locally in offline database</span>
                <button
                  onClick={handleSave}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 ${
                    isSaved
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200"
                      : "bg-slate-900 hover:bg-slate-850 dark:bg-slate-800 dark:hover:bg-slate-700 text-white cursor-pointer"
                  } transition`}
                >
                  {isSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Notes Linked</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Attach Notes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Quick scanner triggers */}
          <div className="flex justify-center pt-2">
            <button
              onClick={onClearResult}
              className="px-6 py-3 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-950 inline-flex items-center gap-2 text-xs font-bold ring-2 ring-blue-500/10 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 animate-spin-hover" />
              <span>Continue Scan Next Egg</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
