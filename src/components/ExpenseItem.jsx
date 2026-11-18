import { formatCurrency, formatDate } from "../utils/helpers";

export default function ExpenseItem({ expense, onEdit, onDelete }) {
  return (
    <li className="expense-item">
      <span className="item-name">{expense.name}</span>

      <span className="item-category">
        <span className={`badge badge-${expense.category.toLowerCase()}`}>
          {expense.category}
        </span>
      </span>

      <span className="item-date">{formatDate(expense.date)}</span>
      <span className="item-amount">{formatCurrency(expense.amount)}</span>

      <div className="item-actions">
        <button
          className="icon-btn icon-btn-edit"
          onClick={() => onEdit(expense)}
          aria-label={`Edit ${expense.name}`}
          title="Edit"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
        </button>

        <button
          className="icon-btn"
          onClick={() => onDelete(expense.id)}
          aria-label={`Delete ${expense.name}`}
          title="Delete"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
          </svg>
        </button>
      </div>
    </li>
  );
}