import { CATEGORIES, formatCurrency } from "../utils/helpers";

export default function CategoriesView({ expenses, onSelectCategory }) {
  const grandTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const rows = CATEGORIES.map((category) => {
    const items = expenses.filter((e) => e.category === category);
    const total = items.reduce((sum, e) => sum + e.amount, 0);
    const percent = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
    return { category, count: items.length, total, percent };
  });

  return (
    <section className="card">
      <div className="card-header">
        <h2>Spending by Category</h2>
        <span className="muted small">{formatCurrency(grandTotal)} total</span>
      </div>

      <ul className="category-list">
        {rows.map((row) => (
          <li key={row.category} className="category-row">
            <div className="category-top">
              <span className={`badge badge-${row.category.toLowerCase()}`}>
                {row.category}
              </span>
              <span className="category-amount">{formatCurrency(row.total)}</span>
            </div>

            <div className="bar">
              <div className="bar-fill" style={{ width: `${row.percent}%` }} />
            </div>

            <div className="category-bottom">
              <span className="muted small">
                {row.count} {row.count === 1 ? "transaction" : "transactions"} · {row.percent}%
              </span>
              <button
                className="link-btn"
                onClick={() => onSelectCategory(row.category)}
              >
                View transactions
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}