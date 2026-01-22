import React, { useMemo, useState } from "react";
import { toDateTimeLocalValue, uuid } from "../utils";

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const isEditing = Boolean(initial?.id);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [priority, setPriority] = useState(initial?.priority ?? "Medium");
  const [status, setStatus] = useState(initial?.status ?? "Pending");
  const [deadline, setDeadline] = useState(toDateTimeLocalValue(initial?.deadline ?? null));

  const canSubmit = useMemo(() => title.trim() && deadline, [title, deadline]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    onSubmit({
      id: initial?.id ?? uuid(),
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      deadline: new Date(deadline).toISOString(),
    });
  }

  return (
    <section className="card">
      <div className="card__header">
        <div>
          <div className="card__title">{isEditing ? "Edit task" : "Create task"}</div>
          <div className="card__subtitle">
            {isEditing ? "Update details and save." : "Add a new task for your team."}
          </div>
        </div>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form__row">
          <div className="field">
            <label className="field__label">Title *</label>
            <input
              className="field__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Prepare sprint plan"
              required
            />
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label className="field__label">Description</label>
            <textarea
              className="field__input field__input--textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes, context, acceptance criteria…"
              rows={3}
            />
          </div>
        </div>

        <div className="form__row form__row--cols">
          <div className="field">
            <label className="field__label">Priority</label>
            <select
              className="field__input"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="field">
            <label className="field__label">Status</label>
            <select className="field__input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label className="field__label">Deadline *</label>
            <input
              className="field__input"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
            <div className="field__hint">Tasks due today/overdue are highlighted in the list.</div>
          </div>
        </div>

        <div className="actions">
          <button className="btn btn--primary" type="submit" disabled={!canSubmit}>
            {isEditing ? "Save changes" : "Add task"}
          </button>
          {isEditing && (
            <button className="btn btn--ghost" type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

