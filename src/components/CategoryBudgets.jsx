import { useState } from "react";
import {
  CATEGORIES,
  formatCurrency,
  getBudgetStatus,
  getBudgetPercent,
  validateBudgetAmount,
} from "../utils/helpers";

export default function CategoryBudgets({ budgets, monthSpent, monthLabel, onSave }) {
  const [editing, setEditing] = useState(null); // category being edited, or null
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function startEdit(category) {
    setEditing(category);
    setValue(budgets[category] ? String(budgets[category]) : "");
    setError("");
  }

  function cancelEdit() {
    setEditing(null);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const message = validateBudgetAmount(value);
    if (message) {
      setError(message);
      return;
    }
    onSave(editing, Math.round(Number(value) * 100) / 100);
    setEditing(null);
  }

  function handleRemove() {
    onSave(editing, 0);
    setEditing(null);
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2>Category Budgets</h2>
          <span className="muted small">{monthLabel} · limits apply to every month</span>
        </div>
      </div>

      <ul className="cb-list">
        {CATEGORIES.map((category) => {
          const limit = budgets[category] || 0;
          const spent = monthSpent[category] || 0;
          const status = getBudgetStatus(spent, limit);
          const percent = getBudgetPercent(spent, limit);
          const remaining = limit - spent;
          const isEditing = editing === category;

          return (
            <li key={category} className="cb-row">
              <div className="cb-top">
                <span className={`badge badge-${category.toLowerCase()}`}>{category}</span>
                {!isEditing && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => startEdit(category)}
                  >
                    {limit > 0 ? "Edit limit" : "Set limit"}
                  </button>
                )}
              </div>

              {isEditing ? (
                <form className="budget-form" onSubmit={handleSubmit} noValidate>
                  <div className="field">
                    <label htmlFor="category-budget-input">
                      Monthly limit for {category} (₱)
                    </label>
                    <input
                      id="category-budget-input"
                      className={`input ${error ? "invalid" : ""}`}
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="0.01"
                      placeholder="e.g. 5000"
                      value={value}
                      autoFocus
                      onChange={(e) => {
                        setValue(e.target.value);
                        setError("");
                      }}
                    />
                    {error && <span className="error-text">{error}</span>}
                  </div>
                  <div className="budget-actions">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={cancelEdit}>
                      Cancel
                    </button>
                    {limit > 0 && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={handleRemove}>
                        Remove
                      </button>
                    )}
                  </div>
                </form>
              ) : limit > 0 ? (
                <>
                  <div className="cb-numbers">
                    <span>
                      <strong>{formatCurrency(spent)}</strong> of {formatCurrency(limit)}
                    </span>
                    <span className={remaining < 0 ? "negative-text" : "muted"}>
                      {remaining >= 0
                        ? `${formatCurrency(remaining)} left`
                        : `${formatCurrency(-remaining)} over`}
                    </span>
                  </div>

                  <div className="bar">
                    <div
                      className={`bar-fill ${status}`}
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    />
                  </div>

                  {status === "near" && (
                    <p className="budget-alert budget-alert-near" role="status">
                      Careful: {percent}% of this limit is used.
                    </p>
                  )}
                  {status === "over" && (
                    <p className="budget-alert budget-alert-over" role="status">
                      Over the {category} limit by {formatCurrency(spent - limit)}.
                    </p>
                  )}
                </>
              ) : (
                <p className="muted small">
                  No limit set · {formatCurrency(spent)} spent this month
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}