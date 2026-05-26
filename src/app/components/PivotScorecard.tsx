"use client";

import { useState, useEffect } from "react";

interface ScorecardItem {
  id: string;
  category: string;
  question: string;
  weight: number;
  value: number | null;
}

const STORAGE_KEY = "pivotlog_scorecard";

const DEFAULT_ITEMS: Omit<ScorecardItem, "value">[] = [
  {
    id: "market_fit",
    category: "Market & Product",
    question: "Do you have clear evidence of product-market fit (paying customers, strong retention, unprompted referrals)?",
    weight: 3,
  },
  {
    id: "market_size",
    category: "Market & Product",
    question: "Is the market opportunity still large enough to build a meaningful business?",
    weight: 2,
  },
  {
    id: "differentiation",
    category: "Market & Product",
    question: "Does your product have a genuine differentiation that customers value?",
    weight: 2,
  },
  {
    id: "financial_health",
    category: "Financial Health",
    question: "Do you have enough personal financial runway to continue without major stress for 6+ months?",
    weight: 3,
  },
  {
    id: "revenue_trajectory",
    category: "Financial Health",
    question: "Is revenue trending upward or showing meaningful signals it will?",
    weight: 2,
  },
  {
    id: "personal_obligations",
    category: "Financial Health",
    question: "Are your personal financial obligations (mortgage, family, debt) manageable in your current situation?",
    weight: 2,
  },
  {
    id: "motivation",
    category: "Personal & Mental",
    question: "Do you still feel genuine motivation — not just sunk-cost pressure — to work on this problem?",
    weight: 3,
  },
  {
    id: "energy",
    category: "Personal & Mental",
    question: "Is your mental and physical energy sustainable at the current pace?",
    weight: 2,
  },
  {
    id: "support_system",
    category: "Personal & Mental",
    question: "Do you have adequate support (partner, family, friends, mentors) who understand what you're going through?",
    weight: 1,
  },
  {
    id: "learning",
    category: "Strategic Clarity",
    question: "Are you still learning things that improve your chances of success?",
    weight: 2,
  },
  {
    id: "path_forward",
    category: "Strategic Clarity",
    question: "Do you have a clear hypothesis about what needs to change to make this work?",
    weight: 3,
  },
  {
    id: "pivot_option",
    category: "Strategic Clarity",
    question: "Have you identified a realistic pivot option that addresses current weaknesses?",
    weight: 2,
  },
];

const SCORE_OPTIONS = [
  { value: 0, label: "No", color: "bg-red-600 border-red-500" },
  { value: 1, label: "Somewhat", color: "bg-yellow-600 border-yellow-500" },
  { value: 2, label: "Yes", color: "bg-emerald-600 border-emerald-500" },
];

const CATEGORIES = ["Market & Product", "Financial Health", "Personal & Mental", "Strategic Clarity"];

const CATEGORY_ICONS: Record<string, string> = {
  "Market & Product": "🎯",
  "Financial Health": "💰",
  "Personal & Mental": "🧠",
  "Strategic Clarity": "🗺️",
};

