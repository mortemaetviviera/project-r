import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[Lycoris ErrorBoundary]', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('lycoris_'))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            backgroundColor: 'var(--color-bg-deep, #030811)',
            color: 'var(--color-text-light, #f2f2f2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '2rem',
            gap: '1rem',
          }}
        >
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>
            Waduh, ada error nih luv
          </h1>
          <p
            style={{
              maxWidth: '460px',
              fontSize: '0.95rem',
              lineHeight: 1.6,
              color: 'var(--color-text-muted, #94A3B8)',
              margin: 0,
            }}
          >
            Coba muat ulang halaman dulu. Kalau masih mentok, reset progres lokal yang tersimpan di browser ini.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            <button type="button" onClick={this.handleReload} className="btn btn-primary">
              Muat Ulang
            </button>
            <button type="button" onClick={this.handleResetAndReload} className="btn btn-secondary">
              Reset Data &amp; Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
