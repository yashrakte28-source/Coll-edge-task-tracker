import React, { useState, useEffect } from 'react';
import { api } from './api';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [view, setView] = useState(token ? 'tasks' : 'login');
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', subject: 'General', status: 'pending', priority: 'medium' });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.getTasks(token);
      setTasks(res.data || []);
      setMessage('');
    } catch (err) {
      setMessage(err.message);
      if (err.message.includes('authorized') || err.message.includes('token')) {
        logout();
      }
    }
    setLoading(false);
  };

  const handleAuth = async (e, isRegister) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    try {
      const res = isRegister ? await api.register(data) : await api.login(data);
      const t = res.data.token;
      localStorage.setItem('token', t);
      setToken(t);
      setView('tasks');
      setMessage('');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || form.title.trim().length < 2) {
      setMessage('Title must be at least 2 characters');
      return;
    }
    try {
      if (editingId) {
        await api.updateTask(editingId, form, token);
      } else {
        await api.createTask(form, token);
      }
      setForm({ title: '', description: '', subject: 'General', status: 'pending', priority: 'medium' });
      setEditingId(null);
      fetchTasks();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.deleteTask(id, token);
      fetchTasks();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleEdit = (task) => {
    setForm({ 
      title: task.title, 
      description: task.description || '', 
      subject: task.subject || 'General', 
      status: task.status, 
      priority: task.priority 
    });
    setEditingId(task._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setView('login');
    setTasks([]);
    setMessage('');
  };

  if (view === 'login') {
    return (
      <div className="container">
        <div className="auth-box">
          <h1>Task Tracker</h1>
          <AuthForm onSubmit={(e) => handleAuth(e, false)} buttonText="Login" />
          <p>Don't have an account? <button className="link" onClick={() => { setView('register'); setMessage(''); }}>Register</button></p>
          {message && <p className="error">{message}</p>}
        </div>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="container">
        <div className="auth-box">
          <h1>Task Tracker</h1>
          <AuthForm onSubmit={(e) => handleAuth(e, true)} buttonText="Register" isRegister />
          <p>Already have an account? <button className="link" onClick={() => { setView('login'); setMessage(''); }}>Login</button></p>
          {message && <p className="error">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>Task Tracker</h1>
        <button onClick={logout} className="btn-secondary">Logout</button>
      </header>
      {message && <p className="error">{message}</p>}
      
      <form onSubmit={handleTaskSubmit} className="task-form">
        <h2>{editingId ? 'Edit Task' : 'Add New Task'}</h2>
        <input 
          placeholder="Task Title *" 
          value={form.title} 
          onChange={(e) => setForm({...form, title: e.target.value})} 
          required 
          minLength={2}
        />
        <textarea 
          placeholder="Description" 
          value={form.description} 
          onChange={(e) => setForm({...form, description: e.target.value})} 
          rows={3}
        />
        <input 
          placeholder="Subject" 
          value={form.subject} 
          onChange={(e) => setForm({...form, subject: e.target.value})} 
        />
        <div className="row">
          <select value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="form-actions">
          <button type="submit">{editingId ? 'Update Task' : 'Add Task'}</button>
          {editingId && (
            <button type="button" onClick={() => { 
              setEditingId(null); 
              setForm({ title: '', description: '', status: 'pending', priority: 'medium' }); 
            }} className="btn-secondary">Cancel</button>
          )}
        </div>
      </form>

      <div className="task-list">
        <h2>My Tasks ({tasks.length})</h2>
        {loading ? <p className="center">Loading tasks...</p> : tasks.length === 0 ? (
          <p className="center empty">No tasks yet. Add one above!</p>
        ) : (
          tasks.map(task => (
            <div key={task._id} className={`task-card ${task.priority}`}>
              <div className="task-header">
                <h3>{task.title}</h3>
                <div className="badges">
                  <span className={`badge status-${task.status}`}>{task.status}</span>
                  <span className={`badge priority-${task.priority}`}>{task.priority}</span>
                </div>
              </div>
              {task.description && <p className="desc">{task.description}</p>}
              {task.subject && task.subject !== 'General' && <p className="subject">Subject: {task.subject}</p>}
              <div className="task-actions">
                <button onClick={() => handleEdit(task)}>Edit</button>
                <button onClick={() => handleDelete(task._id)} className="btn-danger">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AuthForm({ onSubmit, buttonText, isRegister }) {
  return (
    <form onSubmit={onSubmit}>
      {isRegister && <input name="name" placeholder="Full Name" required />}
      <input name="email" type="email" placeholder="Email Address" required />
      <input name="password" type="password" placeholder="Password" required minLength={6} />
      {isRegister && <input name="role" type="hidden" value="user" />}
      <button type="submit">{buttonText}</button>
    </form>
  );
}

export default App;
