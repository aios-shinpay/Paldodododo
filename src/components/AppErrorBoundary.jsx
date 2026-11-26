import React from "react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Paldododo could not render:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="app-error" role="alert">
        <div className="card app-error-card">
          <div className="brand app-error-brand">
            <div className="brand-logo">₱</div>
            <span className="brand-text">Paldododo</span>
          </div>
          <h1>Something went wrong</h1>
          <p className="muted">
            The app could not finish loading. Reload it and try again.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload app
          </button>
        </div>
      </main>
    );
  }
}
