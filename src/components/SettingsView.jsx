export default function SettingsView({
  count,
  storageError,
  onExport,
  onImport,
  onClearAll,
}) {
  function handleImport(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onImport(file);
  }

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
        <div className="settings-actions">
          <button className="btn btn-outline" onClick={onExport} disabled={count === 0}>
            Export backup
          </button>
          <label className="btn btn-outline settings-import">
            Import backup
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
            />
          </label>
          <button className="btn btn-danger" onClick={onClearAll} disabled={count === 0}>
            Clear all expenses
          </button>
        </div>
      </div>
    </section>
  );
}