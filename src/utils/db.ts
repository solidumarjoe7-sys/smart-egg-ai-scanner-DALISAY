/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppSettings, ScanRecord, DashboardStats } from "../types";

const SETTINGS_KEY = "smart_egg_settings";
const HISTORY_KEY = "smart_egg_history";

export const DEFAULT_CLASSES = [
  "Day 1",
  "Day 3",
  "Day 5",
  "Day 7",
  "Day 10",
  "Day 14",
  "Day 18",
  "Day 21",
  "Fertile Egg",
  "Non-Fertile Egg",
  "Dead Embryo"
];

export const DEFAULT_SETTINGS: AppSettings = {
  modelConfig: {
    modelUrl: "https://teachablemachine.withgoogle.com/models/JaR7R5uo-/",
    metadataUrl: "https://teachablemachine.withgoogle.com/models/JaR7R5uo-/metadata.json"
  },
  cameraConfig: {
    resolution: "medium",
    autoCapture: false,
    preferredCameraId: ""
  },
  theme: "system",
  classes: DEFAULT_CLASSES
};

export const getStoredSettings = (): AppSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      modelConfig: { ...DEFAULT_SETTINGS.modelConfig, ...parsed.modelConfig },
      cameraConfig: { ...DEFAULT_SETTINGS.cameraConfig, ...parsed.cameraConfig },
      classes: parsed.classes || DEFAULT_CLASSES
    };
  } catch (error) {
    console.error("Failed to load settings:", error);
    return DEFAULT_SETTINGS;
  }
};

export const saveStoredSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
};

export const getScanHistory = (): ScanRecord[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return []; // Start flat with exactly 0 logs as requested!
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to load scan history:", error);
    return [];
  }
};

export const saveScanHistory = (records: ScanRecord[]): void => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch (error) {
    console.error("Failed to save scan history:", error);
  }
};

export const getDashboardStats = (records: ScanRecord[]): DashboardStats => {
  const now = new Date();
  const todayStr = now.toLocaleDateString();

  const totalScans = records.length;
  
  // Scans from today
  const todayScans = records.filter(r => {
    try {
      const recDate = new Date(r.date).toLocaleDateString();
      return recDate === todayStr;
    } catch {
      return r.date.includes(todayStr) || r.date.includes("Today");
    }
  }).length;

  // Let's approximate weekly & monthly from date timestamps
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(now.getDate() - 7);
  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(now.getDate() - 30);

  let weeklyScans = 0;
  let monthlyScans = 0;

  records.forEach(r => {
    try {
      const recDate = new Date(r.date);
      if (recDate >= oneWeekAgo) weeklyScans++;
      if (recDate >= oneMonthAgo) monthlyScans++;
    } catch {
      // fallback
      weeklyScans = Math.min(records.length, Math.round(records.length * 0.4));
      monthlyScans = records.length;
    }
  });

  // Accuracy calculation: percent with high confidence (> 85%), or status we label healthy
  const highConfidenceCount = records.filter(r => r.confidence >= 85).length;
  const accuracyRate = totalScans > 0 ? Math.round((highConfidenceCount / totalScans) * 100) : 0;

  return {
    totalScans,
    todayScans,
    weeklyScans: Math.max(todayScans, weeklyScans),
    monthlyScans: Math.max(weeklyScans, monthlyScans),
    accuracyRate
  };
};

const generateInitialMockData = (): ScanRecord[] => {
  // Let's seed initial records representing realistic hatchery scans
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
    },
    {
      id: "scan-4",
      imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%231F2A38'/><ellipse cx='200' cy='200' rx='105' ry='135' fill='%23EA580C' opacity='0.9' filter='blur(12px)'/><line x1='150' y1='150' x2='250' y2='250' stroke='%23450a0a' stroke-width='4' opacity='0.7'/></svg>",
      prediction: "Day 21",
      confidence: 99.1,
      status: "Healthy Embryo",
      date: "2026-06-21",
      time: "09:40 AM",
      probabilityBreakdown: { "Day 21": 99.1, "Day 18": 0.9 }
    },
    {
      id: "scan-5",
      imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23221C2B'/><ellipse cx='200' cy='200' rx='105' ry='135' fill='%23EAB308' opacity='0.8' filter='blur(8px)'/></svg>",
      prediction: "Non-Fertile Egg",
      confidence: 95.4,
      status: "Non-Fertile",
      date: "2026-06-21",
      time: "04:12 PM",
      probabilityBreakdown: { "Non-Fertile Egg": 95.4, "Day 1": 4.6 }
    }
  ];
  saveScanHistory(records);
  return records;
};
