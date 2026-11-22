import { CATEGORIES, getTodayString } from "../utils/helpers";

// The 4 expense inputs, shared by the add form and the edit modal.
// idPrefix keeps element ids unique when both are on the page.
export default function ExpenseFields({
  values,
  errors,
  onChange,
  idPrefix,
  autoFocusName = false,
}) {
  return (
    <>
      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Expense name</label>
        <input
          id={`${idPrefix}-name`}
          className={`input ${errors.name ? "invalid" : ""}`}
          type="text"
          placeholder="e.g. Jollibee lunch"
          value={values.name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
          data-autofocus={autoFocusName ? "true" : undefined}
          onChange={(e) => onChange("name", e.target.value)}
        />
        {errors.name && <span className="error-text" id={`${idPrefix}-name-error`}>{errors.name}</span>}
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-amount`}>Amount (₱)</label>
        <input
          id={`${idPrefix}-amount`}
          className={`input ${errors.amount ? "invalid" : ""}`}
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={values.amount}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? `${idPrefix}-amount-error` : undefined}
          onChange={(e) => onChange("amount", e.target.value)}
        />
        {errors.amount && <span className="error-text" id={`${idPrefix}-amount-error`}>{errors.amount}</span>}
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-category`}>Category</label>
        <select
          id={`${idPrefix}-category`}
          className={`input ${errors.category ? "invalid" : ""}`}
          value={values.category}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? `${idPrefix}-category-error` : undefined}
          onChange={(e) => onChange("category", e.target.value)}
        >
          <option value="">Select a category</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && <span className="error-text" id={`${idPrefix}-category-error`}>{errors.category}</span>}
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-date`}>Date</label>
        <input
          id={`${idPrefix}-date`}
          className={`input ${errors.date ? "invalid" : ""}`}
          type="date"
          max={getTodayString()}
          value={values.date}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? `${idPrefix}-date-error` : undefined}
          onChange={(e) => onChange("date", e.target.value)}
        />
        {errors.date && <span className="error-text" id={`${idPrefix}-date-error`}>{errors.date}</span>}
      </div>
    </>
  );
}