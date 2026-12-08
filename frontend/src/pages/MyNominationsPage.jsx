import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';

export default function MyNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/nominations/me', {
        params: {
          status: status || undefined,
          page,
          limit: 10,
        },
      })
      .then((res) => {
        setNominations(res.data.data);
        setPagination(res.data.pagination);
      })
      .finally(() => setLoading(false));
  }, [status, page]);

  const copyId = (id) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1600);
  };

  return (
    <div className="wrap section-pad">
      <div className="section-header">
        <div>
          <h1 className="section-title">My Nominations</h1>
          <p className="section-subtitle">
            Track submission status, Nomination IDs, and jury remarks.
          </p>
        </div>
        <Link to="/nominate" className="btn btn-gold">
          New Nomination
        </Link>
      </div>

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Filter nominations by status">
          {[
            { label: 'All', value: '' },
            { label: 'Pending', value: 'Pending' },
            { label: 'Accepted', value: 'Accepted' },
            { label: 'Rejected', value: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              className={`segmented-btn ${status === tab.value ? 'active' : ''}`}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading your nominations...</p>
      ) : nominations.length === 0 ? (
        <div className="form-panel">
          <p style={{ margin: '0 0 1rem', color: 'var(--muted)' }}>
            You have not submitted any nominations{status ? ` with status "${status}"` : ''} yet.
          </p>
          <Link to="/nominate" className="btn btn-primary btn-sm">
            Submit a nomination
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nomination ID</th>
                <th>Award Category</th>
                <th>Nominee</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Admin Remarks</th>
              </tr>
            </thead>
            <tbody>
              {nominations.map((nom) => (
                <tr key={nom._id}>
                  <td className="tabular" style={{ fontWeight: 700 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span>{nom.nominationId}</span>
                      <button
                        type="button"
                        onClick={() => copyId(nom.nominationId)}
                        title="Copy Nomination ID"
                        aria-label={`Copy ${nom.nominationId}`}
                        style={{
                          background: 'transparent',
                          border: 0,
                          padding: '2px',
                          cursor: 'pointer',
                          color: 'var(--subtle)',
                        }}
                      >
                        {copiedId === nom.nominationId ? <Check size={14} color="#067647" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </td>
                  <td>{nom.awardCategory?.title || '—'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{nom.nomineeName}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                      {nom.nominateFor === 'self' ? 'Self' : 'Someone else'} · Age {nom.ageGroup}
                    </div>
                  </td>
                  <td className="tabular">
                    {new Date(nom.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <StatusBadge status={nom.status} />
                  </td>
                  <td style={{ color: 'var(--muted)', maxWidth: '280px' }}>
                    {nom.adminRemarks || 'Awaiting review'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
