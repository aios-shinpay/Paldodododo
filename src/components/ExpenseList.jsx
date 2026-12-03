import { useState } from "react";
import ExpenseItem from "./ExpenseItem";
import CategoryFilter from "./CategoryFilter";
import { getTodayString } from "../utils/helpers";

const PAGE_SIZE = 20;

export default function ExpenseList({
  expenses,
  totalCount,
  search,
  onSearchChange,
  sort,
  onSortChange,
  categoryFilter,
  onCategoryChange,
  dateRange,
  onDateRangeChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onEdit,
  onDelete,
}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(expenses.length / PAGE_SIZE));
  const currentPage = page > pageCount ? 1 : page;
  const pagedExpenses = expenses.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function changeSearch(value) {
    setPage(1);
    onSearchChange(value);
  }

  function changeSort(value) {
    setPage(1);
    onSortChange(value);
  }

  function changeCategory(value) {
    setPage(1);
    onCategoryChange(value);
  }

  function changeDateRange(value) {
    setPage(1);
    onDateRangeChange(value);
  }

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
          placeholder="Search name, category, amount, or date..."
          value={search}
          onChange={(e) => changeSearch(e.target.value)}
          aria-label="Search expenses"
        />
        <select
          className="input"
          value={sort}
          onChange={(e) => changeSort(e.target.value)}
          aria-label="Sort expenses"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="date-filter" role="group" aria-label="Filter by date">
        {[
          ["all", "All dates"],
          ["today", "Today"],
          ["week", "This week"],
          ["month", "This month"],
          ["custom", "Custom"],
        ].map(([value, label]) => (
          <button
            type="button"
            key={value}
            className={`chip ${dateRange === value ? "active" : ""}`}
            onClick={() => changeDateRange(value)}
            aria-pressed={dateRange === value}
          >
            {label}
          </button>
        ))}
      </div>

      {dateRange === "custom" && (
        <div className="custom-date-filter">
          <label>
            <span>From</span>
            <input
              type="date"
              className="input"
              value={dateFrom}
              max={dateTo || getTodayString()}
              onChange={(e) => {
                setPage(1);
                onDateFromChange(e.target.value);
                if (dateTo && e.target.value > dateTo) onDateToChange("");
              }}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              className="input"
              value={dateTo}
              min={dateFrom || undefined}
              max={getTodayString()}
              onChange={(e) => {
                setPage(1);
                onDateToChange(e.target.value);
                if (dateFrom && e.target.value && e.target.value < dateFrom) onDateFromChange("");
              }}
            />
          </label>
        </div>
      )}

      <CategoryFilter selected={categoryFilter} onChange={changeCategory} />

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
            {pagedExpenses.map((expense) => (
              <ExpenseItem key={expense.id} expense={expense} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Transaction pages">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="muted small">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                disabled={currentPage === pageCount}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}