import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CategoryEmblem from '../components/CategoryEmblem';

export default function NominatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedCategory = searchParams.get('category') || '';

  const [awards, setAwards] = useState([]);
  const [myCount, setMyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const [form, setForm] = useState({
    nominateFor: 'someone',
    awardCategory: preselectedCategory,
    nomineeName: '',
    ageGroup: '18-25',
    mobile: '',
    email: '',
    socialMediaUrl: '',
    biography: '',
    guardian: {
      name: '',
      relationship: '',
      mobile: '',
      email: '',
    },
  });

  useEffect(() => {
    Promise.all([
      api.get('/awards', { params: { isActive: 'true', limit: 50 } }),
      api.get('/nominations/me', { params: { limit: 10 } }),
    ])
      .then(([awardsRes, myRes]) => {
        const list = awardsRes.data.data || [];
        setAwards(list);
        setMyCount(myRes.data.pagination?.total || myRes.data.data?.length || 0);
        if (!preselectedCategory && list.length > 0) {
          setForm((prev) => ({ ...prev, awardCategory: prev.awardCategory || list[0]._id }));
        }
      })
      .catch(() => setError('Could not load nomination form data.'))
      .finally(() => setLoading(false));
  }, [preselectedCategory]);

  const selectedAward = awards.find((a) => a._id === form.awardCategory);

  const handleNominateForChange = (mode) => {
    if (mode === 'self' && user) {
      setForm((prev) => ({
        ...prev,
        nominateFor: 'self',
        nomineeName: user.name || '',
        email: user.email || '',
        mobile: user.mobile || prev.mobile,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        nominateFor: 'someone',
      }));
    }
  };

  const handleField = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGuardianField = (e) => {
    setForm((prev) => ({
      ...prev,
      guardian: { ...prev.guardian, [e.target.name]: e.target.value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.biography.trim().length < 20) {
      setError('Introduction / biography must be at least 20 characters.');
      return;
    }

    if (form.ageGroup === '8-17') {
      const g = form.guardian;
      if (!g.name.trim() || !g.relationship.trim() || !g.mobile.trim() || !g.email.trim()) {
        setError('Parent or legal guardian details are required for nominees aged 8–17.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        guardian: form.ageGroup === '8-17' ? form.guardian : undefined,
      };
      const res = await api.post('/nominations', payload);
      setSuccess(res.data.data);
      setMyCount((c) => c + 1);
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          'Failed to submit nomination.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="wrap section-pad">
        <p style={{ color: 'var(--muted)' }}>Loading nomination form...</p>
      </div>
    );
  }

  return (
    <div className="wrap section-pad">
      <div className="section-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="section-title">Submit a Nomination</h1>
          <p className="section-subtitle">
            You have used <strong className="tabular">{myCount} of 2</strong> allowed award categories.
          </p>
        </div>
        <Link to="/my-nominations" className="btn btn-secondary btn-sm">
          My Nominations
        </Link>
      </div>

      {success ? (
        <div className="form-panel" style={{ maxWidth: '720px' }}>
          <div className="alert-banner success">
            Nomination submitted! Your unique Nomination ID is{' '}
            <strong className="tabular">{success.nominationId}</strong>.
          </div>
          <p style={{ marginBottom: '1.5rem', color: 'var(--muted)' }}>
            Category: <strong>{success.awardCategory?.title}</strong> · Nominee:{' '}
            <strong>{success.nomineeName}</strong> · Status: <strong>{success.status}</strong>
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/my-nominations')}
            >
              View My Nominations
            </button>
            {myCount < 2 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSuccess(null);
                  setError('');
                }}
              >
                Submit Another Nomination
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="nominate-layout">
          <div className="form-panel">
            {myCount >= 2 && (
              <div className="alert-banner error">
                You have already submitted nominations in 2 distinct award categories (maximum allowed).
              </div>
            )}
            {error && <div className="alert-banner error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group full">
                <span className="form-label">Who are you nominating?</span>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      form.nominateFor === 'self' ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleNominateForChange('self')}
                  >
                    Nominate Myself
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      form.nominateFor === 'someone' ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleNominateForChange('someone')}
                  >
                    Nominate Someone Else
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="awardCategory" className="form-label">
                  Award category
                </label>
                <select
                  id="awardCategory"
                  name="awardCategory"
                  className="select"
                  value={form.awardCategory}
                  onChange={handleField}
                  required
                >
                  <option value="">Select an award category</option>
                  {awards.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="ageGroup" className="form-label">
                  Age group
                </label>
                <select
                  id="ageGroup"
                  name="ageGroup"
                  className="select"
                  value={form.ageGroup}
                  onChange={handleField}
                  required
                >
                  <option value="8-17">8–17 years (Guardian required)</option>
                  <option value="18-25">18–25 years</option>
                  <option value="26-40">26–40 years</option>
                  <option value="41+">41+ years</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="nomineeName" className="form-label">
                  Nominee full name
                </label>
                <input
                  id="nomineeName"
                  name="nomineeName"
                  className="input"
                  value={form.nomineeName}
                  onChange={handleField}
                  placeholder="Full legal name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Nominee email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={handleField}
                  placeholder="nominee@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="mobile" className="form-label">
                  Mobile number
                </label>
                <input
                  id="mobile"
                  name="mobile"
                  className="input"
                  value={form.mobile}
                  onChange={handleField}
                  placeholder="+91 9876543210"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="socialMediaUrl" className="form-label">
                  Social media profile URL
                </label>
                <input
                  id="socialMediaUrl"
                  name="socialMediaUrl"
                  type="url"
                  className="input"
                  value={form.socialMediaUrl}
                  onChange={handleField}
                  placeholder="https://linkedin.com/in/username"
                  required
                />
              </div>

              {form.ageGroup === '8-17' && (
                <div className="guardian-box">
                  <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.125rem' }}>
                    Parent / Legal Guardian Information
                  </h2>
                  <p style={{ margin: '0 0 1.15rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
                    Required for all nominees aged 8–17 years.
                  </p>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="guardian-name" className="form-label">
                        Guardian full name
                      </label>
                      <input
                        id="guardian-name"
                        name="name"
                        className="input"
                        style={{ background: 'var(--surface-card)' }}
                        value={form.guardian.name}
                        onChange={handleGuardianField}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="guardian-rel" className="form-label">
                        Relationship to nominee
                      </label>
                      <input
                        id="guardian-rel"
                        name="relationship"
                        className="input"
                        style={{ background: 'var(--surface-card)' }}
                        value={form.guardian.relationship}
                        onChange={handleGuardianField}
                        placeholder="Mother / Father / Legal Guardian"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="guardian-mobile" className="form-label">
                        Guardian mobile number
                      </label>
                      <input
                        id="guardian-mobile"
                        name="mobile"
                        className="input"
                        style={{ background: 'var(--surface-card)' }}
                        value={form.guardian.mobile}
                        onChange={handleGuardianField}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="guardian-email" className="form-label">
                        Guardian email address
                      </label>
                      <input
                        id="guardian-email"
                        name="email"
                        type="email"
                        className="input"
                        style={{ background: 'var(--surface-card)' }}
                        value={form.guardian.email}
                        onChange={handleGuardianField}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group full">
                <label htmlFor="biography" className="form-label">
                  Introduction &amp; short biography (min 20 characters)
                </label>
                <textarea
                  id="biography"
                  name="biography"
                  className="textarea"
                  value={form.biography}
                  onChange={handleField}
                  placeholder="Describe key achievements, community impact, and why this nominee deserves recognition in 2026."
                  required
                />
              </div>

              <div className="form-group full">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || myCount >= 2}
                >
                  {submitting ? 'Submitting Nomination...' : 'Submit Nomination'}
                </button>
              </div>
            </form>
          </div>

          <aside className="dossier-card" aria-label="Live nomination dossier preview">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontWeight: 700, color: '#D4A24C' }}>OCAI 2026 Dossier</span>
              <span className="tabular" style={{ fontSize: '0.85rem', color: 'var(--hero-muted)' }}>
                {myCount} / 2 used
              </span>
            </div>

            <h2 style={{ margin: '0.85rem 0 0.25rem', fontSize: '1.5rem', lineHeight: 1.2 }}>
              {form.nomineeName.trim() || 'Nominee Name'}
            </h2>
            <p style={{ margin: 0, color: 'var(--hero-muted)', fontSize: '0.9375rem' }}>
              {selectedAward ? selectedAward.title : 'Select an award category'}
            </p>

            {selectedAward && (
              <div
                style={{
                  marginTop: '1rem',
                  background: 'var(--hero-surface)',
                  padding: '0.9rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                }}
              >
                <CategoryEmblem title={selectedAward.title} />
                <div style={{ fontSize: '0.85rem', color: 'var(--hero-muted)' }}>
                  <strong style={{ color: 'var(--hero-ink)', display: 'block', marginBottom: '0.2rem' }}>
                    Eligibility
                  </strong>
                  {selectedAward.eligibilityCriteria}
                </div>
              </div>
            )}

            <div className="dossier-meta">
              <div>
                <span className="dossier-label">Nomination Type</span>
                <strong>{form.nominateFor === 'self' ? 'Self-nomination' : 'Nominating someone else'}</strong>
              </div>
              <div>
                <span className="dossier-label">Age Group</span>
                <strong className="tabular">
                  {form.ageGroup} years {form.ageGroup === '8-17' ? '(Guardian required)' : ''}
                </strong>
              </div>
              {form.ageGroup === '8-17' && (
                <div>
                  <span className="dossier-label">Guardian</span>
                  <strong>
                    {form.guardian.name.trim() || 'Pending guardian name'}
                    {form.guardian.relationship ? ` (${form.guardian.relationship})` : ''}
                  </strong>
                </div>
              )}
              <div>
                <span className="dossier-label">Biography Preview</span>
                <span style={{ color: 'var(--hero-muted)' }}>
                  {form.biography.trim()
                    ? form.biography.trim().slice(0, 140) + (form.biography.trim().length > 140 ? '…' : '')
                    : 'Your nominee introduction will appear here.'}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
