const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// -----------------------------
// File Paths
// -----------------------------
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ADDRESS_FILE = path.join(DATA_DIR, 'address.json');

// Ensure folders and files exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([]));
if (!fs.existsSync(ADDRESS_FILE)) fs.writeFileSync(ADDRESS_FILE, JSON.stringify([]));

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// -----------------------------
// Helper Functions
// -----------------------------
const readJSON = (filePath) => JSON.parse(fs.readFileSync(filePath));
const writeJSON = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// -----------------------------
// USER ROUTES
// -----------------------------
app.post('/api/user/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ message: 'Missing fields' });

  const users = readJSON(USERS_FILE);
  if (users.find(u => u.email === email))
    return res.status(400).json({ message: 'Email already registered' });

  const newUser = { id: Date.now(), username, email, password, role: 'user' };
  users.push(newUser);
  writeJSON(USERS_FILE, users);

  res.status(200).json({ message: 'User registered successfully', user: newUser });
});

app.post('/api/user/login', (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(USERS_FILE);
  const user = users.find(u => u.email === email && u.password === password && u.role === 'user');

  if (!user)
    return res.status(401).json({ message: 'Invalid credentials' });

  res.status(200).json({ message: 'User login successful', user });
});

// -----------------------------
// ADMIN ROUTES
// -----------------------------
app.post('/api/admin/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Missing fields' });

  const users = readJSON(USERS_FILE);
  if (users.find(u => u.username === username && u.role === 'admin'))
    return res.status(400).json({ message: 'Admin username already exists' });

  const newAdmin = { id: Date.now(), username, password, role: 'admin' };
  users.push(newAdmin);
  writeJSON(USERS_FILE, users);

  res.status(200).json({ message: 'Admin registered successfully', admin: newAdmin });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(USERS_FILE);
  const admin = users.find(u => u.username === username && u.password === password && u.role === 'admin');

  if (!admin)
    return res.status(401).json({ message: 'Invalid admin credentials' });

  res.status(200).json({ message: 'Admin login successful', admin });
});

// -----------------------------
// FOODIE CRUSH — SAVE ADDRESS
// -----------------------------
app.post('/save-address', (req, res) => {
  const { building, address, label, orderForSomeoneElse, totalAmount, cart } = req.body;

  if (!building || !address)
    return res.status(400).json({ success: false, message: 'Missing required fields' });

  const addresses = readJSON(ADDRESS_FILE);

  const newAddress = {
    id: Date.now(),
    building,
    address,
    label,
    orderForSomeoneElse,
    totalAmount,
    cart,
    timestamp: new Date().toISOString(),
  };

  addresses.push(newAddress);
  writeJSON(ADDRESS_FILE, addresses);

  console.log('✅ Address saved:', newAddress);

  res.json({ success: true });
});

// -----------------------------
// FOODIE CRUSH — GET LATEST ORDER
// -----------------------------
app.get('/latest-order', (req, res) => {
  try {
    const addresses = readJSON(ADDRESS_FILE);
    if (!Array.isArray(addresses) || addresses.length === 0) {
      return res.status(404).json({ success: false, message: 'No orders found' });
    }

    const latestOrder = addresses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
    const { address, totalAmount } = latestOrder;

    res.json({ success: true, address, totalAmount });
  } catch (error) {
    console.error('Error reading latest order:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// -----------------------------
// FALLBACK ROUTE
// -----------------------------
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// -----------------------------
// SERVER START
// -----------------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});