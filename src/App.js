import React, { useEffect, useMemo, useState } from "react";
import { isAfter, isBefore, isToday } from "date-fns";
import Dashboard from "./components/Dashboard";
import Filters from "./components/Filters";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import { safeParseJSON, uuid } from "./utils";

const STORAGE_KEY = "smart-task-tracker:v1:tasks";

function normalizeTask(raw) {
  const deadline = raw?.deadline ? new Date(raw.deadline).toISOString() : null;
  return {
    id: raw?.id ?? uuid(),
    title: String(raw?.title ?? "").trim(),
    description: String(raw?.description ?? "").trim(),
    priority: raw?.priority ?? "Medium",
    status: raw?.status ?? "Pending",
    deadline,
    createdAt: raw?.createdAt ?? new Date().toISOString(),
    updatedAt: raw?.updatedAt ?? new Date().toISOString(),
  };
}

function loadTasks() {
  const stored = safeParseJSON(localStorage.getItem(STORAGE_KEY), []);
  if (!Array.isArray(stored)) return [];
  return stored.map(normalizeTask);
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export default function App() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({
    priority: "All",
    status: "All",
    due: "All", // All | Today | Overdue | Next24h
    sort: "DeadlineAsc", // DeadlineAsc | DeadlineDesc | Priority | CreatedDesc
    query: "",
  });

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const editingTask = useMemo(
    () => tasks.find((t) => t.id === editingId) ?? null,
    [tasks, editingId]
  );

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = total - completed;
    const byPriority = { High: 0, Medium: 0, Low: 0 };
    for (const t of tasks) byPriority[t.priority] = (byPriority[t.priority] ?? 0) + 1;
    return { total, completed, pending, byPriority };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const matches = (t) => {
      if (filters.priority !== "All" && t.priority !== filters.priority) return false;
      if (filters.status !== "All" && t.status !== filters.status) return false;

      if (filters.due !== "All") {
        const d = t.deadline ? new Date(t.deadline) : null;
        if (!d || Number.isNaN(d.getTime())) return false;
        if (filters.due === "Today" && !isToday(d)) return false;
        if (filters.due === "Overdue" && !isBefore(d, now)) return false;
        if (filters.due === "Next24h" && !(isAfter(d, now) && isBefore(d, in24h)))
          return false;
      }

      if (filters.query.trim()) {
        const q = filters.query.trim().toLowerCase();
        const hay = `${t.title} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const sorted = tasks.filter(matches).slice();
    const priorityRank = { High: 0, Medium: 1, Low: 2 };

    sorted.sort((a, b) => {
      if (filters.sort === "DeadlineAsc") {
        return new Date(a.deadline ?? 0) - new Date(b.deadline ?? 0);
      }
      if (filters.sort === "DeadlineDesc") {
        return new Date(b.deadline ?? 0) - new Date(a.deadline ?? 0);
      }
      if (filters.sort === "Priority") {
        return (priorityRank[a.priority] ?? 99) - (priorityRank[b.priority] ?? 99);
      }
      if (filters.sort === "CreatedDesc") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return 0;
    });

    return sorted;
  }, [tasks, filters]);

  function upsertTask(input) {
    const normalized = normalizeTask(input);
    setTasks((prev) => {
      const existingIdx = prev.findIndex((t) => t.id === normalized.id);
      if (existingIdx === -1) {
        return [
          {
            ...normalized,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      }
      const next = prev.slice();
      next[existingIdx] = {
        ...prev[existingIdx],
        ...normalized,
        updatedAt: new Date().toISOString(),
      };
      return next;
    });
    setEditingId(null);
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function setTaskStatus(id, status) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t))
    );
  }

  function seedDemoData() {
    const base = new Date();
    const demo = [
      {
        id: uuid(),
        title: "Finalize dashboard UI",
        description: "Polish cards, spacing, and mobile layout.",
        priority: "High",
        status: "In Progress",
        deadline: new Date(base.getTime() + 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: uuid(),
        title: "Write team update",
        description: "Summarize progress and next steps.",
        priority: "Medium",
        status: "Pending",
        deadline: new Date(base.getTime() + 26 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: uuid(),
        title: "Clean up old tasks",
        description: "Archive completed items.",
        priority: "Low",
        status: "Completed",
        deadline: new Date(base.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      },
    ].map((t) => normalizeTask(t));
    setTasks(demo);
    setEditingId(null);
  }

  function clearAll() {
    if (!window.confirm("Delete ALL tasks? This cannot be undone.")) return;
    setTasks([]);
    setEditingId(null);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__left">
          <div className="brand">
            <div className="brand__logo">ST</div>
            <div>
              <div className="brand__name">Smart Task Tracker</div>
              <div className="brand__tag">Priority dashboard • deadlines • filters</div>
            </div>
          </div>
        </div>
        <div className="topbar__actions">
          <button className="btn btn--ghost" onClick={seedDemoData} type="button">
            Load demo data
          </button>
          <button className="btn btn--danger" onClick={clearAll} type="button">
            Clear all
          </button>
        </div>
      </header>

      <main className="container">
        <section className="grid">
          <div className="col col--left">
            <Dashboard stats={stats} />
            <Filters value={filters} onChange={setFilters} />
          </div>
          <div className="col col--right">
            <TaskForm
              key={editingTask?.id ?? "new"}
              initial={editingTask}
              onSubmit={upsertTask}
              onCancel={() => setEditingId(null)}
            />
            <TaskList
              tasks={filteredTasks}
              onEdit={(id) => setEditingId(id)}
              onDelete={deleteTask}
              onStatusChange={setTaskStatus}
            />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          Stored locally in your browser (localStorage). Perfect for a working prototype/demo.
        </div>
      </footer>
    </div>
  );
}

