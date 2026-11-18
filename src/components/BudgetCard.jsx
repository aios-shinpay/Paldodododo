import { useState } from "react";
import {
  formatCurrency,
  getBudgetStatus,
  getBudgetPercent,
  validateBudgetAmount,
} from "../utils/helpers";

export default function BudgetCard({ budget, spent, monthLabel, categoryAlerts, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const hasBudget = budget > 0;
  const remaining = budget - spent;
  const percent = getBudgetPercent(spent, budget);
  const status = getBudgetStatus(spent, budget);

  function startEdit() {
    setValue(hasBudget ? String(budget) : "");
    setError("");
    setEditing(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const message = validateBudgetAmount(value);
    if (message) {
      setError(message);
      return;
    }
    onSave(Math.round(Number(value) * 100) / 100);
    setEditing(false);
  }

  function handleRemove() {
    onSave(0);
    setEditing(false);
  }

  let alertText = "You're on track. Keep it up!";
  if (status === "near") alertText = `Careful: you've used ${percent}% of your budget.`;
  if (status === "over") alertText = `You're over budget by ${formatCurrency(spent - budget)}.`;

  return (
    <section className={`card budget-card ${hasBudget ? `budget-${status}` : ""}`}>
      <div className="card-header">
        <div>
          <h2>Monthly Budget</h2>
          <span className="muted small">{monthLabel}</span>
        </div>
        {!editing && (
          <button className="btn btn-outline" onClick={startEdit}>
            {hasBudget ? "Edit budget" : "Set budget"}
          </button>
        )}
      </div>

      {editing ? (
        <form className="budget-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="budget-amount">Monthly limit (₱)</label>
            <input
              id="budget-amount"
              className={`input ${error ? "invalid" : ""}`}
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              placeholder="e.g. 15000"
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
            <button type="submit" className="btn btn-primary">
              Save
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
              Cancel
            </button>
            {hasBudget && (
              <button type="button" className="btn btn-danger" onClick={handleRemove}>
                Remove
              </button>
            )}
          </div>
        </form>
      ) : hasBudget ? (
        <>
          <div className="budget-stats">
            <div>
              <p className="budget-label">Budget</p>
              <p className="budget-value">{formatCurrency(budget)}</p>
            </div>
            <div>
              <p className="budget-label">Spent</p>
              <p className="budget-value">{formatCurrency(spent)}</p>
            </div>
            <div>
              <p className="budget-label">{remaining >= 0 ? "Remaining" : "Over by"}</p>
              <p className={`budget-value ${remaining < 0 ? "negative" : ""}`}>
                {formatCurrency(Math.abs(remaining))}
              </p>
            </div>
          </div>

          <div className="bar">
            <div className={`bar-fill ${status}`} style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>

          <p className={`budget-alert budget-alert-${status}`} role="status">
            {alertText}
          </p>
        </>
      ) : (
        <p className="muted">
          No budget set. Set a monthly spending limit to see how much you have left.
        </p>
      )}

      {/* Warnings from per-category budgets */}
      {!editing && categoryAlerts.length > 0 && (
        <div className="category-alerts">
          <p className="budget-label">Category warnings</p>
          <ul>
            {categoryAlerts.map(({ category, status: alertStatus }) => (
              <li key={category}>
                <span className={`alert-chip alert-chip-${alertStatus}`}>
                  {category}: {alertStatus === "over" ? "over limit" : "near limit"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}