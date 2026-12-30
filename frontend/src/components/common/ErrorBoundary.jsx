import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error(error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="state state--page">
        <h1>This page stopped working</h1>
        <p>Reload to start it again. Your saved data is not affected.</p>
        <button type="button" className="button button--primary" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}
