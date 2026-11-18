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