import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

interface Overview {
  total_tasks: number;
  tasks_by_status: Array<{ status: string; count: number }>;
  tasks_by_priority: Array<{ priority: string; count: number }>;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);

  useEffect(() => {
    api.get('/analytics/overview').then((response) => setOverview(response.data));
  }, []);

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Dashboard</h1>
          <p>Welcome, {user?.full_name || user?.email}</p>
        </div>
        <div>
          <Link to="/tasks"><button>Tasks</button></Link>
          <Link to="/analytics" style={{ marginLeft: 8 }}><button>Analytics</button></Link>
          <Link to="/profile" style={{ marginLeft: 8 }}><button>Profile</button></Link>
          <button onClick={logout} style={{ marginLeft: 8 }}>Logout</button>
        </div>
      </header>
      <section>
        <h2>Task Overview</h2>
        {overview ? (
          <div>
            <p>Total tasks: {overview.total_tasks}</p>
            <div>
              <h3>Status</h3>
              <ul>
                {overview.tasks_by_status.map((item) => (
                  <li key={item.status}>{item.status}: {item.count}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Priority</h3>
              <ul>
                {overview.tasks_by_priority.map((item) => (
                  <li key={item.priority}>{item.priority}: {item.count}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p>Loading overview...</p>
        )}
      </section>
    </div>
  );
}
