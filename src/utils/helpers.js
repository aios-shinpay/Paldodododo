export const CATEGORIES = [
  "Food",
  "Transportation",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Others",
];

// 1500 -> "₱1,500.00"
export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}

// Filipino greeting based on the hour of the day
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Magandang Umaga";
  if (hour >= 12 && hour < 14) return "Magandang Tanghali";
  if (hour >= 14 && hour < 18) return "Magandang Hapon";
  return "Magandang Gabi";
}

// Today as "YYYY-MM-DD" in LOCAL time (works with <input type="date">)
export function getTodayString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// "2026-11-17" -> "Nov 17, 2026"
export function formatDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getCurrentMonthKey() {
  return getTodayString().slice(0, 7);
}

export function getCurrentMonthLabel() {
  return new Date().toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });
}

export function getMonthKeyOffset(offset) {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function getMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });
}

// ---------- Shared validation ----------

// Used by BOTH the add form and the edit modal
export function validateExpense({ name, amount, category, date }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Expense name is required.";
  } else if (name.trim().length > 50) {
    errors.name = "Name must be 50 characters or less.";
  }

  const number = Number(amount);
  if (String(amount).trim() === "") {
    errors.amount = "Amount is required.";
  } else if (Number.isNaN(number) || number <= 0) {
    errors.amount = "Enter an amount greater than ₱0.";
  } else if (number > 10000000) {
    errors.amount = "Amount is too large.";
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = "Please choose a category.";
  }

  if (!date) {
    errors.date = "Date is required.";
  } else if (!isValidDateString(date)) {
    errors.date = "Enter a valid date.";
  } else if (date > getTodayString()) {
    errors.date = "Date cannot be in the future.";
  }

  return errors;
}

export function isValidDateString(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

// Turns raw form values (strings) into a clean expense object
export function cleanExpense({ name, amount, category, date }) {
  return {
    name: name.trim(),
    amount: Math.round(Number(amount) * 100) / 100,
    category,
    date,
  };
}

export function createExpenseId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function normalizeStoredExpense(expense) {
  if (!expense || typeof expense !== "object") return null;

  const name = typeof expense.name === "string" ? expense.name.trim() : "";
  const amount = Number(expense.amount);
  const category = CATEGORIES.includes(expense.category) ? expense.category : "";
  const date = typeof expense.date === "string" ? expense.date : "";

  if (
    !name ||
    name.length > 50 ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 10000000 ||
    !category ||
    !isValidDateString(date) ||
    date > getTodayString()
  ) {
    return null;
  }

  return {
    id: expense.id ?? createExpenseId(),
    name,
    amount: Math.round(amount * 100) / 100,
    category,
    date,
  };
}

// Returns "" if valid, otherwise an error message
export function validateBudgetAmount(value) {
  const number = Number(value);
  if (String(value).trim() === "" || !Number.isFinite(number) || number <= 0) {
    return "Enter a budget greater than ₱0.";
  }
  if (number > 100000000) {
    return "Budget is too large.";
  }
  return "";
}

export function getBudgetStatus(spent, limit) {
  if (!limit || limit <= 0) return "none";
  if (spent > limit) return "over";
  if (spent / limit >= 0.8) return "near";
  return "safe";
}

export function getBudgetPercent(spent, limit) {
  return limit > 0 ? Math.round((spent / limit) * 100) : 0;
}


export function getMonthSpending(expenses, monthKey) {
  return expenses
    .filter((e) => e.date.startsWith(monthKey))
    .reduce(
      (result, e) => {
        result.total += e.amount;
        result.byCategory[e.category] = (result.byCategory[e.category] || 0) + e.amount;
        return result;
      },
      { total: 0, byCategory: {} }
    );
}