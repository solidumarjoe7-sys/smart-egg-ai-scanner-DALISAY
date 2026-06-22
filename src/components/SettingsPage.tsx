/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Sliders,
  Sparkles,
  Camera,
  Sun,
  Moon,
  Database,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Info
} from "lucide-react";
import { AppSettings, ThemeMode } from "../types";
import { DEFAULT_CLASSES, DEFAULT_SETTINGS } from "../utils/db";

interface SettingsPageProps {
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onResetSettings: () => void;
  onClearHistory: () => void;
  onLoadDemoData: () => void;
  hasRecords: boolean;
}

export default function SettingsPage({
  settings,
  onSaveSettings,
  onResetSettings,
  onClearHistory,
  onLoadDemoData,
  hasRecords
}: SettingsPageProps) {
  // Local state replicas
  const [modelUrl, setModelUrl] = useState<string>(settings.modelConfig.modelUrl);
  const [metadataUrl, setMetadataUrl] = useState<string>(settings.modelConfig.metadataUrl);
  const [resolution, setResolution] = useState<AppSettings["cameraConfig"]["resolution"]>(settings.cameraConfig.resolution);
  const [autoCapture, setAutoCapture] = useState<boolean>(settings.cameraConfig.autoCapture);
  const [preferredCameraId, setPreferredCameraId] = useState<string>(settings.cameraConfig.preferredCameraId);
  const [theme, setTheme] = useState<ThemeMode>(settings.theme);
  const [classes, setClasses] = useState<string[]>(settings.classes);
  const [newClassInput, setNewClassInput] = useState<string>("");

  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Poll video devices
  useEffect(() => {
    async function fetchCameras() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoCams = devices.filter((d) => d.kind === "videoinput");
        setCameraDevices(videoCams);
      } catch (e) {
        console.warn("Unable to fetch camera lists", e);
      }
    }
    fetchCameras();
  }, []);

  const handleAddClass = () => {
    if (!newClassInput.trim()) return;
    if (classes.includes(newClassInput.trim())) return;
    setClasses([...classes, newClassInput.trim()]);
    setNewClassInput("");
  };

  const handleRemoveClass = (index: number) => {
    setClasses(classes.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const updated: AppSettings = {
      modelConfig: {
        modelUrl: modelUrl.trim(),
        metadataUrl: metadataUrl.trim()
      },
      cameraConfig: {
        resolution,
        autoCapture,
        preferredCameraId
      },
      theme,
      classes
    };
    onSaveSettings(updated);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleReset = () => {
    if (confirm("Reset all settings to default poultry parameters? This will restore standard Teachable Machine demo anchors.")) {
      onResetSettings();
      // Sync local replicas
      setModelUrl(DEFAULT_SETTINGS.modelConfig.modelUrl);
      setMetadataUrl(DEFAULT_SETTINGS.modelConfig.metadataUrl);
      setResolution(DEFAULT_SETTINGS.cameraConfig.resolution);
      setAutoCapture(DEFAULT_SETTINGS.cameraConfig.autoCapture);
      setPreferredCameraId(DEFAULT_SETTINGS.cameraConfig.preferredCameraId);
      setTheme(DEFAULT_SETTINGS.theme);
      setClasses(DEFAULT_SETTINGS.classes);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 text-slate-800 dark:text-slate-100">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-blue-600" />
            <span>Administrator Settings</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Configure dynamic AI model parameters, class outputs, camera resolution targets, and light/dark themes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-700 font-mono transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 inline-block mr-1" /> Reset Defaults
          </button>
          
          <button
            onClick={handleSave}
            id="btn-save-settings"
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/10 cursor-pointer transition flex items-center gap-1.5"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" />
                <span>Settings Saved</span>
              </>
            ) : (
              <span>Save Configuration</span>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LEFTHAND COLUMN: AI MODEL & INTERACTION CONTROLS */}
        <div className="space-y-6">
          
          {/* Box 1: Teachable Machine API Endpoint URLs */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-850 space-y-4">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-500" />
              <span>Teachable Machine AI Model</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-mono font-bold mb-1 uppercase text-[10px]">Model URL</label>
                <input
                  type="text"
                  placeholder="https://teachablemachine.withgoogle.com/models/egg-incubation-demo-example/"
                  value={modelUrl}
                  onChange={(e) => setModelUrl(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-slate-700 dark:text-slate-300"
                />
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  Input custom exported Teachable Machine <b>Tensorflow.js image model link</b>. Leave blank to run offline computer vision heuristics.
                </p>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-mono font-bold mb-1 uppercase text-[10px]">Metadata URL</label>
                <input
                  type="text"
                  placeholder="https://teachablemachine.withgoogle.com/models/.../metadata.json"
                  value={metadataUrl}
                  onChange={(e) => setMetadataUrl(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Box 2: Camera resolution controls */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-850 space-y-4">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-blue-500" />
              <span>Camera Setup</span>
            </h3>

            <div className="space-y-4 text-xs">
              {/* Preferred active lens */}
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-mono font-bold mb-1 uppercase text-[10px]">Select Camera Lens</label>
                <select
                  value={preferredCameraId}
                  onChange={(e) => setPreferredCameraId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 dark:text-slate-350 cursor-pointer"
                >
                  <option value="">Default Front / Rear Sensor auto-facing</option>
                  {cameraDevices.map((cam, idx) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label || `Camera Device ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Native Resolution configurations */}
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-mono font-bold mb-2 uppercase text-[10px]">Viewport Resolution</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["low", "medium", "high", "4k"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setResolution(r)}
                      className={`py-2 rounded-xl border font-bold uppercase text-[9px] cursor-pointer transition ${
                        resolution === r
                          ? "bg-slate-900 text-white border-slate-900 dark:bg-slate-800 dark:border-slate-700"
                          : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 dark:bg-slate-950/40 dark:border-slate-800 dark:hover:bg-slate-950"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Switch auto capture */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 rounded-2xl">
                <div>
                  <h4 className="font-extrabold text-slate-700 dark:text-slate-350">Continuous Video Autocapture</h4>
                  <p className="text-[10px] text-slate-400">Trigger AI classification logs without clicking shutter button</p>
                </div>
                <button
                  onClick={() => setAutoCapture(!autoCapture)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoCapture ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-850"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      autoCapture ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHTHAND COLUMN: CONFIGURABLE EGG CLASSES & THEMES */}
        <div className="space-y-6">
          
          {/* Box 3: configurable egg classes */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-850 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-500" />
                <span>Configurable AI Classes</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md dark:bg-blue-950/50 dark:text-blue-300">
                {classes.length} Labels
              </span>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
              Add or remove class labels configured inside your classifier metadata file. New captures will snap predictions matching these keys.
            </p>

            <div className="space-y-3">
              {/* Insert Class Input */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ex. Day 12 (Blood-veins visibility)..."
                  value={newClassInput}
                  onChange={(e) => setNewClassInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddClass();
                  }}
                  className="flex-1 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleAddClass}
                  className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>

              {/* Class pills representation list */}
              <div className="flex flex-wrap gap-2 max-h-[160px] overflow-y-auto pr-2 border border-slate-100 dark:border-slate-855 p-2 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
                {classes.length === 0 ? (
                  <span className="text-[10px] text-slate-405 italic p-1">No custom tags. Standard labels will be active.</span>
                ) : (
                  classes.map((cls, idx) => (
                    <div
                      key={`${cls}-${idx}`}
                      className="inline-flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full pl-2.5 pr-1.5 py-1 text-[11px] font-medium"
                    >
                      <span className="text-slate-700 dark:text-slate-300">{cls}</span>
                      <button
                        onClick={() => handleRemoveClass(idx)}
                        className="p-0.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition cursor-pointer"
                        title="Remove Class"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Box 4: Themes selection (Light, Dark, System Theme) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-850 space-y-4">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-blue-500" />
              <span>Theme Configuration</span>
            </h3>

            <div className="grid grid-cols-3 gap-2.5 text-xs font-semibold">
              {/* Light Mode */}
              <button
                onClick={() => setTheme("light")}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition cursor-pointer ${
                  theme === "light"
                    ? "bg-blue-50 text-blue-600 border-blue-400 dark:bg-blue-950/20"
                    : "bg-slate-50 border-slate-150 dark:bg-slate-950/40 dark:border-slate-800 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <Sun className="w-4 h-4 text-orange-500" />
                <span>Light</span>
              </button>

              {/* Dark Mode */}
              <button
                onClick={() => setTheme("dark")}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition cursor-pointer ${
                  theme === "dark"
                    ? "bg-blue-50 text-blue-600 border-blue-400 dark:bg-blue-950/20"
                    : "bg-slate-50 border-slate-150 dark:bg-slate-950/40 dark:border-slate-800 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <Moon className="w-4 h-4 text-indigo-400" />
                <span>Dark</span>
              </button>

              {/* System Mode */}
              <button
                onClick={() => setTheme("system")}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition cursor-pointer ${
                  theme === "system"
                    ? "bg-blue-50 text-blue-600 border-blue-400 dark:bg-blue-950/20"
                    : "bg-slate-50 border-slate-150 dark:bg-slate-950/40 dark:border-slate-800 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <div className="w-4 h-4 flex gap-0.5">
                  <Sun className="w-2 h-4 text-orange-500" />
                  <Moon className="w-2 h-4 text-slate-400" />
                </div>
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Box 5: Database Controls */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-850 space-y-4">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-500" />
              <span>Hatchery Scan Database</span>
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Manage local scans storage cache. You can reset to a clean state (0 records) or populate sample logs to check analytical metrics.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to permanently delete all scan records? This will reset all stats to 0.")) {
                    onClearHistory();
                  }
                }}
                disabled={!hasRecords}
                className={`py-3.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition text-xs font-bold font-sans cursor-pointer ${
                  hasRecords
                    ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100 dark:bg-red-950/20 dark:border-red-900/60 dark:text-red-300"
                    : "bg-slate-55 border-slate-150 text-slate-350 dark:bg-slate-950/20 dark:border-slate-850 dark:text-slate-600 cursor-not-allowed opacity-50"
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Wipe Database</span>
              </button>
              <button
                onClick={onLoadDemoData}
                type="button"
                className="py-3.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 border border-blue-200 bg-blue-50/50 text-blue-600 hover:bg-blue-100/60 dark:bg-blue-950/10 dark:border-blue-900/40 dark:text-blue-300 transition text-xs font-bold font-sans cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-yellow-500" />
                <span>Load Demo Data</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/45 p-4 rounded-2xl text-[11px] leading-relaxed text-slate-405 border border-slate-150 dark:border-slate-850 flex gap-2">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <p>
              Your adjustments are securely persisted inside the client-side database wrapper. Incubator parameters will default to these parameters upon each browser load.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
