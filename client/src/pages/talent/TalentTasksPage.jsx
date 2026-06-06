import { useEffect, useState } from 'react';
import TalentSidebar from '../../components/talent/TalentSidebar';
import MyTasksList from '../../components/talent/MyTasksList';
import AvailableTasksList from '../../components/talent/AvailableTasksList';
import { fetchAvailableTasks, fetchMyTasks } from '../../api/talent';

const TalentTasksPage = () => {
  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks]               = useState([]);
  const [error, setError]                   = useState(null);

  const loadAll = async () => {
    try {
      const [av, my] = await Promise.all([fetchAvailableTasks(), fetchMyTasks()]);
      setAvailableTasks(av.data);
      setMyTasks(my.data);
    } catch {
      setError('Failed to load tasks');
    }
  };

  // eslint-disable-next-line
  useEffect(() => { loadAll(); }, []);

  return (
    <div className="flex min-h-screen" style={{ background: '#050505' }}>
      <TalentSidebar />

      <main className="ml-[220px] flex-1 px-8 py-8" style={{ maxWidth: 'calc(100vw - 220px)' }}>

        <div className="mb-7 page-section">
          <h1 className="text-[22px] font-semibold tracking-tight"
            style={{ color: '#F0F0F0', fontFamily: 'Poppins, sans-serif' }}>
            My Tasks
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: '#6B7280' }}>
            Manage your claimed tasks and submit your work.
          </p>
        </div>

        {error && (
          <p className="text-[13px] mb-4 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        <section className="mb-7 page-section">
          <div className="flex items-center gap-2.5 mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em]"
              style={{ color: '#4B5563', fontFamily: 'Inter, sans-serif' }}>
              Claimed &amp; Submitted
            </h2>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#6B7280',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              {myTasks.length}
            </span>
          </div>
          <MyTasksList tasks={myTasks} onRefresh={loadAll} />
        </section>

        <section className="mb-7 page-section">
          <div className="flex items-center gap-2.5 mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em]"
              style={{ color: '#4B5563', fontFamily: 'Inter, sans-serif' }}>
              Available Tasks
            </h2>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#6B7280',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              {availableTasks.length}
            </span>
          </div>
          <AvailableTasksList tasks={availableTasks} onClaimed={loadAll} />
        </section>
      </main>
    </div>
  );
};

export default TalentTasksPage;
