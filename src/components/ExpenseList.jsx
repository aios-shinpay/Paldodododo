import ExpenseItem from "./ExpenseItem";
import CategoryFilter from "./CategoryFilter";

export default function ExpenseList({
  expenses,
  totalCount,
  search,
  onSearchChange,
  sort,
  onSortChange,
  categoryFilter,
  onCategoryChange,
  onEdit,
  onDelete,
}) {
  let emptyMessage = null;
  if (totalCount === 0) {
    emptyMessage = {
      title: "No expenses yet",
      text: "Add your first expense using the form to start tracking your spending.",
    };
  } else if (expenses.length === 0) {
    emptyMessage = {
      title: "No matching transactions",
      text: "Try a different search or category.",
    };
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Transactions</h2>
        <span className="muted small">
          Showing {expenses.length} of {totalCount}
        </span>
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="input"
          placeholder="Search by expense name..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search expenses"
        />
        <select
          className="input"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort expenses"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <CategoryFilter selected={categoryFilter} onChange={onCategoryChange} />

      {emptyMessage ? (
        <div className="empty-state">
          <div className="empty-icon">🧾</div>
          <h3>{emptyMessage.title}</h3>
          <p className="muted">{emptyMessage.text}</p>
        </div>
      ) : (
        <>
          <div className="list-head" aria-hidden="true">
            <span>Expense</span>
            <span>Category</span>
            <span>Date</span>
            <span className="right">Amount</span>
            <span></span>
          </div>
          <ul className="expense-list">
            {expenses.map((expense) => (
              <ExpenseItem key={expense.id} expense={expense} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}