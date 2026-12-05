import { Component } from 'react';

/* Catches render crashes so a single bad page can never blank the boutique.
   Shows the error plainly instead of a black screen. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Royalchy crash:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      // eslint-disable-next-line react/no-did-update-set-state
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="center-page">
          <div style={{ maxWidth: 560 }}>
            <span className="eyebrow">A thread came loose</span>
            <h2 className="h-section">
              Something <em>snagged</em>
            </h2>
            <p style={{ color: 'var(--muted)', marginBottom: 14 }}>
              The boutique hit an unexpected error. Your bag and account are safe.
            </p>
            <div className="err" style={{ textAlign: 'left', wordBreak: 'break-word' }}>
              {String(this.state.error?.message || this.state.error)}
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 18, flexWrap: 'wrap' }}>
              <button className="btn btn-gold" onClick={() => window.location.reload()}>
                Reload boutique
              </button>
              <a className="btn btn-outline" href="/">
                Back home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
