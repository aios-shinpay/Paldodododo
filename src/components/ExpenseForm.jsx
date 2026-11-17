import { useState } from "react";
import { CATEGORIES, getTodayString } from "../utils/helpers";

export default function ExpenseForm({ onAddExpense }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(getTodayString());
  const [errors, setErrors] = useState({});

  function validate() {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Expense name is required.";
    } else if (name.trim().length > 50) {
      newErrors.name = "Name must be 50 characters or less.";
    }

    const number = Number(amount);
    if (amount === "") {
      newErrors.amount = "Amount is required.";
    } else if (Number.isNaN(number) || number <= 0) {
      newErrors.amount = "Enter an amount greater than ₱0.";
    } else if (number > 10000000) {
      newErrors.amount = "Amount is too large.";
    }

    if (!category) {
      newErrors.category = "Please choose a category.";
    }

    if (!date) {
      newErrors.date = "Date is required.";
    } else if (date > getTodayString()) {
      newErrors.date = "Date cannot be in the future.";
    }

    return newErrors;
  }

  // Clears the error of a field as soon as the user edits it
  function clearError(field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onAddExpense({
      id: Date.now(),
      name: name.trim(),
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      date,
    });

    // Reset the form
    setName("");
    setAmount("");
    setCategory("");
    setDate(getTodayString());
    setErrors({});
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>New Expense</h2>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="expense-name">Expense name</label>
          <input
            id="expense-name"
            className={`input ${errors.name ? "invalid" : ""}`}
            type="text"
            placeholder="e.g. Jollibee lunch"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="expense-amount">Amount (₱)</label>
          <input
            id="expense-amount"
            className={`input ${errors.amount ? "invalid" : ""}`}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              clearError("amount");
            }}
          />
          {errors.amount && <span className="error-text">{errors.amount}</span>}
        </div>

        <div className="field">
          <label htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            className={`input ${errors.category ? "invalid" : ""}`}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              clearError("category");
            }}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="error-text">{errors.category}</span>}
        </div>

        <div className="field">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            className={`input ${errors.date ? "invalid" : ""}`}
            type="date"
            max={getTodayString()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              clearError("date");
            }}
          />
          {errors.date && <span className="error-text">{errors.date}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Add Expense
        </button>
      </form>
    </section>
  );
}