export default function PivotScorecard() {
  const [items, setItems] = useState<ScorecardItem[]>(
    DEFAULT_ITEMS.map((item) => ({ ...item, value: null }))
  );
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.items) setItems(parsed.items);
        if (parsed.lastSaved) setLastSaved(parsed.lastSaved);
        if (parsed.showResult) setShowResult(parsed.showResult);
      } catch {}
    }
  }, []);

  const saveState = (updatedItems: ScorecardItem[], show: boolean) => {
    const now = new Date().toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit"
    });
    setLastSaved(now);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      items: updatedItems,
      lastSaved: now,
      showResult: show,
    }));
  };

  const handleAnswer = (id: string, value: number) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, value: item.value === value ? null : value } : item
    );
    setItems(updated);
    saveState(updated, showResult);
  };

  const handleReset = () => {
    const reset = items.map((item) => ({ ...item, value: null }));
    setItems(reset);
    setShowResult(false);
    saveState(reset, false);
  };

  const answeredCount = items.filter((i) => i.value !== null).length;
  const totalCount = items.length;
  const allAnswered = answeredCount === totalCount;

  const totalWeightedScore = items.reduce((sum, item) => {
    if (item.value === null) return sum;
    return sum + item.value * item.weight;
  }, 0);

  const maxWeightedScore = items.reduce((sum, item) => sum + 2 * item.weight, 0);
  const scorePercent = maxWeightedScore > 0 ? (totalWeightedScore / maxWeightedScore) * 100 : 0;

  const getCategoryScore = (category: string) => {
    const catItems = items.filter((i) => i.category === category);
    const answered = catItems.filter((i) => i.value !== null);
    const total = answered.reduce((sum, i) => sum + (i.value || 0) * i.weight, 0);
    const max = catItems.reduce((sum, i) => sum + 2 * i.weight, 0);
    return { total, max, percent: max > 0 ? (total / max) * 100 : 0, answered: answered.length, all: catItems.length };
  };

  const getVerdict = () => {
    if (scorePercent >= 65) {
      return {
        label: "Persist",
        emoji: "💪",
        color: "text-emerald-400",
        bg: "bg-emerald-900/30 border-emerald-700/50",
        bar: "bg-emerald-500",
        description:
          "Your signals suggest you have real reasons to continue. The fundamentals are holding — stay focused, address the weaknesses, and keep executing.",
      };
    }
    if (scorePercent >= 40) {
      return {
        label: "Pivot",
        emoji: "🔄",
        color: "text-yellow-400",
        bg: "bg-yellow-900/30 border-yellow-700/50",
        bar: "bg-yellow-500",
        description:
          "Something needs to change. You have enough foundation to build on, but the current direction isn't working. Explore what a meaningful pivot looks like before resources run out.",
      };
    }
    return {
      label: "Wind Down",
      emoji: "🌅",
      color: "text-red-400",
      bg: "bg-red-900/30 border-red-700/50",
      bar: "bg-red-500",
      description:
        "The honest signals point toward closing this chapter. That's not failure — it's wisdom. Protecting your health, finances, and future optionality is a strategic decision.",
      };
  };

  const verdict = getVerdict();

  const handleShowResult = () => {
    setShowResult(true);
    saveState(items, true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white mb-1">Pivot or Persist Scorecard</h2>
          <p className="text-sm text-gray-400">Answer honestly. This is for you, not anyone else.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">{answeredCount}/{totalCount} answered</p>
          {lastSaved && <p className="text-xs text-gray-600 mt-0.5">Saved {lastSaved}</p>}
        </div>
      </div>

      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${(answeredCount / totalCount) * 100}%` }}
        />
      </div>

      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const catItems = items.filter((i) => i.category === category);
          const catScore = getCategoryScore(category);
          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base">{CATEGORY_ICONS[category]}</span>
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{category}</h3>
                {catScore.answered === catScore.all && (
                  <div className="ml-auto flex items-center gap-1.5">
                    <div className="h-1 w-16 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          catScore.percent >= 65 ? "bg-emerald-500" :
                          catScore.percent >= 40 ? "bg-yellow-500" : "bg-red-500"
                        }`}
                        style={{ width: `${catScore.percent}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400">{Math.round(catScore.percent)}%</span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {catItems.map((item) => (
                  <div key={item.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4">
                    <p className="text-sm text-gray-200 mb-3 leading-relaxed">{item.question}</p>
                    <div className="flex gap-2">
                      {SCORE_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleAnswer(item.id, option.value)}
                          className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-all ${
                            item.value === option.value
                              ? `${option.color} text-white`
                              : "bg-gray-700 border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        {allAnswered && !showResult && (
          <button
            onClick={handleShowResult}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
          >
            See My Score →
          </button>
        )}
        {!allAnswered && (
          <div className="flex-1 py-3 bg-gray-700/50 text-gray-500 text-sm text-center rounded-xl">
            Answer all {totalCount} questions to see your score
          </div>
        )}
        <button
          onClick={handleReset}
          className="px-4 py-3 text-xs text-gray-500 hover:text-gray-300 bg-gray-800 border border-gray-700 rounded-xl transition-colors"
        >
          Reset
        </button>
      </div>

      {showResult && allAnswered && (
        <div className={`rounded-xl p-6 border ${verdict.bg} space-y-4`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Your Honest Score</p>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{verdict.emoji}</span>
                <div>
                  <p className={`text-2xl font-bold ${verdict.color}`}>{verdict.label}</p>
                  <p className="text-sm text-gray-400">{Math.round(scorePercent)}% positive signal</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${verdict.bar}`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1.5">
              <span>Wind Down (0–40%)</span>
              <span>Pivot (40–65%)</span>
              <span>Persist (65%+)</span>
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4">
            <p className="text-sm text-gray-200 leading-relaxed">{verdict.description}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => {
              const s = getCategoryScore(cat);
              return (
                <div key={cat} className="bg-gray-900/50 rounded-lg p-3 text-center">
                  <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
                  <p className={`text-lg font-bold mt-1 ${
                    s.percent >= 65 ? "text-emerald-400" :
                    s.percent >= 40 ? "text-yellow-400" : "text-red-400"
                  }`}>{Math.round(s.percent)}%</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-tight">{cat}</p>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-gray-500 text-center">
            This score reflects your honest self-assessment today. Revisit it weekly.
          </p>
        </div>
      )}
    </div>
  );
}
