import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .get('/admin/users', {
          params: {
            role: 'user',
            search: search.trim() || undefined,
            page,
            limit: 10,
          },
        })
        .then((res) => {
          setUsers(res.data.data);
          setPagination(res.data.pagination);
        })
        .finally(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [search, page]);

  const openUserDetails = async (userId) => {
    const res = await api.get(`/admin/users/${userId}`);
    setDetail(res.data.data);
  };

  return (
    <div className="wrap section-pad">
      <div className="section-header">
        <div>
          <h1 className="section-title">User Management</h1>
          <p className="section-subtitle">
            View registered customer accounts and their submitted nominations.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="search"
            className="input"
            placeholder="Search users by name, email, or mobile..."
            aria-label="Search registered users"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading users...</p>
      ) : users.length === 0 ? (
        <div className="form-panel">
          <p style={{ margin: 0, color: 'var(--muted)' }}>No users found.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Joined</th>
                <th>Nominations</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.mobile || '—'}</td>
                  <td className="tabular">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="tabular">{u.nominationCount} / 2</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openUserDetails(u._id)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      {detail && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" data-lenis-prevent>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1.25rem',
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>{detail.user.name}</h2>
                <div style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
                  {detail.user.email} · {detail.user.mobile || 'No mobile'}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setDetail(null)}
              >
                Close
              </button>
            </div>

            <h3 style={{ marginBottom: '0.75rem' }}>
              Submitted Nominations ({detail.nominations.length})
            </h3>

            {detail.nominations.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>This user has not submitted any nominations.</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                {detail.nominations.map((nom) => (
                  <div
                    key={nom._id}
                    style={{
                      background: 'var(--surface)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <strong className="tabular">{nom.nominationId}</strong>
                      <StatusBadge status={nom.status} />
                    </div>
                    <div style={{ fontWeight: 600 }}>{nom.awardCategory?.title}</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                      Nominee: {nom.nomineeName} (Age {nom.ageGroup})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
