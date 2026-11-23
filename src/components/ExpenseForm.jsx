import { useState } from "react";
import ExpenseFields from "./ExpenseFields";
import { getTodayString, validateExpense, cleanExpense, createExpenseId } from "../utils/helpers";

function emptyForm() {
  return { name: "", amount: "", category: "", date: getTodayString() };
}

export default function ExpenseForm({ onAddExpense, recentExpenses = [] }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const recentUnique = recentExpenses
    .filter((expense, index, list) =>
      list.findIndex((item) =>
        item.name === expense.name &&
        item.amount === expense.amount &&
        item.category === expense.category
      ) === index
    )
    .slice(0, 3);

  // Update one field and clear that field's error
  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateExpense(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onAddExpense({ id: createExpenseId(), ...cleanExpense(values) });

    setValues(emptyForm());
    setErrors({});
  }

  function fillFromRecentExpense(expense) {
    setValues({
      name: expense.name,
      amount: String(expense.amount),
      category: expense.category,
      date: getTodayString(),
    });
    setErrors({});
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>New Expense</h2>
      </div>

      {recentUnique.length > 0 && (
        <div className="recent-expenses" aria-label="Recent expenses">
          <span className="recent-label">Quick fill</span>
          <div className="recent-list">
            {recentUnique.map((expense) => (
              <button
                type="button"
                key={`${expense.name}-${expense.amount}-${expense.category}`}
                className="recent-chip"
                onClick={() => fillFromRecentExpense(expense)}
                title={`Reuse ${expense.name}`}
              >
                <span>{expense.name}</span>
                <strong>₱{expense.amount.toLocaleString("en-PH")}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <ExpenseFields
          values={values}
          errors={errors}
          onChange={handleChange}
          idPrefix="expense"
        />
        <button type="submit" className="btn btn-primary btn-block">
          Add Expense
        </button>
      </form>
    </section>
  );
}