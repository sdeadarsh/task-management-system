import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

interface Overview {
  total_tasks: number;
  tasks_by_status: Array<{ status: string; count: number }>;
  tasks_by_priority: Array<{ priority: string; count: number }>;
}

interface PerformanceData {
  completed: number;
  in_progress: number;
  todo: number;
}

interface TrendData {
  date: string;
  count: number;
}

const BarChart = ({ data, title }: { data: Array<{ label: string; value: number }>; title: string }) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ marginBottom: 30 }}>
      <h3>{title}</h3>
      {data.map(item => (
        <div key={item.label} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>
          <div style={{ backgroundColor: '#e5e7eb', borderRadius: 4, height: 20, overflow: 'hidden' }}>
            <div style={{
              backgroundColor: '#3b82f6',
              height: '100%',
              width: `${(item.value / maxValue) * 100}%`,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const { user, logout } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [trends, setTrends] = useState<TrendData[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview').then(r => setOverview(r.data)),
      api.get('/analytics/user-performance').then(r => setPerformance(r.data)),
      api.get('/analytics/trends').then(r => setTrends(r.data))
    ]).catch(console.error);
  }, []);

  const handleExportCSV = () => {
    api.get('/analytics/export-csv', { responseType: 'blob' })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'tasks.csv');
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
      })
      .catch(console.error);
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Analytics</h1>
          <p>{user?.full_name || user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            onClick={handleExportCSV} 
            disabled={!overview || overview.total_tasks === 0}
            style={{ 
              backgroundColor: (!overview || overview.total_tasks === 0) ? '#9ca3af' : '#10b981',
              cursor: (!overview || overview.total_tasks === 0) ? 'not-allowed' : 'pointer'
            }}
          >
            Export CSV
          </button>
          <Link to="/tasks"><button>Tasks</button></Link>
          <Link to="/"><button>Dashboard</button></Link>
          <ThemeToggle />
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section>
        {overview ? (
          <>
            <div style={{ backgroundColor: '#f3f4f6', padding: 20, borderRadius: 8, marginBottom: 30 }}>
              <h2>Total Tasks: {overview.total_tasks}</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
              <BarChart
                data={overview.tasks_by_status.map(s => ({ label: s.status, value: s.count }))}
                title="Tasks by Status"
              />
              <BarChart
                data={overview.tasks_by_priority.map(p => ({ label: p.priority, value: p.count }))}
                title="Tasks by Priority"
              />
            </div>

            {performance && (
              <BarChart
                data={[
                  { label: 'Completed', value: performance.completed },
                  { label: 'In Progress', value: performance.in_progress },
                  { label: 'Todo', value: performance.todo }
                ]}
                title="Your Performance"
              />
            )}

            {trends && trends.length > 0 && (
              <div style={{ marginTop: 30 }}>
                <h3>Task Trends (Last 7 Days)</h3>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 200 }}>
                  {trends.map(t => {
                    const maxCount = Math.max(...trends.map(x => x.count), 1);
                    return (
                      <div key={t.date} style={{ textAlign: 'center', flex: 1 }}>
                        <div style={{
                          backgroundColor: '#6366f1',
                          height: `${(t.count / maxCount) * 180}px`,
                          borderRadius: 4,
                          marginBottom: 10
                        }} />
                        <small>{t.date}</small>
                        <div><small>{t.count}</small></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <p>Loading analytics...</p>
        )}
      </section>
    </div>
  );
}
