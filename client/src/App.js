import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState({ total: 0, solved: 0, attempted: 0, todo: 0 });
  const [formData, setFormData] = useState({
    cf_id: '',
    title: '',
    difficulty: 1000,
    status: 'todo',
    link: '',
    tags: ''
  });
  const [loading, setLoading] = useState(false);
  const [cfHandle, setCfHandle] = useState('');
  const [cfUser, setCfUser] = useState(null);

  // Fetch problems on mount
  useEffect(() => {
    fetchProblems();
    fetchStats();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/problems`);
      setProblems(response.data);
    } catch (error) {
      console.error('Error fetching problems:', error);
      alert('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'difficulty' ? parseInt(value) : value
    });
  };

  const handleAddProblem = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter problem title');
      return;
    }

    try {
      await axios.post(`${API_URL}/problems`, formData);
      setFormData({
        cf_id: '',
        title: '',
        difficulty: 1000,
        status: 'todo',
        link: '',
        tags: ''
      });
      fetchProblems();
      fetchStats();
    } catch (error) {
      console.error('Error adding problem:', error);
      alert('Failed to add problem');
    }
  };

  const handleDeleteProblem = async (id) => {
    if (window.confirm('Are you sure you want to delete this problem?')) {
      try {
        await axios.delete(`${API_URL}/problems/${id}`);
        fetchProblems();
        fetchStats();
      } catch (error) {
        console.error('Error deleting problem:', error);
        alert('Failed to delete problem');
      }
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const problem = problems.find(p => p.id === id);
      await axios.put(`${API_URL}/problems/${id}`, {
        ...problem,
        status: newStatus
      });
      fetchProblems();
      fetchStats();
    } catch (error) {
      console.error('Error updating problem:', error);
    }
  };

  const fetchCFUser = async () => {
    if (!cfHandle.trim()) {
      alert('Please enter a Codeforces handle');
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/cf-user/${cfHandle}`);
      setCfUser(response.data);
    } catch (error) {
      console.error('Error fetching CF user:', error);
      alert('Codeforces user not found');
    }
  };

  const getDifficultyColor = (difficulty) => {
    if (difficulty < 1000) return '#90EE90';
    if (difficulty < 1500) return '#87CEEB';
    if (difficulty < 2000) return '#FFD700');
    if (difficulty < 2500) return '#FF8C00';
    return '#FF6B6B';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'solved': return '#90EE90';
      case 'attempted': return '#FFD700';
      case 'todo': return '#D3D3D3';
      default: return '#999';
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎯 Codeforces Problem Tracker</h1>
        <p>Track your competitive programming journey</p>
      </header>

      <div className="container">
        {/* Statistics */}
        <div className="stats-container">
          <div className="stat-card">
            <h3>Total</h3>
            <p className="stat-number">{stats.total}</p>
          </div>
          <div className="stat-card solved">
            <h3>Solved ✓</h3>
            <p className="stat-number">{stats.solved}</p>
          </div>
          <div className="stat-card attempted">
            <h3>Attempted</h3>
            <p className="stat-number">{stats.attempted}</p>
          </div>
          <div className="stat-card todo">
            <h3>To-Do</h3>
            <p className="stat-number">{stats.todo}</p>
          </div>
        </div>

        {/* Add Problem Form */}
        <div className="form-container">
          <h2>Add New Problem</h2>
          <form onSubmit={handleAddProblem}>
            <input
              type="text"
              name="title"
              placeholder="Problem Title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
            <input
              type="number"
              name="difficulty"
              placeholder="Difficulty Rating"
              value={formData.difficulty}
              onChange={handleInputChange}
              min="500"
              max="3500"
              step="100"
            />
            <input
              type="url"
              name="link"
              placeholder="Problem Link (optional)"
              value={formData.link}
              onChange={handleInputChange}
            />
            <select name="status" value={formData.status} onChange={handleInputChange}>
              <option value="todo">To-Do</option>
              <option value="attempted">Attempted</option>
              <option value="solved">Solved</option>
            </select>
            <input
              type="text"
              name="tags"
              placeholder="Tags (comma-separated, optional)"
              value={formData.tags}
              onChange={handleInputChange}
            />
            <button type="submit">Add Problem</button>
          </form>
        </div>

        {/* CF User Stats */}
        <div className="cf-user-container">
          <h2>Codeforces User Stats</h2>
          <div className="cf-input">
            <input
              type="text"
              placeholder="Enter Codeforces handle"
              value={cfHandle}
              onChange={(e) => setCfHandle(e.target.value)}
            />
            <button onClick={fetchCFUser}>Fetch Stats</button>
          </div>
          {cfUser && (
            <div className="user-stats">
              <p><strong>Handle:</strong> {cfUser.handle}</p>
              <p><strong>Rating:</strong> {cfUser.rating || 'N/A'}</p>
              <p><strong>Max Rating:</strong> {cfUser.maxRating || 'N/A'}</p>
              <p><strong>Problems Solved:</strong> {cfUser.solvedCount || 0}</p>
            </div>
          )}
        </div>

        {/* Problems List */}
        <div className="problems-container">
          <h2>Problems ({problems.length})</h2>
          {loading ? (
            <p className="loading">Loading problems...</p>
          ) : problems.length === 0 ? (
            <p className="empty">No problems tracked yet. Add one to get started!</p>
          ) : (
            <div className="problems-list">
              {problems.map((problem) => (
                <div key={problem.id} className="problem-card">
                  <div className="problem-header">
                    <h3>{problem.title}</h3>
                    <span
                      className="difficulty-badge"
                      style={{ backgroundColor: getDifficultyColor(problem.difficulty) }}
                    >
                      {problem.difficulty}
                    </span>
                  </div>
                  {problem.tags && <p className="tags">📌 {problem.tags}</p>}
                  {problem.link && (
                    <a href={problem.link} target="_blank" rel="noopener noreferrer" className="cf-link">
                      View on Codeforces →
                    </a>
                  )}
                  <div className="problem-actions">
                    <select
                      value={problem.status}
                      onChange={(e) => handleUpdateStatus(problem.id, e.target.value)}
                      className="status-select"
                      style={{ borderColor: getStatusColor(problem.status) }}
                    >
                      <option value="todo">To-Do</option>
                      <option value="attempted">Attempted</option>
                      <option value="solved">Solved ✓</option>
                    </select>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteProblem(problem.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
