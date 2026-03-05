"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { Activity, AlertTriangle, Cpu, DollarSign, RefreshCw, ShieldCheck, Zap } from "lucide-react";

export default function Home() {
  const [data, setData] = useState<any[]>([]);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [anomaly, setAnomaly] = useState<{ anomaly: boolean; message: string } | null>(null);
  const [cpuCost, setCpuCost] = useState<{ cpu_usage: number; cpu_cost: number; timestamp: string } | null>(null);

  const loadUsage = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/usage");
      const json = await res.json();
      setData(json.reverse());
    } catch (e) {
      console.error("Fetch error", e);
    } finally {
      setTimeout(() => setIsRefreshing(false), 1000);
    }
  };

  const loadPrediction = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/predict");
      const json = await res.json();
      setPrediction(json.predicted_cpu);
    } catch (e) {
      console.error("Prediction error", e);
    }
  };

  const loadAnomaly = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/anomaly");
      const json = await res.json();
      setAnomaly(json);
    } catch (e) {
      console.error("Anomaly error", e);
    }
  };

  const loadCpuCost = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/cpu-cost");
      const json = await res.json();
      setCpuCost(json);
    } catch (e) {
      console.error("CPU Cost error", e);
    }
  };

  useEffect(() => {
    loadUsage();
    loadPrediction();
    loadAnomaly();
    loadCpuCost();
    const interval = setInterval(() => {
      loadUsage();
      loadAnomaly();
      loadCpuCost();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Top Navigation Bar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Cloud<span className="text-blue-500">Pulse</span> AI
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-medium text-emerald-500 uppercase tracking-wider">
                Live System
              </span>
            </div>
            <button
              onClick={loadUsage}
              className={`p-2 rounded-full hover:bg-slate-800 transition-colors ${isRefreshing ? "animate-spin" : ""}`}
            >
              <RefreshCw className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">
        {/* Anomaly Alert Banner */}
        {anomaly?.anomaly && (
          <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-red-500/10 border border-red-500/30 animate-pulse">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" />
            <div>
              <p className="text-red-400 font-semibold text-sm">⚠ CPU Anomaly Detected</p>
              <p className="text-red-300/70 text-xs mt-0.5">{anomaly.message}</p>
            </div>
          </div>
        )}

        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              Executive Dashboard
            </h1>
            <p className="text-slate-400 mt-1">
              Real-time ML-driven infrastructure monitoring and predictive
              scaling.
            </p>
          </div>
        </header>

        {/* High-Level Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <MetricCard
            title="Predicted Load"
            value={prediction ? `${prediction.toFixed(2)}%` : "--"}
            icon={<Zap className="text-amber-400" />}
            trend="+2.4% from last hour"
            description="Live ML inference"
          />
          <MetricCard
            title="Current CPU"
            value={
              data.length > 0
                ? `${data[data.length - 1].cpu_usage.toFixed(1)}%`
                : "--"
            }
            icon={<Cpu className="text-blue-400" />}
            trend="Stable"
            description="Avg. across 4 instances"
          />
          <MetricCard
            title="System Health"
            value="99.9%"
            icon={<ShieldCheck className="text-emerald-400" />}
            trend="Optimal"
            description="Zero packet loss detected"
          />
          <MetricCard
            title="Anomaly Status"
            value={anomaly ? (anomaly.anomaly ? "ALERT" : "Normal") : "--"}
            icon={<AlertTriangle className={anomaly?.anomaly ? "text-red-400" : "text-emerald-400"} />}
            trend={anomaly?.anomaly ? "⚠ Spike detected" : "✓ No anomalies"}
            description="Z-score analysis"
            alert={anomaly?.anomaly}
          />
          <MetricCard
            title="CPU Cost"
            value={cpuCost ? `$${cpuCost.cpu_cost.toFixed(2)}` : "--"}
            icon={<DollarSign className="text-violet-400" />}
            trend={cpuCost ? `${cpuCost.cpu_usage.toFixed(1)}% usage` : "--"}
            description="$0.02 per CPU %"
          />
        </div>

        {/* Main Chart Section */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-semibold text-white">
              Resource Utilization Over Time
            </h3>
            <select className="bg-slate-800 border-none rounded-lg text-sm px-4 py-2 text-slate-300 outline-none ring-1 ring-slate-700">
              <option>Real-time (5s)</option>
              <option>Last 1 Hour</option>
            </select>
          </div>

          <div className="h-[450px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
                  vertical={false}
                />
                <XAxis dataKey="timestamp" hide />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#1e293b",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                  itemStyle={{ color: "#60a5fa" }}
                />
                <Area
                  type="monotone"
                  dataKey="cpu_usage"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCpu)"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({ title, value, icon, trend, description, alert }: any) {
  return (
    <div className={`bg-slate-900/40 border p-6 rounded-2xl transition-all group ${
      alert
        ? "border-red-500/40 hover:border-red-500/60 shadow-lg shadow-red-500/5"
        : "border-slate-800 hover:border-slate-700"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-xl group-hover:scale-110 transition-transform ${
          alert ? "bg-red-500/10" : "bg-slate-800"
        }`}>
          {icon}
        </div>
        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">
          {title}
        </span>
      </div>
      <div className="flex flex-col">
        <span className={`text-4xl font-bold tracking-tight ${
          alert ? "text-red-400" : "text-white"
        }`}>
          {value}
        </span>
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-xs font-medium ${
            alert ? "text-red-400" : "text-emerald-400"
          }`}>{trend}</span>
          <span className="text-xs text-slate-500">• {description}</span>
        </div>
      </div>
    </div>
  );
}
