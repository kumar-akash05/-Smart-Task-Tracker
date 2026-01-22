import React from "react";

export default function Filters({ value, onChange }) {
  const v = value;
  return (
    <section className="card">
      <div className="card__header">
        <div>
          <div className="card__title">Filters</div>
          <div className="card__subtitle">Find what matters right now</div>
        </div>
      </div>

      <div className="form">
        <div className="form__row">
          <div className="field">
            <label className="field__label">Search</label>
            <input
              className="field__input"
              value={v.query}
              onChange={(e) => onChange({ ...v, query: e.target.value })}
              placeholder="title or description…"
            />
          </div>
        </div>

        <div className="form__row form__row--cols">
          <div className="field">
            <label className="field__label">Priority</label>
            <select
              className="field__input"
              value={v.priority}
              onChange={(e) => onChange({ ...v, priority: e.target.value })}
            >
              <option value="All">All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="field">
            <label className="field__label">Status</label>
            <select
              className="field__input"
              value={v.status}
              onChange={(e) => onChange({ ...v, status: e.target.value })}
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="form__row form__row--cols">
          <div className="field">
            <label className="field__label">Due</label>
            <select
              className="field__input"
              value={v.due}
              onChange={(e) => onChange({ ...v, due: e.target.value })}
            >
              <option value="All">All</option>
              <option value="Today">Due today</option>
              <option value="Next24h">Next 24 hours</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <div className="field">
            <label className="field__label">Sort</label>
            <select
              className="field__input"
              value={v.sort}
              onChange={(e) => onChange({ ...v, sort: e.target.value })}
            >
              <option value="DeadlineAsc">Deadline (soonest)</option>
              <option value="DeadlineDesc">Deadline (latest)</option>
              <option value="Priority">Priority (High → Low)</option>
              <option value="CreatedDesc">Created (newest)</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}

