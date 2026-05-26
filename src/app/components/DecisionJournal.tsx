"use client";

import { useState, useEffect } from "react";

interface JournalEntry {
  id: string;
  date: string;
  title: string;
  decision: string;
  reasoning: string;
  emotionalState: string;
  outcome: string;
  createdAt: string;
}

const STORAGE_KEY = "pivotlog_journal";

const EMOTIONAL_STATES = [
  { value: "calm", label: "😌 Calm" },
  { value: "anxious", label: "😰 Anxious" },
  { value: "determined", label: "💪 Determined" },
  { value: "exhausted", label: "😩 Exhausted" },
  { value: "hopeful", label: "🌱 Hopeful" },
  { value: "frustrated", label: "😤 Frustrated" },
  { value: "uncertain", label: "🤔 Uncertain" },
  { value: "relieved", label: "😮‍💨 Relieved" },
];

const emptyForm = (): Omit<JournalEntry, "id" | "createdAt"> => ({
  date: new Date().toISOString().split("T")[0],
  title: "",
  decision: "",
  reasoning: "",
  emotionalState: "",
  outcome: "",
});

export default function DecisionJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editId, setEditId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const saveEntries = (updated: JournalEntry[]) => {
    setEntries(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleSubmit = () => {
    if (!form.title.trim() || !form.decision.trim()) return;

    if (editId) {
      const updated = entries.map((e) =>
        e.id === editId ? { ...e, ...form } : e
      );
      saveEntries(updated);
      setEditId(null);
    } else {
      const newEntry: JournalEntry = {
        ...form,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      saveEntries([newEntry, ...entries]);
    }

    setForm(emptyForm());
    setShowForm(false);
  };

  const handleEdit = (entry: JournalEntry) => {
    setForm({
      date: entry.date,
      title: entry.title,
      decision: entry.decision,
      reasoning: entry.reasoning,
      emotionalState: entry.emotionalState,
      outcome: entry.outcome,
    });
    setEditId(entry.id);
    setShowForm(true);
    setExpandedId(null);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      saveEntries(entries.filter((e) => e.id !== id));
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const handleCancel = () => {
    setForm(emptyForm());
    setEditId(null);
    setShowForm(false);
  };

  const filtered = entries.filter((e) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.decision.toLowerCase().includes(q) ||
      e.reasoning.toLowerCase().includes(q) ||
      e.outcome.toLowerCase().includes(q)
    );
  });

  const getEmotionLabel = (value: string) => {
    return EMOTIONAL_STATES.find((e) => e.value === value)?.label || value;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + "T12:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white mb-1">Decision Journal</h2>
          <p className="text-sm text-gray-400">Record decisions, reasoning, and outcomes. Learn from yourself.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm()); }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            + New Entry
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-white">{editId ? "Edit Entry" : "New Journal Entry"}</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Emotional State</label>
              <select
                value={form.emotionalState}
                onChange={(e) => setForm({ ...form, emotionalState: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select state...</option>
                {EMOTIONAL_STATES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Decision Title <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Decided to cut paid ads spend"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">The Decision <span className="text-red-400">*</span></label>
            <textarea
              value={form.decision}
              onChange={(e) => setForm({ ...form, decision: e.target.value })}
              placeholder="What exactly did you decide to do?"
              rows={3}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Reasoning</label>
            <textarea
              value={form.reasoning}
              onChange={(e) => setForm({ ...form, reasoning: e.target.value })}
              placeholder="Why did you make this decision? What data or instinct drove it?"
              rows={3}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Outcome <span className="text-gray-500">(fill in later)</span></label>
            <textarea
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              placeholder="What actually happened as a result? What did you learn?"
              rows={3}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!form.title.trim() || !form.decision.trim()}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {editId ? "Save Changes" : "Save Entry"}
            </button>
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
        </div>
      )}

      {filtered.length === 0 && entries.length === 0 && !showForm && (
        <div className="bg-gray-800/50 border border-gray-700 border-dashed rounded-xl p-10 text-center">
          <p className="text-3xl mb-3">📓</p>
          <p className="text-gray-400 text-sm">No entries yet.</p>
          <p className="text-gray-500 text-xs mt-1">Start logging decisions — your future self will thank you.</p>
        </div>
      )}

      {filtered.length === 0 && entries.length > 0 && (
        <div className="text-center py-8 text-gray-500 text-sm">
          No entries match your search.
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((entry) => (
          <div key={entry.id} className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
            <div
              className="flex items-start justify-between p-4 cursor-pointer hover:bg-gray-750"
              onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-500">{formatDate(entry.date)}</span>
                  {entry.emotionalState && (
                    <span className="text-xs bg-gray-700 px-2 py-0.5 rounded-full text-gray-300">
                      {getEmotionLabel(entry.emotionalState)}
                    </span>
                  )}
                  {entry.outcome && (
                    <span className="text-xs bg-emerald-900/40 text-emerald-400 px-2 py-0.5 rounded-full">
                      ✓ Outcome logged
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-white truncate">{entry.title}</p>
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{entry.decision}</p>
              </div>
              <span className="text-gray-500 ml-3 text-sm">{expandedId === entry.id ? "▲" : "▼"}</span>
            </div>

            {expandedId === entry.id && (
              <div className="border-t border-gray-700 p-4 space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">The Decision</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.decision}</p>
                </div>

                {entry.reasoning && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Reasoning</p>
                    <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.reasoning}</p>
                  </div>
                )}

                {entry.outcome ? (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Outcome</p>
                    <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.outcome}</p>
                  </div>
                ) : (
                  <div className="bg-gray-700/40 rounded-lg p-3">
                    <p className="text-xs text-gray-500">No outcome logged yet — edit this entry when results come in.</p>
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => handleEdit(entry)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className={`text-xs transition-colors ${
                      deleteConfirm === entry.id
                        ? "text-red-400 font-medium"
                        : "text-gray-500 hover:text-red-400"
                    }`}
                  >
                    {deleteConfirm === entry.id ? "⚠️ Click again to delete" : "🗑 Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
