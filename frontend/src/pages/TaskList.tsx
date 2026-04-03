import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
}

export default function TaskList() {
  const { logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const limit = 10;

  const fetchTasks = async (pageNum = 0) => {
    setLoading(true);
    try {
      const params: any = { skip: pageNum * limit, limit };
      if (search) params.search = search;
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (sortBy) {
        params.sort_by = sortBy;
        params.sort_order = sortOrder;
      }
      const response = await api.get('/tasks', { params });
      setTasks(response.data);
      setTotalCount(response.data.length < limit ? pageNum * limit + response.data.length : (pageNum + 1) * limit);
      setPage(pageNum);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(0);
  }, [search, status, priority, sortBy, sortOrder]);

  const handleSearch = () => {
    setPage(0);
    fetchTasks(0);
  };

  const handleDelete = (taskId: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      api.delete(`/tasks/${taskId}`)
        .then(() => {
          setTasks(tasks.filter(t => t.id !== taskId));
        })
        .catch((error) => console.error('Error deleting task:', error));
    }
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Tasks</h1>
          <nav style={{ display: 'inline-flex', gap: 8 }}>

          </nav>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link to="/"><button>Dashboard</button></Link>
          <Link to="/profile"><button>Profile</button></Link>
          <Link to="/analytics"><button>Analytics</button></Link>
          <Link to="/tasks/create"><button>Create task</button></Link>
          <Link to="/tasks/bulk"><button>Bulk create</button></Link>
          <ThemeToggle />
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
          <option value="">All Status</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(0); }}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="">No Sort</option>
          <option value="title">By Title</option>
          <option value="due_date">By Due Date</option>
          <option value="created_at">By Created</option>
        </select>
        {sortBy && (
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        )}
        <button onClick={handleSearch}>Search</button>
      </div>

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks found. Create one to get started.</p>
      ) : (
        <>
          <div>
            {tasks.map((task) => (
              <div key={task.id} style={{ border: '1px solid #d1d5db', padding: 16, marginBottom: 12, borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to={`/tasks/${task.id}`} style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <p>Status: {task.status} | Priority: {task.priority}</p>
                </Link>
                <button onClick={() => handleDelete(task.id)} style={{ backgroundColor: '#ef4444', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Delete
                </button>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button onClick={() => fetchTasks(page - 1)} disabled={page === 0}>Previous</button>
            <span>Page {page + 1}</span>
            <button onClick={() => fetchTasks(page + 1)} disabled={tasks.length < limit}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
