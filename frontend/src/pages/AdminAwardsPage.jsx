import { useEffect, useState } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import GlassCard from '../components/GlassCard';

export default function AdminAwardsPage() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    eligibilityCriteria: '',
    isActive: true,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAwards = () => {
    setLoading(true);
    api
      .get('/awards', { params: { isActive: 'all', limit: 50 } })
      .then((res) => setAwards(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAwards();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', description: '', eligibilityCriteria: '', isActive: true });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (award) => {
    setEditing(award);
    setForm({
      title: award.title,
      description: award.description,
      eligibilityCriteria: award.eligibilityCriteria,
      isActive: award.isActive,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const res = await api.patch(`/admin/awards/${editing._id}`, form);
        setAwards((prev) => prev.map((a) => (a._id === editing._id ? res.data.data : a)));
      } else {
        const res = await api.post('/admin/awards', form);
        setAwards((prev) => [res.data.data, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save award category.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (award) => {
    const res = await api.patch(`/admin/awards/${award._id}`, {
      isActive: !award.isActive,
    });
    setAwards((prev) => prev.map((a) => (a._id === award._id ? res.data.data : a)));
  };

  return (
    <div className="wrap section-pad">
      <div className="section-header">
        <div>
          <h1 className="section-title">Award Category Management</h1>
          <p className="section-subtitle">
            Create categories, update eligibility criteria, and activate or deactivate nominations.
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={openCreate}>
          Create Category
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading categories...</p>
      ) : (
        <div className="awards-grid">
          {awards.map((award) => (
            <GlassCard key={award._id} className={`award-card ${!award.isActive ? 'inactive' : ''}`}>
              <div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <StatusBadge status={award.isActive ? 'Active' : 'Inactive'} />
                </div>
                <h2 className="award-card-title">{award.title}</h2>
                <p className="award-card-desc">{award.description}</p>
                <div className="award-eligibility">
                  <strong>Eligibility</strong>
                  {award.eligibilityCriteria}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEdit(award)}
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${award.isActive ? 'btn-danger' : 'btn-success'}`}
                  onClick={() => toggleActive(award)}
                >
                  {award.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" data-lenis-prevent>
            <h2 style={{ marginTop: 0 }}>
              {editing ? 'Edit Award Category' : 'Create Award Category'}
            </h2>

            {error && <div className="alert-banner error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group full">
                <label htmlFor="award-title" className="form-label">
                  Category title
                </label>
                <input
                  id="award-title"
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group full">
                <label htmlFor="award-desc" className="form-label">
                  Description
                </label>
                <textarea
                  id="award-desc"
                  className="textarea"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group full">
                <label htmlFor="award-elig" className="form-label">
                  Eligibility criteria
                </label>
                <textarea
                  id="award-elig"
                  className="textarea"
                  value={form.eligibilityCriteria}
                  onChange={(e) => setForm((p) => ({ ...p, eligibilityCriteria: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group full">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  />
                  <span>Active (open for customer nominations)</span>
                </label>
              </div>

              <div className="form-group full" style={{ flexDirection: 'row', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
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
