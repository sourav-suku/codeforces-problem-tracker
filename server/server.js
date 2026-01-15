const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'tracker.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Database error:', err);
  else console.log('Connected to SQLite database');
});

// Helper function for database queries
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// ============ API ENDPOINTS ============

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Codeforces Tracker API is running' });
});

// Get all tracked problems
app.get('/api/problems', async (req, res) => {
  try {
    const problems = await dbAll('SELECT * FROM problems ORDER BY created_at DESC');
    res.json(problems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single problem
app.get('/api/problems/:id', async (req, res) => {
  try {
    const problem = await dbGet('SELECT * FROM problems WHERE id = ?', [req.params.id]);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });
    res.json(problem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new problem
app.post('/api/problems', async (req, res) => {
  try {
    const { cf_id, title, difficulty, status, link, tags } = req.body;
    
    const result = await dbRun(
      'INSERT INTO problems (cf_id, title, difficulty, status, link, tags) VALUES (?, ?, ?, ?, ?, ?)',
      [cf_id, title, difficulty || 1, status || 'todo', link, tags]
    );
    
    res.status(201).json({ id: result.id, message: 'Problem added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update problem
app.put('/api/problems/:id', async (req, res) => {
  try {
    const { title, difficulty, status, link, tags, notes } = req.body;
    
    await dbRun(
      'UPDATE problems SET title = ?, difficulty = ?, status = ?, link = ?, tags = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, difficulty, status, link, tags, notes, req.params.id]
    );
    
    res.json({ message: 'Problem updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete problem
app.delete('/api/problems/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM problems WHERE id = ?', [req.params.id]);
    res.json({ message: 'Problem deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Codeforces user stats
app.get('/api/cf-user/:handle', async (req, res) => {
  try {
    const response = await fetch(
      `https://codeforces.com/api/user.info?handles=${req.params.handle}`
    );
    const data = await response.json();
    if (!data.ok) {
      return res.status(400).json({ error: 'User not found on Codeforces' });
    }
    res.json(data.result[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user submissions
app.get('/api/cf-submissions/:handle', async (req, res) => {
  try {
    const response = await fetch(
      `https://codeforces.com/api/user.status?handle=${req.params.handle}&from=1&count=100`
    );
    const data = await response.json();
    if (!data.ok) {
      return res.status(400).json({ error: 'Could not fetch submissions' });
    }
    res.json(data.result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all Codeforces problems
app.get('/api/cf-problems', async (req, res) => {
  try {
    const response = await fetch('https://codeforces.com/api/problemset/problems');
    const data = await response.json();
    if (!data.ok) {
      return res.status(400).json({ error: 'Could not fetch problems' });
    }
    res.json(data.result.problems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    const total = await dbGet('SELECT COUNT(*) as count FROM problems');
    const solved = await dbGet('SELECT COUNT(*) as count FROM problems WHERE status = "solved"');
    const attempted = await dbGet('SELECT COUNT(*) as count FROM problems WHERE status = "attempted"');
    
    res.json({
      total: total.count,
      solved: solved.count,
      attempted: attempted.count,
      todo: total.count - solved.count - attempted.count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
