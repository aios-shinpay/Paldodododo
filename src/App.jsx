import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SummaryCard from "./components/SummaryCard";
import BudgetCard from "./components/BudgetCard";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import CategoriesView from "./components/CategoriesView";
import SettingsView from "./components/SettingsView";
import ConfirmDialog from "./components/ConfirmDialog";
import EditExpenseModal from "./components/EditExpenseModal";
import {
  CATEGORIES,
  formatCurrency,
  getCurrentMonthKey,
  getCurrentMonthLabel,
  getMonthSpending,
  getBudgetStatus,
  getMonthKeyOffset,
  getMonthLabel,
  getTodayString,
  normalizeStoredExpense,
} from "./utils/helpers";

const STORAGE_KEY = "paldododo-expenses";
const BUDGET_KEY = "paldododo-budget";
const CATEGORY_BUDGETS_KEY = "paldododo-category-budgets";

// Runs once when the app starts: load saved expenses
function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeStoredExpense)
      .filter((expense) => expense !== null);
  } catch {
    return [];
  }
}

// Loads the monthly budget. 0 means "no budget set".
function loadBudget() {
  try {
    const number = Number(localStorage.getItem(BUDGET_KEY));
    return Number.isFinite(number) && number > 0 ? number : 0;
  } catch {
    return 0;
  }
}

// Loads category limits, e.g. { Food: 5000, Bills: 3000 }
function loadCategoryBudgets() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CATEGORY_BUDGETS_KEY));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    CATEGORIES.forEach((category) => {
      const number = Number(parsed[category]);
      if (Number.isFinite(number) && number > 0) clean[category] = number;
    });
    return clean;
  } catch {
    return {};
  }
}

function saveLocalValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budget, setBudget] = useState(loadBudget);
  const [categoryBudgets, setCategoryBudgets] = useState(loadCategoryBudgets);
  const [view, setView] = useState("dashboard");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [notice, setNotice] = useState(null);
  const [period, setPeriod] = useState("current");
  const [dateRange, setDateRange] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [storageError, setStorageError] = useState("");

  // Modal state: which item is waiting for a decision (null = modal closed)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importPayload, setImportPayload] = useState(null);

  // ---------- Persist to localStorage ----------
  useEffect(() => {
    const allSaved =
      saveLocalValue(STORAGE_KEY, JSON.stringify(expenses)) &&
      saveLocalValue(BUDGET_KEY, String(budget)) &&
      saveLocalValue(CATEGORY_BUDGETS_KEY, JSON.stringify(categoryBudgets));

    const timer = setTimeout(() => {
      setStorageError(
        allSaved
          ? ""
          : "Browser storage is unavailable or full. Changes may not persist."
      );
    }, 0);

    return () => clearTimeout(timer);
  }, [expenses, budget, categoryBudgets]);

  // Hide the feedback message after 3 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  // ---------- Calculations (recomputed on every render) ----------
  const currentMonthKey = getCurrentMonthKey();
  const monthKey = period === "previous"
    ? getMonthKeyOffset(-1)
    : getMonthKeyOffset(0);
  const periodExpenses = period === "all"
    ? expenses
    : expenses.filter((e) => e.date.startsWith(monthKey));
  const total = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
  const count = periodExpenses.length;
  const average = count > 0 ? total / count : 0;
  const highest =
    count > 0
      ? periodExpenses.reduce((max, e) => (e.amount > max.amount ? e : max), periodExpenses[0])
      : null;

  // This month's spending: overall and per category
  const { total: monthSpent, byCategory: monthByCategory } = getMonthSpending(
    expenses,
    monthKey
  );

  // Categories that are near or over their monthly limit
  const categoryAlerts = CATEGORIES.map((category) => ({
    category,
    status: getBudgetStatus(monthByCategory[category] || 0, categoryBudgets[category] || 0),
  })).filter((item) => item.status === "near" || item.status === "over");

  // ---------- Filter -> search -> sort ----------
  const today = getTodayString();
  const weekStart = (() => {
    const date = new Date();
    const day = date.getDay();
    date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const dayOfMonth = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${dayOfMonth}`;
  })();

  const visibleExpenses = expenses
    .filter((e) =>
      period === "all"
        ? true
        : e.date.startsWith(period === "previous" ? getMonthKeyOffset(-1) : getMonthKeyOffset(0))
    )
    .filter((e) => {
      if (dateRange === "today") return e.date === today;
      if (dateRange === "week") return e.date >= weekStart && e.date <= today;
      if (dateRange === "month") return e.date.startsWith(currentMonthKey);
      if (dateRange === "custom") {
        if (dateFrom && e.date < dateFrom) return false;
        if (dateTo && e.date > dateTo) return false;
      }
      return true;
    })
    .filter((e) => categoryFilter === "All" || e.category === categoryFilter)
    .filter((e) => {
      const query = search.trim().toLowerCase();
      if (!query) return true;
      return (
        e.name.toLowerCase().includes(query) ||
        e.category.toLowerCase().includes(query) ||
        String(e.amount).includes(query) ||
        e.amount.toLocaleString("en-PH").includes(query) ||
        e.date.includes(query)
      );
    })
    .sort((a, b) =>
      sort === "newest"
        ? b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id), "en", { numeric: true })
        : a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id), "en", { numeric: true })
    );

  // ---------- Budget warnings for toasts ----------
  // Takes the expense list AFTER a change and builds the message to show
  function withBudgetWarnings(text, nextExpenses, category, touchesThisMonth) {
    if (!touchesThisMonth) return { type: "success", text };

    const month = getMonthSpending(nextExpenses, currentMonthKey);
    const warnings = [];
    let type = "success";

    const overall = getBudgetStatus(month.total, budget);
    if (overall === "over") {
      warnings.push(`Monthly budget exceeded by ${formatCurrency(month.total - budget)}.`);
      type = "danger";
    } else if (overall === "near") {
      warnings.push(`You've used ${Math.round((month.total / budget) * 100)}% of your monthly budget.`);
      type = "warning";
    }

    const limit = categoryBudgets[category] || 0;
    const spent = month.byCategory[category] || 0;
    const categoryStatus = getBudgetStatus(spent, limit);
    if (categoryStatus === "over") {
      warnings.push(`${category} is over its limit by ${formatCurrency(spent - limit)}.`);
      type = "danger";
    } else if (categoryStatus === "near") {
      warnings.push(`${category} is at ${Math.round((spent / limit) * 100)}% of its limit.`);
      if (type !== "danger") type = "warning";
    }

    return { type, text: [text, ...warnings].join(" ") };
  }

  // ---------- Expense handlers ----------
  function handleAddExpense(expense) {
    const next = [expense, ...expenses];
    setExpenses(next);
    setNotice(
      withBudgetWarnings(
        `"${expense.name}" was added.`,
        next,
        expense.category,
        expense.date.startsWith(currentMonthKey)
      )
    );
  }

  function handleUpdateExpense(updated) {
    const original = expenses.find((e) => e.id === updated.id);
    setEditTarget(null);
    if (!original) return;

    const unchanged =
      original.name === updated.name &&
      original.amount === updated.amount &&
      original.category === updated.category &&
      original.date === updated.date;
    if (unchanged) return;

    const next = expenses.map((e) => (e.id === updated.id ? { ...e, ...updated } : e));
    setExpenses(next);

    const touchesThisMonth =
      original.date.startsWith(currentMonthKey) || updated.date.startsWith(currentMonthKey);
    setNotice(
      withBudgetWarnings(
        `"${updated.name}" was updated.`,
        next,
        updated.category,
        touchesThisMonth
      )
    );
  }

  // Step 1: open the confirmation modal
  function handleDeleteClick(id) {
    const target = expenses.find((e) => e.id === id);
    if (target) setDeleteTarget(target);
  }

  // Step 2: user confirmed in the modal
  function confirmDelete() {
    setExpenses((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setNotice({ type: "danger", text: `"${deleteTarget.name}" was deleted.` });
    setDeleteTarget(null);
  }

  function confirmClearAll() {
    setExpenses([]);
    setNotice({ type: "danger", text: "All expenses were cleared." });
    setShowClearConfirm(false);
  }

  function handleExportBackup() {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      expenses,
      budget,
      categoryBudgets,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paldododo-backup-${getTodayString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice({ type: "success", text: "Backup exported." });
  }

  async function handleImportBackup(file) {
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.expenses)) {
        throw new Error("Invalid backup");
      }

      const importedExpenses = parsed.expenses
        .map(normalizeStoredExpense)
        .filter((expense) => expense !== null);
      const importedBudget = Number(parsed.budget);
      const importedCategoryBudgets = {};

      if (parsed.categoryBudgets && typeof parsed.categoryBudgets === "object") {
        CATEGORIES.forEach((category) => {
          const amount = Number(parsed.categoryBudgets[category]);
          if (Number.isFinite(amount) && amount > 0) {
            importedCategoryBudgets[category] = amount;
          }
        });
      }

      setImportPayload({
        expenses: importedExpenses,
        budget: Number.isFinite(importedBudget) && importedBudget > 0 ? importedBudget : 0,
        categoryBudgets: importedCategoryBudgets,
      });
    } catch {
      setNotice({ type: "danger", text: "That backup file is invalid." });
    }
  }

  function confirmImport() {
    setExpenses(importPayload.expenses);
    setBudget(importPayload.budget);
    setCategoryBudgets(importPayload.categoryBudgets);
    setNotice({
      type: "success",
      text: `Backup restored with ${importPayload.expenses.length} ${importPayload.expenses.length === 1 ? "expense" : "expenses"}.`,
    });
    setImportPayload(null);
  }

  // ---------- Budget handlers ----------
  function handleSaveBudget(amount) {
    setBudget(amount);
    setNotice(
      amount > 0
        ? { type: "success", text: `Monthly budget set to ${formatCurrency(amount)}.` }
        : { type: "danger", text: "Monthly budget removed." }
    );
  }

  function handleSaveCategoryBudget(category, amount) {
    setCategoryBudgets((prev) => {
      const next = { ...prev };
      if (amount > 0) next[category] = amount;
      else delete next[category];
      return next;
    });
    setNotice(
      amount > 0
        ? { type: "success", text: `${category} budget set to ${formatCurrency(amount)}.` }
        : { type: "danger", text: `${category} budget removed.` }
    );
  }

  // ---------- Navigation helpers ----------
  function handleAddClick() {
    setView("dashboard");
    setTimeout(() => {
      const input = document.getElementById("expense-name");
      if (input) {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        input.focus();
      }
    }, 50);
  }

  function handleSelectCategory(category) {
    setCategoryFilter(category);
    setView("transactions");
  }

  // Props shared by both places that show the transaction list
  const listProps = {
    expenses: visibleExpenses,
    totalCount: count,
    search,
    onSearchChange: setSearch,
    sort,
    onSortChange: setSort,
    categoryFilter,
    onCategoryChange: setCategoryFilter,
    dateRange,
    onDateRangeChange: (range) => {
      setDateRange(range);
      if (range !== "custom") {
        setDateFrom("");
        setDateTo("");
      }
    },
    dateFrom,
    dateTo,
    onDateFromChange: setDateFrom,
    onDateToChange: setDateTo,
    onEdit: setEditTarget,
    onDelete: handleDeleteClick,
  };

  const trendMonths = Array.from({ length: 6 }, (_, index) => {
    const key = getMonthKeyOffset(index - 5);
    const result = getMonthSpending(expenses, key);
    return { key, label: getMonthLabel(key).replace(/ 20\d{2}/, ""), total: result.total };
  });
  const trendMax = Math.max(...trendMonths.map((month) => month.total), 1);
  const periodCategoryTotals = CATEGORIES.map((category) => ({
    category,
    total: periodExpenses.reduce(
      (sum, expense) => sum + (expense.category === category ? expense.amount : 0),
      0
    ),
  })).sort((a, b) => b.total - a.total);
  const categoryMax = Math.max(...periodCategoryTotals.map((item) => item.total), 1);

  return (
    <div className="app">
      <Sidebar view={view} onNavigate={setView} />

      <main className="main">
        <Header onAddClick={handleAddClick} />

        {view === "dashboard" && (
          <>
            <div className="period-toolbar" aria-label="Dashboard period">
              <button
                className={`chip ${period === "previous" ? "active" : ""}`}
                onClick={() => setPeriod("previous")}
                aria-pressed={period === "previous"}
              >
                Previous month
              </button>
              <button
                className={`chip ${period === "current" ? "active" : ""}`}
                onClick={() => setPeriod("current")}
                aria-pressed={period === "current"}
              >
                This month
              </button>
              <button
                className={`chip ${period === "all" ? "active" : ""}`}
                onClick={() => setPeriod("all")}
                aria-pressed={period === "all"}
              >
                All time
              </button>
            </div>

            <section className="summary-grid">
              <SummaryCard
                title="Total Expenses"
                value={formatCurrency(total)}
                subtitle={period === "all" ? "All recorded spending" : getMonthLabel(monthKey)}
                highlight
              />
              <SummaryCard
                title="Transactions"
                value={count}
                subtitle={
                  count === 1
                    ? `1 expense in ${period === "all" ? "all time" : getMonthLabel(monthKey)}`
                    : `${count} expenses in ${period === "all" ? "all time" : getMonthLabel(monthKey)}`
                }
              />
              <SummaryCard
                title="Average Expense"
                value={formatCurrency(average)}
                subtitle="Per transaction"
              />
              <SummaryCard
                title="Highest Expense"
                value={highest ? formatCurrency(highest.amount) : formatCurrency(0)}
                subtitle={highest ? highest.name : "No expenses yet"}
              />
            </section>

            <BudgetCard
              budget={budget}
              spent={monthSpent}
              monthLabel={getMonthLabel(monthKey)}
              categoryAlerts={categoryAlerts}
              onSave={handleSaveBudget}
            />

            <section className="insights-grid" aria-label="Spending insights">
              <article className="card">
                <div className="card-header">
                  <h2>6-Month Trend</h2>
                  <span className="muted small">Monthly spending</span>
                </div>
                <div className="trend-chart" role="img" aria-label="Monthly spending for the last six months">
                  {trendMonths.map((month) => (
                    <div className="trend-column" key={month.key}>
                      <div className="trend-value">{formatCurrency(month.total)}</div>
                      <div className="trend-track">
                        <div
                          className="trend-bar"
                          style={{ height: `${Math.max((month.total / trendMax) * 100, month.total ? 4 : 0)}%` }}
                        />
                      </div>
                      <span className="trend-label">{month.label}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="card">
                <div className="card-header">
                  <h2>Category Breakdown</h2>
                  <span className="muted small">{period === "all" ? "All time" : getMonthLabel(monthKey)}</span>
                </div>
                <div className="category-breakdown">
                  {periodCategoryTotals.filter((item) => item.total > 0).slice(0, 5).map((item) => (
                    <div className="category-breakdown-row" key={item.category}>
                      <div className="category-breakdown-top">
                        <span>{item.category}</span>
                        <strong>{formatCurrency(item.total)}</strong>
                      </div>
                      <div className="bar">
                        <div
                          className="bar-fill"
                          style={{ width: `${(item.total / categoryMax) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {periodCategoryTotals.every((item) => item.total === 0) && (
                    <p className="muted">No spending in this period.</p>
                  )}
                </div>
              </article>
            </section>

            <div className="dashboard-grid">
              <ExpenseForm
                onAddExpense={handleAddExpense}
                recentExpenses={expenses
                  .slice()
                  .sort((a, b) =>
                    b.date.localeCompare(a.date) ||
                    String(b.id).localeCompare(String(a.id), "en", { numeric: true })
                  )}
              />
              <ExpenseList {...listProps} />
            </div>
          </>
        )}

        {view === "transactions" && <ExpenseList {...listProps} />}

        {view === "categories" && (
          <CategoriesView
            expenses={expenses}
            categoryBudgets={categoryBudgets}
            monthSpent={monthByCategory}
            monthLabel={getCurrentMonthLabel()}
            onSaveBudget={handleSaveCategoryBudget}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {view === "settings" && (
          <SettingsView
            count={expenses.length}
            storageError={storageError}
            onExport={handleExportBackup}
            onImport={handleImportBackup}
            onClearAll={() => setShowClearConfirm(true)}
          />
        )}
      </main>

      {/* ---------- Modals ---------- */}
      {editTarget && (
        <EditExpenseModal
          expense={editTarget}
          onSave={handleUpdateExpense}
          onCancel={() => setEditTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete expense?"
          message={`"${deleteTarget.name}" (${formatCurrency(deleteTarget.amount)}) will be permanently removed. This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {showClearConfirm && (
        <ConfirmDialog
          title="Clear all expenses?"
          message={`All ${expenses.length} saved ${expenses.length === 1 ? "expense" : "expenses"} will be permanently deleted. Your budgets are kept. This cannot be undone.`}
          confirmLabel="Clear all"
          onConfirm={confirmClearAll}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}

      {importPayload && (
        <ConfirmDialog
          title="Restore backup?"
          message={`This backup contains ${importPayload.expenses.length} ${importPayload.expenses.length === 1 ? "expense" : "expenses"}. Restoring it replaces all current expenses and budgets.`}
          confirmLabel="Restore"
          onConfirm={confirmImport}
          onCancel={() => setImportPayload(null)}
        />
      )}

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status" aria-live="polite">
          {notice.text}
        </div>
      )}
      <button
        type="button"
        className="mobile-add-btn"
        onClick={handleAddClick}
        aria-label="Add expense"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}