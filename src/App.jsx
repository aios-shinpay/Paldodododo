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
} from "./utils/helpers";

const STORAGE_KEY = "paldododo-expenses";
const BUDGET_KEY = "paldododo-budget";
const CATEGORY_BUDGETS_KEY = "paldododo-category-budgets";

// Runs once when the app starts: load saved expenses
function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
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

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budget, setBudget] = useState(loadBudget);
  const [categoryBudgets, setCategoryBudgets] = useState(loadCategoryBudgets);
  const [view, setView] = useState("dashboard");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [notice, setNotice] = useState(null);

  // Modal state: which item is waiting for a decision (null = modal closed)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // ---------- Persist to localStorage ----------
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(BUDGET_KEY, String(budget));
  }, [budget]);

  useEffect(() => {
    localStorage.setItem(CATEGORY_BUDGETS_KEY, JSON.stringify(categoryBudgets));
  }, [categoryBudgets]);

  // Hide the feedback message after 3 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  // ---------- Calculations (recomputed on every render) ----------
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const count = expenses.length;
  const average = count > 0 ? total / count : 0;
  const highest =
    count > 0
      ? expenses.reduce((max, e) => (e.amount > max.amount ? e : max), expenses[0])
      : null;

  // This month's spending: overall and per category
  const monthKey = getCurrentMonthKey();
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
  const visibleExpenses = expenses
    .filter((e) => categoryFilter === "All" || e.category === categoryFilter)
    .filter((e) => e.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) =>
      sort === "newest"
        ? b.date.localeCompare(a.date) || b.id - a.id
        : a.date.localeCompare(b.date) || a.id - b.id
    );

  // ---------- Budget warnings for toasts ----------
  // Takes the expense list AFTER a change and builds the message to show
  function withBudgetWarnings(text, nextExpenses, category, touchesThisMonth) {
    if (!touchesThisMonth) return { type: "success", text };

    const month = getMonthSpending(nextExpenses, monthKey);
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
        expense.date.startsWith(monthKey)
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
      original.date.startsWith(monthKey) || updated.date.startsWith(monthKey);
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
    onEdit: setEditTarget,
    onDelete: handleDeleteClick,
  };

  return (
    <div className="app">
      <Sidebar view={view} onNavigate={setView} />

      <main className="main">
        <Header onAddClick={handleAddClick} />

        {view === "dashboard" && (
          <>
            <section className="summary-grid">
              <SummaryCard
                title="Total Expenses"
                value={formatCurrency(total)}
                subtitle="All recorded spending"
                highlight
              />
              <SummaryCard
                title="Transactions"
                value={count}
                subtitle={count === 1 ? "1 expense recorded" : `${count} expenses recorded`}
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
              monthLabel={getCurrentMonthLabel()}
              categoryAlerts={categoryAlerts}
              onSave={handleSaveBudget}
            />

            <div className="dashboard-grid">
              <ExpenseForm onAddExpense={handleAddExpense} />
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
          <SettingsView count={count} onClearAll={() => setShowClearConfirm(true)} />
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
          message={`All ${count} saved ${count === 1 ? "expense" : "expenses"} will be permanently deleted. Your budgets are kept. This cannot be undone.`}
          confirmLabel="Clear all"
          onConfirm={confirmClearAll}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status">
          {notice.text}
        </div>
      )}
    </div>
  );
}