import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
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

interface Comment {
  id: number;
  content: string;
  author_id: number;
  created_at: string;
}

interface Attachment {
  id: number;
  filename: string;
  content_type: string;
  uploaded_at: string;
}

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editedComment, setEditedComment] = useState('');
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');

  useEffect(() => {
    if (!id) return;
    api.get(`/tasks/${id}`)
      .then((response) => {
        const data = response.data;
        setTask(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setStatus(data.status);
        setPriority(data.priority);
      })
      .catch(() => setError('Task not found or permission denied.'));
    api.get(`/comments/tasks/${id}`)
      .then((response) => setComments(response.data))
      .catch(() => setComments([]));
    api.get(`/files/tasks/${id}`)
      .then((response) => setAttachments(response.data))
      .catch(() => setAttachments([]));
  }, [id]);

  const handleTaskSave = async () => {
    if (!id) return;
    try {
      const response = await api.put(`/tasks/${id}`, { title, description, status, priority });
      setTask(response.data);
      setIsEditing(false);
    } catch {
      setError('Unable to save task.');
    }
  };

  const handleTaskDelete = async () => {
    if (!id) return;
    if (!window.confirm('Delete this task?')) {
      return;
    }
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/tasks');
    } catch {
      setError('Unable to delete task.');
    }
  };

  const handleCommentEdit = (commentId: number, currentContent: string) => {
    setEditingCommentId(commentId);
    setEditedComment(currentContent);
  };

  const handleCommentUpdate = async (commentId: number) => {
    try {
      const response = await api.put(`/comments/${commentId}`, { content: editedComment });
      setComments((current) => current.map((comment) => (comment.id === commentId ? response.data : comment)));
      setEditingCommentId(null);
      setEditedComment('');
    } catch {
      setError('Unable to update comment.');
    }
  };

  const handleCommentDelete = async (commentId: number) => {
    if (!window.confirm('Delete this comment?')) {
      return;
    }
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((current) => current.filter((comment) => comment.id !== commentId));
    } catch {
      setError('Unable to delete comment.');
    }
  };

  const handleFileDelete = async (fileId: number) => {
    if (!window.confirm('Delete this attachment?')) {
      return;
    }
    try {
      await api.delete(`/files/${fileId}`);
      setAttachments((current) => current.filter((attachment) => attachment.id !== fileId));
    } catch {
      setError('Unable to delete attachment.');
    }
  };

  const handleCommentSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!id || !newComment.trim()) {
      return;
    }
    try {
      const response = await api.post(`/comments/tasks/${id}`, { content: newComment });
      setComments((current) => [...current, response.data]);
      setNewComment('');
    } catch {
      setError('Unable to submit comment.');
    }
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Task Detail</h1>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <ThemeToggle />
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <button onClick={() => navigate('/tasks')} style={{ marginBottom: 16 }}>
        Back to tasks
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {task ? (
        <>
          <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: 16, marginBottom: 24 }}>
            {isEditing ? (
              <>
                <label>Title</label>
                <input value={title} onChange={(event) => setTitle(event.target.value)} />
                <label>Description</label>
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
                <label>Status</label>
                <select value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <label>Priority</label>
                <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button type="button" onClick={handleTaskSave}>Save</button>
                <button type="button" onClick={() => setIsEditing(false)} style={{ marginLeft: 8 }}>Cancel</button>
              </>
            ) : (
              <>
                <h2>{task.title}</h2>
                <p>{task.description}</p>
                <p>Status: {task.status}</p>
                <p>Priority: {task.priority}</p>
                <button type="button" onClick={() => setIsEditing(true)}>Edit task</button>
                <button type="button" onClick={handleTaskDelete} style={{ marginLeft: 8 }}>Delete task</button>
              </>
            )}
          </div>
          <section>
            <h2>Attachments</h2>
            {attachments.length === 0 ? (
              <p>No attachments yet.</p>
            ) : (
              attachments.map((attachment) => (
                <div key={attachment.id} style={{ border: '1px solid #e5e7eb', padding: 12, borderRadius: 8, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p>{attachment.filename}</p>
                    
                  </div>
                  <button onClick={() => handleFileDelete(attachment.id)} style={{ backgroundColor: '#ef4444', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
                </div>
              ))
            )}
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const input = document.getElementById('file-upload') as HTMLInputElement | null;
                if (!id || !input?.files?.length) {
                  return;
                }
                const formData = new FormData();
                Array.from(input.files).forEach((file) => formData.append('files', file));
                try {
                  const response = await api.post(`/files/tasks/${id}/upload`, formData);
                  setAttachments((current) => [...current, ...response.data]);
                  if (input) input.value = '';
                } catch {
                  setError('Unable to upload attachments.');
                }
              }}
              style={{ marginTop: 16 }}
            >
              <label>Upload attachment</label>
              <input id="file-upload" type="file" multiple />
              <button type="submit">Upload</button>
            </form>
          </section>
          <section style={{ marginTop: 32 }}>
            <h2>Comments</h2>
            {comments.length === 0 ? (
              <p>No comments yet.</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} style={{ border: '1px solid #e5e7eb', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                  {editingCommentId === comment.id ? (
                    <>
                      <textarea value={editedComment} onChange={(event) => setEditedComment(event.target.value)} rows={3} style={{ width: '100%' }} />
                      <div style={{ marginTop: 8 }}>
                        <button type="button" onClick={() => handleCommentUpdate(comment.id)}>Save</button>
                        <button type="button" onClick={() => setEditingCommentId(null)} style={{ marginLeft: 8 }}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ marginBottom: 8 }}>
                        <ReactMarkdown>{comment.content}</ReactMarkdown>
                      </div>
                      <small>Commented at {new Date(comment.created_at).toLocaleString()}</small>
                      {user?.id === comment.author_id && (
                        <div style={{ marginTop: 8 }}>
                          <button type="button" onClick={() => handleCommentEdit(comment.id, comment.content)}>Edit</button>
                          <button type="button" onClick={() => handleCommentDelete(comment.id)} style={{ marginLeft: 8 }}>Delete</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
            <form onSubmit={handleCommentSubmit} style={{ marginTop: 16 }}>
              <label>New comment</label>
              <textarea value={newComment} onChange={(event) => setNewComment(event.target.value)} rows={3} required />
              <button type="submit">Add comment</button>
            </form>
          </section>
        </>
      ) : (
        !error && <p>Loading task...</p>
      )}
    </div>
  );
}
