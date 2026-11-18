import { useState } from "react";
import ExpenseFields from "./ExpenseFields";
import { getTodayString, validateExpense, cleanExpense } from "../utils/helpers";

function emptyForm() {
  return { name: "", amount: "", category: "", date: getTodayString() };
}

export default function ExpenseForm({ onAddExpense }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});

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

    onAddExpense({ id: Date.now(), ...cleanExpense(values) });

    setValues(emptyForm());
    setErrors({});
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>New Expense</h2>
      </div>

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