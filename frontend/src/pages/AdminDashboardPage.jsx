import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data.data))
      .catch(() => setError('Unable to load dashboard statistics.'))
      .finally(() => setLoading(false));
  }, []);

  const total = stats?.totalNominations || 0;
  const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="wrap section-pad">
      <div className="section-header">
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="section-subtitle">
            Overview of OCAI Awards 2026 registrations, nominations, and category status.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/admin/nominations" className="btn btn-primary">
            Review Nominations
          </Link>
          <Link to="/admin/awards" className="btn btn-secondary">
            Manage Awards
          </Link>
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading statistics...</p>
      ) : stats ? (
        <>
          <div className="stat-strip">
            <div className="stat-cell">
              <div className="stat-label">Registered Users</div>
              <div className="stat-value">{stats.totalUsers}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-label">Total Nominations</div>
              <div className="stat-value">{stats.totalNominations}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-label">Pending</div>
              <div className="stat-value" style={{ color: 'var(--warning)' }}>
                {stats.pendingNominations}
              </div>
            </div>
            <div className="stat-cell">
              <div className="stat-label">Accepted</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                {stats.acceptedNominations}
              </div>
            </div>
            <div className="stat-cell">
              <div className="stat-label">Rejected</div>
              <div className="stat-value" style={{ color: 'var(--alert)' }}>
                {stats.rejectedNominations}
              </div>
            </div>
          </div>

          <div className="status-bar-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1.05rem' }}>Review Pipeline Breakdown</strong>
              <span className="tabular" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {total} total submissions
              </span>
            </div>
            <div className="status-bar-track" role="img" aria-label="Nomination status distribution">
              <div
                style={{
                  width: `${pct(stats.acceptedNominations)}%`,
                  background: 'var(--success)',
                }}
              />
              <div
                style={{
                  width: `${pct(stats.pendingNominations)}%`,
                  background: 'var(--blue)',
                }}
              />
              <div
                style={{
                  width: `${pct(stats.rejectedNominations)}%`,
                  background: 'var(--alert)',
                }}
              />
            </div>
            <div className="status-bar-legend tabular">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--success)' }} />
                Accepted: {stats.acceptedNominations} ({pct(stats.acceptedNominations)}%)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--blue)' }} />
                Pending: {stats.pendingNominations} ({pct(stats.pendingNominations)}%)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--alert)' }} />
                Rejected: {stats.rejectedNominations} ({pct(stats.rejectedNominations)}%)
              </span>
            </div>
          </div>

          <div className="awards-grid">
            <div className="award-card">
              <div>
                <h2 className="award-card-title" style={{ marginBottom: '0.5rem' }}>Nomination Management</h2>
                <p className="award-card-desc">
                  Inspect nominee biographies, guardian records for minors, and record jury decisions.
                </p>
              </div>
              <Link to="/admin/nominations" className="btn btn-secondary btn-sm">
                Open Nominations
              </Link>
            </div>

            <div className="award-card">
              <div>
                <h2 className="award-card-title" style={{ marginBottom: '0.5rem' }}>Award Categories</h2>
                <p className="award-card-desc">
                  {stats.activeAwards} active of {stats.totalAwards} total categories. Create, edit,
                  or toggle category availability.
                </p>
              </div>
              <Link to="/admin/awards" className="btn btn-secondary btn-sm">
                Manage Categories
              </Link>
            </div>

            <div className="award-card">
              <div>
                <h2 className="award-card-title" style={{ marginBottom: '0.5rem' }}>Registered Users</h2>
                <p className="award-card-desc">
                  View registered accounts and inspect each user&apos;s submitted nominations.
                </p>
              </div>
              <Link to="/admin/users" className="btn btn-secondary btn-sm">
                View Users
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
