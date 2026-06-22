/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { jsPDF } from "jspdf";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Trash2,
  FileSpreadsheet,
  FileDown,
  Check,
  CheckSquare,
  Square,
  Calendar,
  Sparkles,
  Info,
  ChevronDown
} from "lucide-react";
import { ScanRecord } from "../types";

interface ScanHistoryProps {
  history: ScanRecord[];
  onDeleteRecord: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
}

export default function ScanHistory({ history, onDeleteRecord, onBulkDelete }: ScanHistoryProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterAge, setFilterAge] = useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [exportingType, setExportingType] = useState<"pdf" | "excel" | null>(null);

  // Filter and search computation
  const filteredHistory = useMemo(() => {
    return history.filter((rec) => {
      // search match: Prediction status or Date
      const matchesSearch =
        rec.prediction.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.notes && rec.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      // filter age selector
      if (filterAge === "All") return matchesSearch;
      
      // Let's match requested anchors (Day 1, Day 7, Day 14, Day 21)
      if (filterAge === "Day 1") return matchesSearch && rec.prediction === "Day 1";
      if (filterAge === "Day 7") return matchesSearch && rec.prediction === "Day 7";
      if (filterAge === "Day 14") return matchesSearch && rec.prediction === "Day 14";
      if (filterAge === "Day 21") return matchesSearch && rec.prediction === "Day 21";

      return matchesSearch;
    });
  }, [history, searchTerm, filterAge]);

  // Bulk selectors
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredHistory.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredHistory.map((r) => r.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkDeleteAction = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to permanently delete these ${selectedIds.length} egg records?`)) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  // EXCEL / CSV compatibility spreadsheet generator (UTF-8 BOM support)
  const handleExportExcel = () => {
    setExportingType("excel");
    try {
      const headers = ["ID", "Date", "Time", "Incubation Age Prediction", "Confidence %", "Embryo Health Status", "Hatchery Batch Notes"];
      const rows = filteredHistory.map((rec) => [
        rec.id,
        rec.date,
        rec.time,
        rec.prediction,
        `${rec.confidence}%`,
        rec.status,
        rec.notes ? rec.notes.replace(/,/g, ";") : ""
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.map((val) => `"${val}"`).join(","))
      ].join("\n");

      // Excel BOM trigger
      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `smart_egg_scanner_report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Spreadsheet export failed", e);
    }
    setTimeout(() => setExportingType(null), 800);
  };

  // PDF Report Generation via jsPDF
  const handleExportPDF = () => {
    setExportingType("pdf");
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Palette Configuration (Adobe Scan styled blues & grays)
      doc.setFillColor(37, 99, 235); // Blue
      doc.rect(0, 0, pageWidth, 28, "F");

      // Title & Logo
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("SMART EGG AI SCANNER - INCUBATION REPORT", 14, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, pageWidth - 70, 18);

      // Metas Cards Section
      doc.setFillColor(248, 250, 252); // Soft light background
      doc.rect(14, 38, pageWidth - 28, 25, "F");
      
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("LOGGED STATISTICS SUMMARY", 18, 45);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(`Total Scanned Eggs Filtered: ${filteredHistory.length}`, 18, 52);
      
      const highConfidenceCount = filteredHistory.filter((h) => h.confidence >= 85).length;
      doc.text(`Optimal Status Ratio (>85%): ${filteredHistory.length > 0 ? Math.round((highConfidenceCount / filteredHistory.length) * 100) : 100}%`, 110, 52);

      // Render Headers Table
      doc.setFillColor(30, 41, 59); // Slate-800
      doc.rect(14, 70, pageWidth - 28, 8, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text("Date", 16, 75);
      doc.text("Time", 35, 75);
      doc.text("Age Prediction", 58, 75);
      doc.text("Confidence", 90, 75);
      doc.text("Embryo Status", 115, 75);
      doc.text("Hatchery Notes / Incubator Row", 145, 75);

      // Render Table Data rows
      let yOffset = 84;
      doc.setTextColor(51, 65, 85);
      doc.setFont("helvetica", "normal");

      filteredHistory.forEach((rec, idx) => {
        // handle table page breaks
        if (yOffset > 270) {
          doc.addPage();
          // repeat headers on next page
          doc.setFillColor(30, 41, 59);
          doc.rect(14, 15, pageWidth - 28, 8, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFont("helvetica", "bold");
          doc.text("Date", 16, 20);
          doc.text("Time", 35, 20);
          doc.text("Age Prediction", 58, 20);
          doc.text("Confidence", 90, 20);
          doc.text("Embryo Status", 115, 20);
          doc.text("Hatchery Notes / Incubator Row", 145, 20);
          
          yOffset = 28;
          doc.setTextColor(51, 65, 85);
          doc.setFont("helvetica", "normal");
        }

        // Draw light zebra striping
        if (idx % 2 === 0) {
          doc.setFillColor(241, 245, 249);
          doc.rect(14, yOffset - 4, pageWidth - 28, 7, "F");
        }

        // Crop notes to avoid table overflowing in PDF layout
        const parsedNotes = rec.notes ? (rec.notes.length > 30 ? `${rec.notes.slice(0, 28)}..` : rec.notes) : "-";

        doc.text(rec.date, 16, yOffset);
        doc.text(rec.time, 35, yOffset);
        doc.text(rec.prediction, 58, yOffset);
        doc.text(`${rec.confidence}%`, 90, yOffset);
        doc.text(rec.status, 115, yOffset);
        doc.text(parsedNotes, 145, yOffset);

        yOffset += 7;
      });

      // Signature / Footer disclaimer
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text("Smart Egg AI Scanner Application • Poultry Incubation Candling Logs • Strictly Confidential", 14, 285);

      doc.save(`smart_egg_incubation_report_${new Date().toISOString().split("T")[0]}.pdf`);
    } catch (e) {
      console.error("PDF generation failed", e);
    }
    setTimeout(() => setExportingType(null), 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 text-slate-800 dark:text-slate-100">
      
      {/* HEADER BAR AND DOWNLOAD CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Incubation Log Database</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Auto-saved records displaying classified images, ages, confidence rates, and hatchery remarks.
          </p>
        </div>

        {/* Exports Buttons */}
        <div className="flex gap-2 w-full sm:w-auto">
          
          <button
            onClick={handleExportExcel}
            id="btn-export-excel"
            disabled={filteredHistory.length === 0 || exportingType !== null}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60 disabled:opacity-40 cursor-pointer transition duration-150"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>{exportingType === "excel" ? "Generating CSV..." : "Excel Report"}</span>
          </button>

          <button
            onClick={handleExportPDF}
            id="btn-export-pdf"
            disabled={filteredHistory.length === 0 || exportingType !== null}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 border border-red-100 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60 disabled:opacity-40 cursor-pointer transition duration-150"
          >
            <FileDown className="w-4 h-4 text-red-500" />
            <span>{exportingType === "pdf" ? "Compiling PDF..." : "PDF Report"}</span>
          </button>

        </div>
      </div>

      {/* FILTER SEARCH PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-850">
        
        {/* Search input */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by prediction, date (ex. 2026-06), or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950/50 block pl-10 pr-4 py-2.5 rounded-xl text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        {/* Anchor quick ages categories selector */}
        <div className="md:col-span-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="flex-1 relative">
            <select
              value={filterAge}
              onChange={(e) => setFilterAge(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/50 appearance-none border border-slate-200 dark:border-slate-800 text-xs px-3.5 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
            >
              <option value="All">All Incubation Days</option>
              <option value="Day 1">Day 1 (Early Stage)</option>
              <option value="Day 7">Day 7 (Developing Embryo)</option>
              <option value="Day 14">Day 14 (Feather Formation)</option>
              <option value="Day 21">Day 21 (Hatching Phase)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* BULK ACTION PANEL */}
        <div className="md:col-span-2 flex justify-end">
          <button
            onClick={handleBulkDeleteAction}
            disabled={selectedIds.length === 0}
            className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white disabled:opacity-40 disabled:hover:bg-red-600 cursor-pointer transition duration-150"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        </div>

      </div>

      {/* HISTORY CARDS LIST TABLE */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 flex flex-col justify-center items-center space-y-3">
          <Info className="w-12 h-12 text-blue-500/30" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">No Matching Egg Records</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            There are no logs matching your queries. Clear searching or navigate back to start capturing fresh egg scanning candidates.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          
          <table className="min-w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-100 dark:border-slate-850">
              <tr>
                <th className="py-4 px-5 w-12 text-center">
                  <button
                    onClick={toggleSelectAll}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                    title="Select All"
                  >
                    {selectedIds.length === filteredHistory.length ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </th>
                <th className="py-4 px-4 w-16">Preview</th>
                <th className="py-4 px-4">Prediction / Confidence</th>
                <th className="py-4 px-4">Incubation Status</th>
                <th className="py-4 px-4">Candled Date & Time</th>
                <th className="py-4 px-4">Hatchery Remarks / Notes</th>
                <th className="py-4 px-4 text-center w-16">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
              <AnimatePresence>
                {filteredHistory.map((rec) => {
                  const isSelected = selectedIds.includes(rec.id);
                  return (
                    <motion.tr
                      key={rec.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? "bg-blue-50/20 dark:bg-blue-950/15" : ""
                      }`}
                    >
                      {/* Checkbox trigger */}
                      <td className="py-4 px-5 text-center">
                        <button
                          onClick={() => toggleSelectOne(rec.id)}
                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </td>

                      {/* Small compressed layout preview photo */}
                      <td className="py-4 px-4">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                          <img
                            src={rec.imageUrl}
                            alt="thumb"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>

                      {/* Prediction and AI metrics */}
                      <td className="py-4 px-4 space-y-0.5">
                        <div className="font-bold text-slate-900 dark:text-white text-sm">
                          {rec.prediction}
                        </div>
                        <div className="text-[10px] text-blue-500 font-mono">
                          Confidence: {rec.confidence.toFixed(1)}%
                        </div>
                      </td>

                      {/* Status indicator pills */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            rec.status === "Healthy Embryo" || rec.status === "Fertile"
                              ? "bg-emerald-55 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                              : rec.status === "Non-Fertile"
                              ? "bg-yellow-55 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400"
                              : "bg-red-55 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                          }`}
                        >
                          • {rec.status}
                        </span>
                      </td>

                      {/* Date details */}
                      <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-[11px] font-mono whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-350" />
                          <span>{rec.date} {rec.time}</span>
                        </div>
                      </td>

                      {/* Batch custom notes description */}
                      <td className="py-4 px-4 text-slate-550 dark:text-slate-400 max-w-xs break-all">
                        {rec.notes ? (
                          <p className="text-xs line-clamp-2 leading-relaxed">{rec.notes}</p>
                        ) : (
                          <span className="text-slate-350 italic text-[11px]">No notes appended</span>
                        )}
                      </td>

                      {/* Deletes actions single item */}
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => {
                            if (confirm("Are you sure you want to delete this specific egg scan logger?")) {
                              onDeleteRecord(rec.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>

        </div>
      )}

    </div>
  );
}
