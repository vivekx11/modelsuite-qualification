import { useEffect, useState } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import { fetchTalents } from '../../api/tasks';

/* ── Avatar gradient ── */
const AVATAR_COLORS = [
  'linear-gradient(135deg,#3B82F6,#2563EB)',
  'linear-gradient(135deg,#8B5CF6,#7C3AED)',
  'linear-gradient(135deg,#10B981,#059669)',
  'linear-gradient(135deg,#F59E0B,#D97706)',
];
const getAvatarGradient = (name = '') =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const AdminTalentsPage = () => {
  const [talents, setTalents] = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTalents()
      .then(({ data }) => setTalents(data))
      .catch(() => alert('Failed to load talents'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = talents.filter((t) =>
    !search ||
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.email?.toLowerCase().includes(search.toLowerCase())
  );

  const thCls = 'text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.7px] border-b whitespace-nowrap'
    + ' ' + 'text-text-faint border-border';
  const tdCls = 'px-5 py-4 border-b border-border align-middle';

  return (
    <div className="flex min-h-screen" style={{ background: '#050505' }}>
      <Sidebar />

      <main className="ml-[240px] flex-1 px-8 py-8" style={{ maxWidth: 'calc(100vw - 240px)' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-7 page-section">
          <div>
            <h1 className="font-display text-[22px] font-semibold tracking-tight"
              style={{ color: '#F0F0F0', fontFamily: 'Poppins, sans-serif' }}>
              Talents
            </h1>
            <p className="mt-0.5 text-[13px]" style={{ color: '#6B7280' }}>
              All registered talent accounts on the platform.
            </p>
          </div>

          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#4B5563' }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8.5" cy="8.5" r="5.5"/>
                <path d="M17 17l-4-4"/>
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search talents…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input-glass"
              style={{ minWidth: '200px', paddingLeft: '32px' }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6 page-section" style={{ maxWidth: '400px' }}>
          {[
            { label: 'Total Talents', value: talents.length,  color: '#E5E2E1' },
            { label: 'Filtered',      value: filtered.length, color: '#60A5FA' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card stat-card-default">
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] mb-3"
                style={{ color: '#4B5563', fontFamily: 'Inter, sans-serif' }}>
                {label}
              </span>
              <span className="block text-[32px] font-bold leading-none"
                style={{ color, fontFamily: 'Poppins, sans-serif' }}>
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="tasks-container page-section">
          <div className="table-header-bar">
            <h2 className="text-[15px] font-semibold"
              style={{ color: '#E5E2E1', fontFamily: 'Poppins, sans-serif' }}>
              All Talents
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.06)',
                color: '#6B7280',
                border: '1px solid rgba(255,255,255,0.09)',
                fontFamily: 'Inter, sans-serif',
              }}>
              {filtered.length} {filtered.length === 1 ? 'talent' : 'talents'}
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[13px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-[13px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
              No talents found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ fontSize: '13.5px' }}>
                <thead>
                  <tr>
                    <th className={thCls}>Name</th>
                    <th className={thCls}>Email</th>
                    <th className={thCls}>Role</th>
                    <th className={thCls}>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((talent, i) => (
                    <tr key={talent._id}
                      className="table-row table-row-animate"
                      style={{ animationDelay: `${i * 0.04}s` }}>

                      <td className="table-td">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                            style={{
                              width: '30px', height: '30px', borderRadius: '50%',
                              background: getAvatarGradient(talent.name || ''),
                            }}>
                            {talent.name?.[0]?.toUpperCase()}
                          </div>
                          <span style={{ color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
                            {talent.name}
                          </span>
                        </div>
                      </td>

                      <td className="table-td" style={{ color: '#6B7280' }}>
                        {talent.email}
                      </td>

                      <td className="table-td">
                        <span className="inline-block px-2.5 py-[3px] rounded-full text-[11.5px] font-medium status-badge-Claimed"
                          style={{ fontFamily: 'Inter, sans-serif' }}>
                          {talent.role}
                        </span>
                      </td>

                      <td className="table-td" style={{ color: '#4B5563', fontSize: '12.5px' }}>
                        {talent.createdAt
                          ? new Date(talent.createdAt).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric',
                            })
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminTalentsPage;
