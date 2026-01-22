import React, { useMemo } from "react";
import { format } from "date-fns";

function badgeClass(priority) {
  if (priority === "High") return "badge badge--high";
  if (priority === "Medium") return "badge badge--med";
  return "badge badge--low";
}

function statusPillClass(status) {
  if (status === "Completed") return "pill pill--good";
  if (status === "In Progress") return "pill pill--info";
  return "pill pill--muted";
}

function deadlineState(deadlineIso, status) {
  if (!deadlineIso) return "none";
  if (status === "Completed") return "none";
  const d = new Date(deadlineIso);
  const now = new Date();
  if (Number.isNaN(d.getTime())) return "none";
  if (d.getTime() < now.getTime()) return "overdue";
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (d >= startOfToday && d < startOfTomorrow) return "today";
  return "none";
}

export default function TaskList({ tasks, onEdit, onDelete, onStatusChange }) {
  const empty = tasks.length === 0;

  const summary = useMemo(() => {
    const overdue = tasks.filter((t) => deadlineState(t.deadline, t.status) === "overdue").length;
    const today = tasks.filter((t) => deadlineState(t.deadline, t.status) === "today").length;
    return { overdue, today };
  }, [tasks]);

  return (
    <section className="card">
      <div className="card__header card__header--row">
        <div>
          <div className="card__title">Tasks</div>
          <div className="card__subtitle">
            {tasks.length} shown • {summary.today} due today • {summary.overdue} overdue
          </div>
        </div>
      </div>

      {empty ? (
        <div className="empty">
          <div className="empty__title">No tasks match your filters.</div>
          <div className="empty__subtitle">Try clearing filters or add a new task.</div>
        </div>
      ) : (
        <div className="list">
          {tasks.map((t) => {
            const dState = deadlineState(t.deadline, t.status);
            const rowClass =
              dState === "overdue"
                ? "task task--overdue"
                : dState === "today"
                ? "task task--today"
                : "task";
            return (
              <div className={rowClass} key={t.id}>
                <div className="task__top">
                  <div className="task__title">{t.title}</div>
                  <div className={badgeClass(t.priority)}>{t.priority}</div>
                </div>

                {t.description ? <div className="task__desc">{t.description}</div> : null}

                <div className="task__meta">
                  <div className="meta">
                    <div className="meta__label">Deadline</div>
                    <div className="meta__value">
                      {t.deadline ? format(new Date(t.deadline), "PPpp") : "—"}
                    </div>
                  </div>

                  <div className="meta">
                    <div className="meta__label">Status</div>
                    <div className="meta__value">
                      <select
                        className="field__input field__input--compact"
                        value={t.status}
                        onChange={(e) => onStatusChange(t.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <span className={statusPillClass(t.status)}>{t.status}</span>
                    </div>
                  </div>
                </div>

                <div className="task__actions">
                  <button className="btn btn--ghost" type="button" onClick={() => onEdit(t.id)}>
                    Edit
                  </button>
                  <button
                    className="btn btn--danger"
                    type="button"
                    onClick={() => {
                      if (window.confirm("Delete this task?")) onDelete(t.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

