import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

interface TaskInput {
  title: string;
  description: string;
  status: string;
  priority: string;
}

const initialTask: TaskInput = { title: '', description: '', status: 'todo', priority: 'medium' };

export default function BulkCreate() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<TaskInput[]>([{ ...initialTask }]);
  const [error, setError] = useState('');

  const handleChange = (index: number, field: keyof TaskInput, value: string) => {
    setTasks((current) => current.map((task, idx) => idx === index ? { ...task, [field]: value } : task));
  };

  const handleAddTask = () => {
    setTasks((current) => [...current, { ...initialTask }]);
  };

  const handleRemoveTask = (index: number) => {
    setTasks((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await api.post('/tasks/bulk/', tasks); // trailing slash to match backend route
      navigate('/tasks');
    } catch {
      setError('Unable to create tasks. Please verify input values.');
    }
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Bulk Create Tasks</h1>
          <p>{user?.full_name || user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/"><button>Dashboard</button></Link>
          <Link to="/tasks"><button>Tasks</button></Link>
          <Link to="/analytics"><button>Analytics</button></Link>
          <ThemeToggle />
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <form onSubmit={handleSubmit}>
        {tasks.map((task, index) => (
          <div key={index} style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 8, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Task {index + 1}</h2>
              {tasks.length > 1 && (
                <button type="button" onClick={() => handleRemoveTask(index)} style={{ color: 'red' }}>
                  Remove
                </button>
              )}
            </div>
            <label>Title</label>
            <input value={task.title} onChange={(event) => handleChange(index, 'title', event.target.value)} required />
            <label>Description</label>
            <textarea value={task.description} onChange={(event) => handleChange(index, 'description', event.target.value)} rows={3} />
            <label>Status</label>
            <select value={task.status} onChange={(event) => handleChange(index, 'status', event.target.value)}>
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <label>Priority</label>
            <select value={task.priority} onChange={(event) => handleChange(index, 'priority', event.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        ))}
        <button type="button" onClick={handleAddTask} style={{ marginBottom: 16 }}>
          Add Task
        </button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit">Create Tasks</button>
      </form>
    </div>
  );
}
