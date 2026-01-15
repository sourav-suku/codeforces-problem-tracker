const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'tracker.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create problems table
  db.run(`
    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cf_id INTEGER UNIQUE,
      title TEXT NOT NULL,
      difficulty INTEGER DEFAULT 1,
      status TEXT DEFAULT 'todo',
      link TEXT,
      tags TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating table:', err);
    else console.log('Problems table created/verified');
  });

  // Insert sample data
  const sampleProblems = [
    {
      cf_id: 1,
      title: 'Watermelon',
      difficulty: 800,
      status: 'solved',
      link: 'https://codeforces.com/problemset/problem/4/A',
      tags: 'Implementation'
    },
    {
      cf_id: 2,
      title: 'Young Physicist',
      difficulty: 1000,
      status: 'solved',
      link: 'https://codeforces.com/problemset/problem/69/A',
      tags: 'Implementation'
    },
    {
      cf_id: 3,
      title: 'The Next Beautiful Year',
      difficulty: 1000,
      status: 'attempted',
      link: 'https://codeforces.com/problemset/problem/1139/A',
      tags: 'Implementation'
    },
    {
      cf_id: 4,
      title: 'DFS and Similarities',
      difficulty: 1400,
      status: 'todo',
      link: 'https://codeforces.com/problemset/problem/1106/D',
      tags: 'DFS, Graph'
    }
  ];

  sampleProblems.forEach((problem) => {
    db.run(
      `INSERT OR IGNORE INTO problems (cf_id, title, difficulty, status, link, tags)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [problem.cf_id, problem.title, problem.difficulty, problem.status, problem.link, problem.tags],
      (err) => {
        if (err) console.error('Error inserting data:', err);
      }
    );
  });

  console.log('Database initialized with sample data');
});

db.close(() => {
  console.log('Database connection closed');
});
