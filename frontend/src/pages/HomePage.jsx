import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import CategoryEmblem from '../components/CategoryEmblem';
import GlassCard from '../components/GlassCard';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const gridRef = useRef(null);

  const [awards, setAwards] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('true');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !heroRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero-animate', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || loading || awards.length === 0 || !gridRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.award-card-anim', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);

    return () => ctx.revert();
  }, [loading, awards]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const timer = setTimeout(() => {
      api
        .get('/awards', {
          params: {
            search: search.trim() || undefined,
            isActive: statusFilter,
            page,
            limit: 6,
          },
        })
        .then((res) => {
          if (!active) return;
          setAwards(res.data.data);
          setPagination(res.data.pagination);
        })
        .catch(() => {
          if (!active) return;
          setError('Unable to load award categories right now.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, statusFilter, page]);

  const handleNominate = (awardId) => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/nominate?category=${awardId}` } } });
      return;
    }
    navigate(`/nominate?category=${awardId}`);
  };

  return (
    <>
      <section className="hero-band" ref={heroRef}>
        <div className="wrap">
          <h1 className="hero-title hero-animate">OCAI Awards 2026</h1>
          <p className="hero-lead hero-animate">
            Nominate builders, young changemakers, artists, and community leaders shaping 2026.
            Submit nominations across up to two distinct categories and track jury review live.
          </p>
          <div className="hero-actions hero-animate">
            <a href="#award-categories" className="btn btn-gold">
              Explore Categories <ArrowRight size={17} />
            </a>
            {user && user.role === 'user' ? (
              <Link to="/my-nominations" className="btn btn-hero-ghost">
                My Nominations
              </Link>
            ) : !user ? (
              <Link to="/register" className="btn btn-hero-ghost">
                Create Account
              </Link>
            ) : (
              <Link to="/admin" className="btn btn-hero-ghost">
                Open Admin Console
              </Link>
            )}
          </div>

          <div className="hero-bento hero-animate">
            <GlassCard className="bento-tile">
              <Layers size={20} color="#0071E3" />
              <h2 className="bento-title">Two-Category Allowance</h2>
              <p className="bento-desc">
                Each registered account can nominate in up to 2 distinct award categories with automatic duplicate protection.
              </p>
            </GlassCard>

            <GlassCard className="bento-tile">
              <ShieldCheck size={20} color="#067647" />
              <h2 className="bento-title">Youth Guardian Verification</h2>
              <p className="bento-desc">
                Nominees aged 8–17 automatically display parent or legal guardian verification fields on the form.
              </p>
            </GlassCard>

            <GlassCard className="bento-tile">
              <Sparkles size={20} color="#0F172A" />
              <h2 className="bento-title">Instant Nomination ID</h2>
              <p className="bento-desc">
                Every submission receives a unique <span className="tabular">OCAI-2026</span> tracking code and real-time review status.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      <section id="award-categories" className="wrap section-pad">
        <div className="section-header">
          <div>
            <h2 className="section-title">Award Categories</h2>
            <p className="section-subtitle">
              Review eligibility criteria for each category and submit a nomination for yourself or someone else.
            </p>
          </div>

          <div className="segmented" role="tablist" aria-label="Filter award status">
            {[
              { label: 'Open', value: 'true' },
              { label: 'All', value: 'all' },
              { label: 'Closed', value: 'false' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.value}
                className={`segmented-btn ${statusFilter === tab.value ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="search"
              className="input"
              placeholder="Search categories or eligibility..."
              aria-label="Search award categories"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {error && <div className="alert-banner error">{error}</div>}

        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading award categories...</p>
        ) : awards.length === 0 ? (
          <div className="form-panel">
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              No award categories match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="awards-grid" ref={gridRef}>
            {awards.map((award) => (
              <GlassCard
                key={award._id}
                className={`award-card award-card-anim ${!award.isActive ? 'inactive' : ''}`}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <CategoryEmblem title={award.title} />
                    <StatusBadge status={award.isActive ? 'Open' : 'Closed'} />
                  </div>
                  <h3 className="award-card-title">{award.title}</h3>
                  <p className="award-card-desc">{award.description}</p>
                  <div className="award-eligibility">
                    <strong>Eligibility Criteria</strong>
                    {award.eligibilityCriteria}
                  </div>
                </div>

                <div>
                  {user?.role === 'admin' ? (
                    <Link to="/admin/awards" className="btn btn-secondary" style={{ width: '100%' }}>
                      Edit in Admin
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      disabled={!award.isActive}
                      onClick={() => handleNominate(award._id)}
                    >
                      {award.isActive ? (
                        <>
                          Nominate Now <ArrowRight size={16} />
                        </>
                      ) : (
                        'Nominations Closed'
                      )}
                    </button>
                  )}
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </section>
    </>
  );
}
