"use client";

import { useState, useEffect } from "react";

interface RunwayData {
  savings: string;
  monthlyBurn: string;
  monthlyRevenue: string;
}

const STORAGE_KEY = "pivotlog_runway";

export default function RunwaySnapshot() {
  const [data, setData] = useState<RunwayData>({
    savings: "",
    monthlyBurn: "",
    monthlyRevenue: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setData(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const handleChange = (field: keyof RunwayData, value: string) => {
    const updated = { ...data, [field]: value };
    setData(updated);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const savings = parseFloat(data.savings) || 0;
  const burn = parseFloat(data.monthlyBurn) || 0;
  const revenue = parseFloat(data.monthlyRevenue) || 0;
  const netBurn = burn - revenue;
  const months = netBurn > 0 ? savings / netBurn : netBurn <= 0 && savings >= 0 ? Infinity : 0;

  const getRunwayColor = () => {
    if (months === Infinity) return "text-emerald-400";
    if (months >= 12) return "text-emerald-400";
    if (months >= 6) return "text-yellow-400";
    if (months >= 3) return "text-orange-400";
    return "text-red-400";
  };

  const getRunwayBg = () => {
    if (months === Infinity) return "bg-emerald-900/30 border-emerald-700/50";
    if (months >= 12) return "bg-emerald-900/30 border-emerald-700/50";
    if (months >= 6) return "bg-yellow-900/30 border-yellow-700/50";
    if (months >= 3) return "bg-orange-900/30 border-orange-700/50";
    return "bg-red-900/30 border-red-700/50";
  };

  const getNudge = () => {
    if (!data.savings && !data.monthlyBurn) return null;
    if (months === Infinity) return { emoji: "🟢", text: "You're revenue-positive. Every month is progress — keep the momentum going." };
    if (months >= 12) return { emoji: "✅", text: "You have solid runway. Use this time intentionally — avoid false urgency." };
    if (months >= 6) return { emoji: "⚡", text: "Six months is enough to make a meaningful move. What's the highest-leverage action right now?" };
    if (months >= 3) return { emoji: "⚠️", text: "Three months requires decisive action. Start conversations you've been avoiding." };
    if (months > 0) return { emoji: "🚨", text: "Critical runway. Focus only on what generates cash or a clear path forward." };
    return { emoji: "💡", text: "Enter your numbers to see your runway." };
  };

  const nudge = getNudge();
  const hasData = data.savings || data.monthlyBurn || data.monthlyRevenue;
  const barPercent = months === Infinity ? 100 : Math.min((months / 24) * 100, 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Runway Snapshot</h2>
        <p className="text-sm text-gray-400">See exactly how much time you have. No surprises.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Total Savings / Cash
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              type="number"
              min="0"
              value={data.savings}
              onChange={(e) => handleChange("savings", e.target.value)}
              placeholder="0"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1.5">All accessible funds</p>
        </div>

        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Monthly Burn
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              type="number"
              min="0"
              value={data.monthlyBurn}
              onChange={(e) => handleChange("monthlyBurn", e.target.value)}
              placeholder="0"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1.5">Total monthly expenses</p>
        </div>

        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Monthly Revenue
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              type="number"
              min="0"
              value={data.monthlyRevenue}
              onChange={(e) => handleChange("monthlyRevenue", e.target.value)}
              placeholder="0"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-7 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1.5">Actual monthly income</p>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {saved ? "✓ Saved" : "Save Numbers"}
        </button>
      </div>

      {hasData && (
        <div className={`rounded-xl p-6 border ${getRunwayBg()}`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-gray-400 mb-1">Estimated Runway</p>
              <p className={`text-4xl font-bold ${getRunwayColor()}`}>
                {months === Infinity ? "∞" : months <= 0 ? "0" : months.toFixed(1)}
                <span className="text-xl font-normal ml-1">{months === Infinity ? " (profitable)" : " months"}</span>
              </p>
            </div>
            <div className="text-right text-sm text-gray-400">
              <p>Net burn: <span className="text-white">${netBurn <= 0 ? "+" + Math.abs(netBurn).toLocaleString() : netBurn.toLocaleString()}/mo</span></p>
            </div>
          </div>

          <div className="mb-4">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  months >= 12 || months === Infinity ? "bg-emerald-500" :
                  months >= 6 ? "bg-yellow-500" :
                  months >= 3 ? "bg-orange-500" : "bg-red-500"
                }`}
                style={{ width: `${barPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0</span>
              <span>6 mo</span>
              <span>12 mo</span>
              <span>24 mo</span>
            </div>
          </div>

          {nudge && (
            <div className="bg-gray-900/50 rounded-lg p-3">
              <p className="text-sm text-gray-300">
                <span className="mr-2">{nudge.emoji}</span>
                {nudge.text}
              </p>
            </div>
          )}
        </div>
      )}

      {!hasData && (
        <div className="bg-gray-800/50 border border-gray-700 border-dashed rounded-xl p-8 text-center">
          <p className="text-3xl mb-3">📊</p>
          <p className="text-gray-400 text-sm">Enter your numbers above to see your runway.</p>
          <p className="text-gray-500 text-xs mt-1">Data stays on your device.</p>
        </div>
      )}
    </div>
  );
}
