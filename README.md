# Token & Cookie Authentication Project

### Description
A simple Node.js + Express task management app showing token-based authentication and secure cookie management.

### Features
- Register & Login using JWT tokens
- Store tokens in HTTP-only cookies
- Protect routes with middleware
- Role-based admin access
- In-memory data storage

### Setup
1. Run `npm install express cookie-parser jsonwebtoken bcryptjs dotenv`
2. Create `.env` file:
   ```
   JWT_SECRET=your-secret-key
   ```
3. Run server:
   ```
   node server.js
   ```
4. Test using Postman or browser.

### Pre-seeded Users
| Email | Password | Role |
|-------|-----------|------|
| admin@test.com | admin123 | admin |
| user@test.com | user123 | user |
