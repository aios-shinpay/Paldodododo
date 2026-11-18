import { useState } from "react";
import Modal from "./Modal";
import ExpenseFields from "./ExpenseFields";
import { validateExpense, cleanExpense } from "../utils/helpers";

export default function EditExpenseModal({ expense, onSave, onCancel }) {
  // Start with the current values of the expense being edited
  const [values, setValues] = useState({
    name: expense.name,
    amount: String(expense.amount),
    category: expense.category,
    date: expense.date,
  });
  const [errors, setErrors] = useState({});

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateExpense(values);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSave({ id: expense.id, ...cleanExpense(values) });
  }

  return (
    <Modal title="Edit Expense" onClose={onCancel}>
      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <ExpenseFields
          values={values}
          errors={errors}
          onChange={handleChange}
          idPrefix="edit"
          autoFocusName
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  );
}