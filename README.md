# Codeforces Problem Tracker

A full-stack web application to track your Codeforces competitive programming progress with real-time statistics and API integration.

## Features

- ✅ **Track Problems**: Add, update, and delete Codeforces problems
- ✅ **Status Tracking**: Mark problems as To-Do, Attempted, or Solved
- ✅ **Difficulty Levels**: Color-coded by difficulty rating
- ✅ **Codeforces API**: Fetch user stats and submissions directly from Codeforces
- ✅ **Statistics Dashboard**: Real-time stats on total, solved, attempted problems
- ✅ **Responsive UI**: Works on desktop, tablet, and mobile
- ✅ **Tags & Notes**: Organize problems by algorithm type or topics
- ✅ **Persistent Storage**: SQLite database to save your progress

## Project Structure

```
codeforces-problem-tracker/
├── server/                 # Express backend
│   ├── server.js          # API routes and server
│   ├── init-db.js         # Database initialization
│   ├── tracker.db         # SQLite database (generated)
│   └── package.json       # Backend dependencies
├── client/                # React frontend
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styling
│   │   └── index.js       # React entry point
│   ├── public/
│   │   └── index.html     # HTML template
│   └── package.json       # Frontend dependencies
└── README.md             # This file
```

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React, Axios
- **Database**: SQLite3
- **API Integration**: Codeforces API
- **Deployment**: Vercel (Frontend) + Render (Backend)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Git

## Local Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd codeforces-problem-tracker
```

### 2. Backend Setup

```bash
cd server
npm install
npm run init-db
npm run dev
```

The server will run on `http://localhost:5000`

### 3. Frontend Setup (in a new terminal)

```bash
cd client
npm install
npm start
```

The frontend will open at `http://localhost:3000`

## API Endpoints

### Problems Management
- `GET /api/problems` - Get all tracked problems
- `GET /api/problems/:id` - Get a specific problem
- `POST /api/problems` - Create a new problem
- `PUT /api/problems/:id` - Update a problem
- `DELETE /api/problems/:id` - Delete a problem

### Codeforces Integration
- `GET /api/cf-user/:handle` - Get Codeforces user stats
- `GET /api/cf-submissions/:handle` - Get user submissions
- `GET /api/cf-problems` - Get all Codeforces problems

### Statistics
- `GET /api/stats` - Get tracking statistics
- `GET /api/health` - Health check

## Database Schema

```sql
CREATE TABLE problems (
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
```

## Deployment

### Deploy Frontend to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" and import your GitHub repository
4. Select `client` as root directory
5. Add environment variable: `REACT_APP_API_URL=https://your-backend-url.onrender.com/api`
6. Deploy

### Deploy Backend to Render

1. Go to [render.com](https://render.com)
2. Click "New +" and select "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Add `NODE_ENV=production`
5. Deploy

## Environment Variables

Create a `.env` file in the `server` directory:

```
PORT=5000
NODE_ENV=development
```

For production on Render, set these in the dashboard.

## Usage

1. Open the application at your deployed URL
2. **Add Problems**: Fill in the problem details and click "Add Problem"
3. **Fetch CF Stats**: Enter your Codeforces handle to see your profile stats
4. **Update Status**: Change problem status from the dropdown
5. **View Statistics**: Monitor your progress with real-time stats

## Sample Data

The database comes with sample problems to help you get started. Delete them and add your own!

## Features Showcase

- **Color-coded Difficulty**: Problems are highlighted by difficulty level
- **Status Tracking**: Easily track which problems you've solved
- **Codeforces Integration**: Fetch real-time data from Codeforces
- **Responsive Design**: Works seamlessly on all devices
- **Quick Stats**: See your progress at a glance

## Future Enhancements

- [ ] User authentication
- [ ] Leaderboard functionality
- [ ] Problem recommendations based on rating
- [ ] Export statistics as PDF
- [ ] Dark mode
- [ ] Filter and sorting options
- [ ] Time tracking for problems
- [ ] Discussion/notes sharing

## Troubleshooting

### Frontend won't connect to backend
- Make sure backend is running on port 5000
- Check that `REACT_APP_API_URL` environment variable is set correctly
- Verify CORS is enabled on the backend

### Database errors
- Delete `tracker.db` and run `npm run init-db` again
- Check that the `server` directory has write permissions

### Codeforces API errors
- Verify the Codeforces handle is correct
- Check your internet connection
- API might be temporarily unavailable

## Contributing

Feel free to fork and submit pull requests for improvements!

## License

MIT License - feel free to use this project for personal or commercial use.

## Contact & Support

For issues or suggestions, open an issue on GitHub.

---

**Happy coding! Track your progress and level up your competitive programming skills! 🚀**
