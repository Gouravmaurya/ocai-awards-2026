import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';

export default function AdminNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [awards, setAwards] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [awardCategory, setAwardCategory] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Accepted');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    api.get('/awards', { params: { isActive: 'all', limit: 50 } }).then((res) => {
      setAwards(res.data.data || []);
    });
  }, []);

  const fetchNominations = () => {
    setLoading(true);
    api
      .get('/admin/nominations', {
        params: {
          search: search.trim() || undefined,
          status: status || undefined,
          awardCategory: awardCategory || undefined,
          ageGroup: ageGroup || undefined,
          page,
          limit: 10,
        },
      })
      .then((res) => {
        setNominations(res.data.data);
        setPagination(res.data.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchNominations, 180);
    return () => clearTimeout(timer);
  }, [search, status, awardCategory, ageGroup, page]);

  const openModal = (nom) => {
    setSelected(nom);
    setReviewStatus(nom.status);
    setRemarks(nom.adminRemarks || '');
    setFeedback('');
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback('');
    try {
      const res = await api.patch(`/admin/nominations/${selected._id}/status`, {
        status: reviewStatus,
        adminRemarks: remarks,
      });
      const updated = res.data.data;
      setNominations((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
      setSelected(null);
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="wrap section-pad">
      <div className="section-header">
        <div>
          <h1 className="section-title">Nomination Management</h1>
          <p className="section-subtitle">
            Search, filter, inspect nominee profiles, and record Accept/Reject decisions.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="search"
            className="input"
            placeholder="Search by ID, nominee name, email..."
            aria-label="Search nominations"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '150px' }}
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '180px' }}
          aria-label="Filter by category"
          value={awardCategory}
          onChange={(e) => {
            setAwardCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {awards.map((a) => (
            <option key={a._id} value={a._id}>
              {a.title}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '140px' }}
          aria-label="Filter by age group"
          value={ageGroup}
          onChange={(e) => {
            setAgeGroup(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Ages</option>
          <option value="8-17">8–17</option>
          <option value="18-25">18–25</option>
          <option value="26-40">26–40</option>
          <option value="41+">41+</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading nominations...</p>
      ) : nominations.length === 0 ? (
        <div className="form-panel">
          <p style={{ margin: 0, color: 'var(--muted)' }}>No nominations match your filters.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nomination ID</th>
                <th>Nominee</th>
                <th>Award Category</th>
                <th>Submitted By</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {nominations.map((nom) => (
                <tr key={nom._id}>
                  <td className="tabular" style={{ fontWeight: 700 }}>
                    {nom.nominationId}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{nom.nomineeName}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                      {nom.email} · Age {nom.ageGroup}
                    </div>
                  </td>
                  <td>{nom.awardCategory?.title || '—'}</td>
                  <td>
                    <div>{nom.submittedBy?.name || '—'}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                      {nom.submittedBy?.email}
                    </div>
                  </td>
                  <td className="tabular">{new Date(nom.createdAt).toLocaleDateString()}</td>
                  <td>
                    <StatusBadge status={nom.status} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openModal(nom)}
                    >
                      Inspect &amp; Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" data-lenis-prevent>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>{selected.nomineeName}</h2>
                <div className="tabular" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                  {selected.nominationId} · {selected.awardCategory?.title}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
              <div>
                <strong>Nomination Type:</strong>{' '}
                {selected.nominateFor === 'self' ? 'Self-nomination' : 'Nominated by someone'}
              </div>
              <div>
                <strong>Age Group:</strong> {selected.ageGroup}
              </div>
              <div>
                <strong>Contact:</strong> {selected.email} · {selected.mobile}
              </div>
              <div>
                <strong>Social Media:</strong>{' '}
                <a
                  href={selected.socialMediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent)', textDecoration: 'underline' }}
                >
                  {selected.socialMediaUrl}
                </a>
              </div>
              <div>
                <strong>Biography:</strong>
                <p style={{ margin: '0.35rem 0 0', color: 'var(--muted)' }}>{selected.biography}</p>
              </div>
            </div>

            {selected.guardian && (
              <div className="guardian-box" style={{ marginBottom: '1.5rem' }}>
                <strong>Parent / Legal Guardian (Age 8–17)</strong>
                <div style={{ marginTop: '0.4rem', fontSize: '0.92rem' }}>
                  {selected.guardian.name} ({selected.guardian.relationship})
                  <br />
                  {selected.guardian.email} · {selected.guardian.mobile}
                </div>
              </div>
            )}

            {feedback && <div className="alert-banner error">{feedback}</div>}

            <form onSubmit={handleStatusUpdate} className="form-grid">
              <div className="form-group full">
                <label htmlFor="review-status" className="form-label">
                  Decision Status
                </label>
                <select
                  id="review-status"
                  className="select"
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="form-group full">
                <label htmlFor="admin-remarks" className="form-label">
                  Admin Remarks
                </label>
                <textarea
                  id="admin-remarks"
                  className="textarea"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional jury notes or reason for acceptance/rejection..."
                />
              </div>

              <div className="form-group full" style={{ flexDirection: 'row', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Decision'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
