import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './App.css';
import { filterAndSortProblems, getDifficultyColor } from './problemUtils';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const EMPTY_STATS = { total: 0, solved: 0, attempted: 0, todo: 0 };
const EMPTY_FORM = {
  cf_id: '',
  title: '',
  difficulty: 1000,
  status: 'todo',
  link: '',
  tags: ''
};

function App() {
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cfHandle, setCfHandle] = useState('');
  const [cfUser, setCfUser] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created');

  const refreshData = async () => {
    setLoading(true);
    setError('');
    try {
      const [problemResponse, statsResponse] = await Promise.all([
        axios.get(`${API_URL}/problems`),
        axios.get(`${API_URL}/stats`)
      ]);
      setProblems(Array.isArray(problemResponse.data) ? problemResponse.data : []);
      setStats(statsResponse.data || EMPTY_STATS);
    } catch (requestError) {
      console.error('Error fetching tracker data:', requestError);
      setError('Could not load problems. Check the API connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const availableTags = useMemo(() => {
    const tags = problems.flatMap(problem => (problem.tags || '').split(','));
    return [...new Set(tags.map(tag => tag.trim()).filter(Boolean))].sort();
  }, [problems]);

  const visibleProblems = useMemo(
    () => filterAndSortProblems(problems, { search, status: statusFilter, tag: tagFilter, sortBy }),
    [problems, search, statusFilter, tagFilter, sortBy]
  );

  const handleInputChange = event => {
    const { name, value } = event.target;
    setFormData(current => ({
      ...current,
      [name]: name === 'difficulty' ? (value === '' ? '' : Number(value)) : value
    }));
  };

  const handleAddProblem = async event => {
    event.preventDefault();
    if (!formData.title.trim()) {
      setError('Please enter a problem title.');
      return;
    }
    try {
      await axios.post(`${API_URL}/problems`, {
        ...formData,
        title: formData.title.trim(),
        difficulty: Number(formData.difficulty) || 1
      });
      setFormData(EMPTY_FORM);
      await refreshData();
    } catch (requestError) {
      console.error('Error adding problem:', requestError);
      setError('Could not add the problem. It may already be tracked.');
    }
  };

  const handleDeleteProblem = async id => {
    if (!window.confirm('Are you sure you want to delete this problem?')) return;
    try {
      await axios.delete(`${API_URL}/problems/${id}`);
      await refreshData();
    } catch (requestError) {
      console.error('Error deleting problem:', requestError);
      setError('Could not delete the problem. Please try again.');
    }
  };

  const handleUpdateStatus = async (problem, status) => {
    try {
      await axios.put(`${API_URL}/problems/${problem.id}`, { ...problem, status });
      await refreshData();
    } catch (requestError) {
      console.error('Error updating problem:', requestError);
      setError('Could not update the problem status. Please try again.');
    }
  };

  const fetchCFUser = async event => {
    event.preventDefault();
    if (!cfHandle.trim()) {
      setError('Please enter a Codeforces handle.');
      return;
    }
    try {
      setError('');
      const response = await axios.get(`${API_URL}/cf-user/${encodeURIComponent(cfHandle.trim())}`);
      setCfUser(response.data);
    } catch (requestError) {
      console.error('Error fetching Codeforces user:', requestError);
      setError('Codeforces user not found or the Codeforces API is unavailable.');
    }
  };

  const getStatusColor = status => ({ solved: '#90EE90', attempted: '#FFD700', todo: '#D3D3D3' }[status] || '#999');

  return (
    <div className="app">
      <header className="header">
        <h1>🎯 Codeforces Problem Tracker</h1>
        <p>Track your competitive programming journey</p>
      </header>
      <div className="container">
        <div className="stats-container" aria-label="Problem statistics">
          {[
            ['Total', stats.total],
            ['Solved ✓', stats.solved],
            ['Attempted', stats.attempted],
            ['To-Do', stats.todo]
          ].map(([label, count]) => (
            <div className="stat-card" key={label}>
              <h3>{label}</h3><p className="stat-number">{count}</p>
            </div>
          ))}
        </div>

        <section className="form-container">
          <h2>Add New Problem</h2>
          <form onSubmit={handleAddProblem}>
            <input name="title" placeholder="Problem Title" value={formData.title} onChange={handleInputChange} required />
            <input type="number" name="cf_id" placeholder="Codeforces Problem ID (optional)" value={formData.cf_id} onChange={handleInputChange} />
            <input type="number" name="difficulty" placeholder="Difficulty Rating" value={formData.difficulty} onChange={handleInputChange} min="500" max="3500" step="100" />
            <input type="url" name="link" placeholder="Problem Link (optional)" value={formData.link} onChange={handleInputChange} />
            <select name="status" value={formData.status} onChange={handleInputChange} aria-label="New problem status">
              <option value="todo">To-Do</option><option value="attempted">Attempted</option><option value="solved">Solved</option>
            </select>
            <input name="tags" placeholder="Tags (comma-separated, optional)" value={formData.tags} onChange={handleInputChange} />
            <button type="submit">Add Problem</button>
          </form>
        </section>

        <section className="cf-user-container">
          <h2>Codeforces User Stats</h2>
          <form className="cf-input" onSubmit={fetchCFUser}>
            <input aria-label="Codeforces handle" placeholder="Enter Codeforces handle" value={cfHandle} onChange={event => setCfHandle(event.target.value)} />
            <button type="submit">Fetch Stats</button>
          </form>
          {cfUser && <div className="user-stats" aria-live="polite">
            <p><strong>Handle:</strong> {cfUser.handle}</p>
            <p><strong>Rating:</strong> {cfUser.rating || 'Unrated'}</p>
            <p><strong>Max Rating:</strong> {cfUser.maxRating || 'Unrated'}</p>
            <p><strong>Problems solved in this tracker:</strong> {stats.solved}</p>
          </div>}
        </section>

        <section className="problems-container">
          <h2>Problems ({visibleProblems.length})</h2>
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="problem-filters" aria-label="Filter and sort problems">
            <input aria-label="Search problems" placeholder="Search title or tags" value={search} onChange={event => setSearch(event.target.value)} />
            <select aria-label="Filter by status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option><option value="todo">To-Do</option><option value="attempted">Attempted</option><option value="solved">Solved</option>
            </select>
            <select aria-label="Filter by tag" value={tagFilter} onChange={event => setTagFilter(event.target.value)}>
              <option value="all">All tags</option>{availableTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
            </select>
            <select aria-label="Sort problems" value={sortBy} onChange={event => setSortBy(event.target.value)}>
              <option value="created">Newest first</option><option value="title">Title A–Z</option><option value="difficulty-asc">Difficulty: low to high</option><option value="difficulty-desc">Difficulty: high to low</option>
            </select>
          </div>
          {loading ? <p className="loading" role="status">Loading problems...</p> : visibleProblems.length === 0 ? (
            <p className="empty">{problems.length ? 'No problems match these filters.' : 'No problems tracked yet. Add one to get started!'}</p>
          ) : (
            <div className="problems-list">
              {visibleProblems.map(problem => (
                <article key={problem.id} className="problem-card">
                  <div className="problem-header">
                    <h3>{problem.title}</h3>
                    <span className="difficulty-badge" style={{ backgroundColor: getDifficultyColor(problem.difficulty) }}>{problem.difficulty}</span>
                  </div>
                  {problem.tags && <p className="tags">📌 {problem.tags}</p>}
                  {problem.link && <a href={problem.link} target="_blank" rel="noopener noreferrer" className="cf-link">View on Codeforces →</a>}
                  <div className="problem-actions">
                    <select aria-label={`Status for ${problem.title}`} value={problem.status} onChange={event => handleUpdateStatus(problem, event.target.value)} className="status-select" style={{ borderColor: getStatusColor(problem.status) }}>
                      <option value="todo">To-Do</option><option value="attempted">Attempted</option><option value="solved">Solved ✓</option>
                    </select>
                    <button className="delete-btn" onClick={() => handleDeleteProblem(problem.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
