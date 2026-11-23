export default function SettingsView({ count, storageError, onClearAll }) {
  return (
    <section className="card settings-card">
      <div className="card-header">
        <h2>Settings</h2>
      </div>

      <div className="settings-row">
        <div>
          <h3>Saved data</h3>
          <p className="muted">
            Your expenses are stored in this browser using localStorage. You currently
            have {count} saved {count === 1 ? "expense" : "expenses"}.
          </p>
          {storageError && (
            <p className="storage-error" role="alert">{storageError}</p>
          )}
        </div>
        <button className="btn btn-danger" onClick={onClearAll} disabled={count === 0}>
          Clear all expenses
        </button>
      </div>
    </section>
  );
}