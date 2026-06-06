const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'todos.json');

// Initialize DB file
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ todos: [], nextId: 1 }, null, 2));
}

// Helpers
function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// GET all todos
app.get('/api/todos', (req, res) => {
  const db = readDB();
  res.json(db.todos);
});

// POST create todo
app.post('/api/todos', (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required' });
  }
  const db = readDB();
  const todo = {
    id: db.nextId++,
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
  db.todos.unshift(todo);
  writeDB(db);
  res.status(201).json(todo);
});

// PATCH toggle todo
app.patch('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const db = readDB();
  const todo = db.todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  todo.completed = !todo.completed;
  writeDB(db);
  res.json(todo);
});

// DELETE todo
app.delete('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const db = readDB();
  const idx = db.todos.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });
  db.todos.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ Todo server running at http://localhost:${PORT}`);
  console.log(`📁 Tasks stored in: ${DB_FILE}`);
});