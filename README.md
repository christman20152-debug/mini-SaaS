import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AuditLogs({ user, apiBase }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadAuditLogs();
  }, [page]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiBase}/audit?limit=20&skip=${page * 20}`);
      setLogs(res.data.data.logs);
      setTotal(res.data.data.total);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user?.permissions?.canViewAudit && user?.role !== 'admin') {
    return <div className="page"><p>You don't have permission to view audit logs.</p></div>;
  }

  return (
    <div className="page">
      <h1>Audit Logs (Immutable)</h1>
      <p className="subtitle">SOC 2 compliant event tracking. Records cannot be deleted or modified.</p>
      
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="audit-table">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Status</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td>{log.userId}</td>
                    <td>{log.action}</td>
                    <td>{log.resourceType || 'N/A'}</td>
                    <td className={`status-${log.status}`}>{log.status}</td>
                    <td>{log.sourceIP || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
              Previous
            </button>
            <span>Page {page + 1} of {Math.ceil(total / 20)}</span>
            <button onClick={() => setPage(page + 1)} disabled={(page + 1) * 20 >= total}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default AuditLogs;
