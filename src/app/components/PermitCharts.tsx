"use client";

import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

type ChartPoint = { label: string; value: number };

const statusColors: Record<string, string> = { Failed: "#dc514b", Passed: "#25a36f", Pending: "#e9a321", Canceled: "#805ad5", "New Request": "#2864dc" };

export function InspectionStatusChart({ points }: { points: ChartPoint[] }) {
  return <Doughnut data={{ labels: points.map((point) => point.label), datasets: [{ data: points.map((point) => point.value), backgroundColor: points.map((point) => statusColors[point.label] ?? "#98a2b3"), borderColor: "#ffffff", borderWidth: 4 }] }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 18 } } } }} />;
}

export function PermitTypeChart({ points }: { points: ChartPoint[] }) {
  return <Bar data={{ labels: points.map((point) => point.label), datasets: [{ label: "Permits", data: points.map((point) => point.value), backgroundColor: "#2864dc", borderRadius: 8, maxBarThickness: 38 }] }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } }} />;
}

export function InspectionScheduleChart({ points }: { points: ChartPoint[] }) {
  return <Line data={{ labels: points.map((point) => point.label), datasets: [{ label: "Scheduled inspections", data: points.map((point) => point.value), borderColor: "#25a36f", backgroundColor: "#25a36f22", fill: true, tension: 0.35, pointRadius: 4, pointBackgroundColor: "#ffffff", pointBorderWidth: 2 }] }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } }} />;
}
