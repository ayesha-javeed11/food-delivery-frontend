# Foodie Crush - Demo Website

This archive contains a static frontend (multiple HTML pages) and a simple Node.js Express backend for demo authentication.

## Structure
- `public/` - all frontend files:
  - `index.html`, `menu.html`, `about.html`, `careers.html`, `contact.html`, `login.html`, `register.html`
  - `css/` - CSS files per page
  - `js/` - small JS files
- `server.js` - Express server that serves static files and provides `/api/register` and `/api/login`.
- `data/users.json` - created at runtime to store demo users.
- `package.json` - Node dependencies and start script.

## Run locally
1. Extract the zip.
2. `npm install`
3. `npm start`
4. Visit `http://localhost:3000/`

**Security note:** This demo stores passwords in plaintext for simplicity. Do NOT use as-is in production. Use hashing (bcrypt), secure sessions, CSRF protection, HTTPS, input validation.
