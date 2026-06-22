/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TeachableModelConfig {
  modelUrl: string;
  metadataUrl: string;
}

export interface CameraConfig {
  resolution: "low" | "medium" | "high" | "4k";
  autoCapture: boolean;
  preferredCameraId: string;
}

export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  modelConfig: TeachableModelConfig;
  cameraConfig: CameraConfig;
  theme: ThemeMode;
  classes: string[];
}

export interface ScanRecord {
  id: string;
  imageUrl: string;
  prediction: string;
  confidence: number;
  status: "Healthy Embryo" | "Inconclusive" | "Non-Fertile" | "Fertile" | "Developing" | "Dead Embryo";
  date: string;
  time: string;
  probabilityBreakdown: { [className: string]: number };
  notes?: string;
  batchId?: string;
}

export interface DashboardStats {
  totalScans: number;
  todayScans: number;
  weeklyScans: number;
  monthlyScans: number;
  accuracyRate: number; // e.g. percent of accepted/high confidence/healthy scans
}
