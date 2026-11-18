import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SummaryCard from "./components/SummaryCard";
import BudgetCard from "./components/BudgetCard";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import CategoriesView from "./components/CategoriesView";
import SettingsView from "./components/SettingsView";
import {
  formatCurrency,
  getCurrentMonthKey,
  getCurrentMonthLabel,
} from "./utils/helpers";

const STORAGE_KEY = "paldododo-expenses";
const BUDGET_KEY = "paldododo-budget";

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

export default function App() {
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budget, setBudget] = useState(loadBudget);
  const [view, setView] = useState("dashboard");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [notice, setNotice] = useState(null);

  // Save to localStorage every time expenses change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  // Save the budget every time it changes
  useEffect(() => {
    localStorage.setItem(BUDGET_KEY, String(budget));
  }, [budget]);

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

  // Spending for the current month only (dates look like "2026-11-17")
  const monthKey = getCurrentMonthKey();
  const monthSpent = expenses
    .filter((e) => e.date.startsWith(monthKey))
    .reduce((sum, e) => sum + e.amount, 0);

  // ---------- Filter -> search -> sort ----------
  const visibleExpenses = expenses
    .filter((e) => categoryFilter === "All" || e.category === categoryFilter)
    .filter((e) => e.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) =>
      sort === "newest"
        ? b.date.localeCompare(a.date) || b.id - a.id
        : a.date.localeCompare(b.date) || a.id - b.id
    );

  // ---------- Handlers ----------
  function handleAddExpense(expense) {
    setExpenses((prev) => [expense, ...prev]);

    // Default feedback, upgraded to a warning if the budget is nearly used up
    let message = { type: "success", text: `"${expense.name}" was added.` };

    if (budget > 0 && expense.date.startsWith(monthKey)) {
      const newSpent = monthSpent + expense.amount;
      if (newSpent > budget) {
        message = {
          type: "danger",
          text: `"${expense.name}" added. You're over budget by ${formatCurrency(newSpent - budget)}.`,
        };
      } else if (newSpent >= budget * 0.8) {
        message = {
          type: "warning",
          text: `"${expense.name}" added. You've used ${Math.round((newSpent / budget) * 100)}% of your budget.`,
        };
      }
    }

    setNotice(message);
  }

  function handleDeleteExpense(id) {
    const target = expenses.find((e) => e.id === id);
    if (!target) return;
    const confirmed = window.confirm(`Delete "${target.name}"? This cannot be undone.`);
    if (!confirmed) return;
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setNotice({ type: "danger", text: `"${target.name}" was deleted.` });
  }

  function handleClearAll() {
    const confirmed = window.confirm("Delete ALL expenses? This cannot be undone.");
    if (!confirmed) return;
    setExpenses([]);
    setNotice({ type: "danger", text: "All expenses were cleared." });
  }

  function handleSaveBudget(amount) {
    setBudget(amount);
    setNotice(
      amount > 0
        ? { type: "success", text: `Monthly budget set to ${formatCurrency(amount)}.` }
        : { type: "danger", text: "Monthly budget removed." }
    );
  }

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
    onDelete: handleDeleteExpense,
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
          <CategoriesView expenses={expenses} onSelectCategory={handleSelectCategory} />
        )}

        {view === "settings" && (
          <SettingsView count={count} onClearAll={handleClearAll} />
        )}
      </main>

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status">
          {notice.text}
        </div>
      )}
    </div>
  );
}