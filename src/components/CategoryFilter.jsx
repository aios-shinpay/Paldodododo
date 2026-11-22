import { CATEGORIES } from "../utils/helpers";

export default function CategoryFilter({ selected, onChange }) {
  const options = ["All", ...CATEGORIES];

  return (
    <div className="chips" role="group" aria-label="Filter by category">
      {options.map((option) => (
        <button
          key={option}
          className={`chip ${selected === option ? "active" : ""}`}
          onClick={() => onChange(option)}
          aria-pressed={selected === option}
        >
          {option}
        </button>
      ))}
    </div>
  );
}