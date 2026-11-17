import { getGreeting } from "../utils/helpers";

export default function Header({ onAddClick }) {
  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="header">
      <div>
        <h1>{getGreeting()}!</h1>
        <p className="muted">Here's an overview of your spending.</p>
      </div>

      <div className="header-right">
        <span className="header-date">{today}</span>
        <button className="btn btn-primary" onClick={onAddClick}>
          + Add Expense
        </button>
      </div>
    </header>
  );
}