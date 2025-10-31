const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const users = [
  { id: 1, email: 'admin@test.com', password: bcrypt.hashSync('admin123', 8), firstName: 'Admin', role: 'admin' },
  { id: 2, email: 'user@test.com', password: bcrypt.hashSync('user123', 8), firstName: 'User', role: 'user' }
];

let tasks = [
  { id: 1, userId: 1, title: 'Admin Task', description: 'Admin only task', completed: false },
  { id: 2, userId: 2, title: 'User Task', description: 'Regular user task', completed: false }
];

function generateToken(user) {
  const payload = { id: user.id, email: user.email, role: user.role, firstName: user.firstName };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

function authenticateToken(req, res, next) {
  const token = req.cookies.authToken;
  if (!token) return res.status(401).json({ message: 'Unauthorized: No token' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
}

function authorizeAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden: Admins only' });
  next();
}

// Register
app.post('/register', async (req, res) => {
  const { email, password, firstName, role } = req.body;
  if (users.find(u => u.email === email)) return res.status(400).json({ message: 'User already exists' });
  const hashed = await bcrypt.hash(password, 8);
  const newUser = { id: users.length + 1, email, password: hashed, firstName, role: role || 'user' };
  users.push(newUser);
  res.status(201).json({ message: 'User registered successfully' });
});

// Login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ message: 'Invalid credentials' });

  const token = generateToken(user);
  res.cookie('authToken', token, { httpOnly: true, secure: false, maxAge: 3600000 });
  res.json({ message: 'Login successful' });
});

// Logout
app.post('/logout', (req, res) => {
  res.clearCookie('authToken');
  res.json({ message: 'Logged out successfully' });
});

// Profile
app.get('/profile', authenticateToken, (req, res) => {
  res.json({ message: `Welcome, ${req.user.firstName}`, user: req.user });
});

// Tasks
app.get('/tasks', authenticateToken, (req, res) => {
  const userTasks = tasks.filter(t => t.userId === req.user.id);
  res.json(userTasks);
});

app.post('/tasks', authenticateToken, (req, res) => {
  const { title, description } = req.body;
  const newTask = { id: tasks.length + 1, userId: req.user.id, title, description, completed: false, createdAt: new Date() };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.delete('/tasks/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find(t => t.id === id && t.userId === req.user.id);
  if (!task) return res.status(404).json({ message: 'Task not found or not yours' });
  tasks = tasks.filter(t => t.id !== id);
  res.json({ message: 'Task deleted successfully' });
});

// Admin
app.get('/admin/users', authenticateToken, authorizeAdmin, (req, res) => {
  res.json(users.map(u => ({ id: u.id, email: u.email, firstName: u.firstName, role: u.role })));
});

app.get('/admin/tasks', authenticateToken, authorizeAdmin, (req, res) => {
  res.json(tasks);
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
