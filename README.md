# VLSI Department Portfolio (own login, no third-party accounts)

Public visitors can only VIEW. Staff log in with email + password to EDIT.
Roles: Editor (edit the portfolio) and Admin (edit + add/remove staff, reset passwords).

## Run it (needs Node.js 20.6+)
1. npm install
2. copy .env.example to .env, then set JWT_SECRET (long random text), ADMIN_EMAIL, ADMIN_PASSWORD
3. npm start   ->  open http://localhost:3000
The first run creates the admin account from .env. After that you can remove ADMIN_PASSWORD from .env.

## Put it online
Use any Node host (Render, Railway, a college server or a VPS). Set the same .env values there,
keep portfolio.db on a persistent disk (back it up), and serve it over HTTPS (NODE_ENV=production
makes login cookies HTTPS-only).

## Security built in
Passwords stored as bcrypt hashes, 8-hour login sessions in HttpOnly cookies, login rate limit
(10 tries / 15 min), server-side permission checks on every edit, deleted users lose access instantly,
security headers (helmet), CSRF protection (SameSite + required header), XSS-safe rendering.
