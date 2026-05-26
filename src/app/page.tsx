"use client";

import { useState, useEffect } from "react";
import RunwaySnapshot from "./components/RunwaySnapshot";
import DecisionJournal from "./components/DecisionJournal";
import PivotScorecard from "./components/PivotScorecard";

type Tab = "runway" | "journal" | "scorecard";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("runway");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "runway", label: "Runway Snapshot", icon: "📊" },
    { id: "journal", label: "Decision Journal", icon: "📓" },
    { id: "scorecard", label: "Pivot or Persist", icon: "🧭" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              <span className="text-indigo-400">Pivot</span>Log
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Your private founder command center</p>
          </div>
          <div className="text-xs text-gray-600 bg-gray-800 px-3 py-1.5 rounded-full">
            🔒 Private & local only
          </div>
        </div>
      </header>

      <nav className="border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600"
                }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === "runway" && <RunwaySnapshot />}
        {activeTab === "journal" && <DecisionJournal />}
        {activeTab === "scorecard" && <PivotScorecard />}
      </main>

      <footer className="border-t border-gray-800 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-xs text-gray-600">
          All data stored locally on your device. Nothing leaves your browser.
        </div>
      </footer>
    </div>
  );
}
