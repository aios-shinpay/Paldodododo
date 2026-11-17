export default function SummaryCard({ title, value, subtitle, highlight = false }) {
  return (
    <div className={`card summary-card ${highlight ? "highlight" : ""}`}>
      <p className="summary-title">{title}</p>
      <p className="summary-value">{value}</p>
      <p className="summary-subtitle">{subtitle}</p>
    </div>
  );
}