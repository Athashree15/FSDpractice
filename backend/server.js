require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./src/db');
const { authMiddleware } = require('./src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Health check ---
app.get('/', (req, res) => {
  res.json({ message: 'Sakura Movies API is running 🌸' });
});

// --- Auth endpoints ---
app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;

  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'password123';

  if (username === adminUser && password === adminPass) {
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { username },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '1h' }
    );
    return res.json({ token });
  }

  return res.status(401).json({ message: 'Invalid username or password' });
});

// --- Movies CRUD ---
// Get all movies (public)
app.get('/movies', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM movies ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching movies:', err);
    res.status(500).json({ message: 'Error fetching movies' });
  }
});

// Add a new movie (protected)
app.post('/movies', authMiddleware, async (req, res) => {
  try {
    const { title, director, genre, release_year, rating } = req.body;

    if (!title || !director || !genre || !release_year || !rating) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO movies (title, director, genre, release_year, rating) VALUES (?, ?, ?, ?, ?)',
      [title, director, genre, release_year, rating]
    );

    const [rows] = await db.query('SELECT * FROM movies WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Error adding movie:', err);
    res.status(500).json({ message: 'Error adding movie' });
  }
});

// Update movie (protected)
app.put('/movies/:id', authMiddleware, async (req, res) => {
  try {
    const movieId = req.params.id;
    const { title, director, genre, release_year, rating } = req.body;

    const [existing] = await db.query('SELECT * FROM movies WHERE id = ?', [movieId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await db.query(
      'UPDATE movies SET title = ?, director = ?, genre = ?, release_year = ?, rating = ? WHERE id = ?',
      [title, director, genre, release_year, rating, movieId]
    );

    const [rows] = await db.query('SELECT * FROM movies WHERE id = ?', [movieId]);
    res.json(rows[0]);
  } catch (err) {
    console.error('Error updating movie:', err);
    res.status(500).json({ message: 'Error updating movie' });
  }
});

// Delete movie (protected)
app.delete('/movies/:id', authMiddleware, async (req, res) => {
  try {
    const movieId = req.params.id;

    const [existing] = await db.query('SELECT * FROM movies WHERE id = ?', [movieId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await db.query('DELETE FROM movies WHERE id = ?', [movieId]);
    res.json({ message: 'Movie deleted successfully' });
  } catch (err) {
    console.error('Error deleting movie:', err);
    res.status(500).json({ message: 'Error deleting movie' });
  }
});

// --- Image fetch proxy ---
// Uses OMDb API (https://www.omdbapi.com/)
// Set OMDB_API_KEY in your .env
app.get('/movies/search-image', async (req, res) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ message: 'Title query parameter is required' });
    }

    const apiKey = process.env.OMDB_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'OMDB_API_KEY not configured on server' });
    }

    const response = await axios.get('https://www.omdbapi.com/', {
      params: {
        t: title,
        apikey: apiKey
      }
    });

    if (response.data.Response === 'False') {
      return res.status(404).json({ message: 'Movie not found in OMDb' });
    }

    res.json({
      title: response.data.Title,
      year: response.data.Year,
      poster: response.data.Poster,
      raw: response.data
    });
  } catch (err) {
    console.error('Error fetching image from OMDb:', err.message);
    res.status(500).json({ message: 'Error fetching image from external API' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
