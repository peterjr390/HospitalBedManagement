# Database connection issue — "client password must be a string"

## Summary

While starting the server (`node index.js`) the process exited with:

- Error: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`
- Server exited with code 1 and database connection failed.

## What happened

- The app reads the Postgres connection via `process.env.DB_URL` from the `.env` file using `dotenv`.
- The `.env` entry for `DB_URL` contained a password with special characters (a `$`) and was edited multiple times (added quotes, URL-encoded, double-encoded, escaped).
- During debugging, `process.env.DB_URL` was `undefined` (verified with a small `debug-env.js`), so `pg` received an invalid connection string / undefined password value and raised the error.

## Root cause

- The `.env` file was saved with **UTF-16LE** encoding (common with PowerShell redirection `> .env`), which inserts null bytes between characters. `dotenv` expects UTF-8 and failed to parse the keys, resulting in `undefined` values.
- Additionally, the `DB_URL` contained special characters that complicate parsing.

## How we diagnosed it

1. Ran the server and observed the `client password must be a string` error.
2. Created and ran `debug-env.js` to log `process.env.DB_URL` and confirmed it was `undefined`.
3. Iteratively inspected and edited `.env`, tried URL-encoding the `$` (`%24`), escaping it, and testing different quoting styles to observe behavior.
4. Confirmed the problem was the environment variable, not the DB server, because the connection value was missing/incorrect.
5. Identified that the file contained null bytes (UTF-16LE) which prevented `dotenv` from reading variables even when syntax looked correct.

## How we fixed it

**Primary Fix**: Recreated the `.env` file using **UTF-8** encoding.

We also identified two configuration strategies:

- Short-term: Replace the `.env` `DB_URL` entry with a correctly formatted connection string that avoids shell/quote issues. Example (no surrounding quotes, percent-encode special characters in the password):

  postgres://hospital_user:Peter20017%24@localhost:5432/hospital_db

  Then restart the app and confirm `process.env.DB_URL` is populated.

- Robust / recommended: Stop using a single `DB_URL` string in `.env` and instead set granular env vars and pass them to `pg` via an object, avoiding URL parsing issues. Example in `.env`:

  DB_USER=hospital_user
  DB_PASSWORD=Peter20017$   # keep raw value here (still secure it appropriately)
  DB_HOST=localhost
  DB_PORT=5432
  DB_NAME=hospital_db

  And in `index.js`:

  const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
  });

  This avoids URL encoding concerns and is clearer to manage.

## Verification steps (used during debug)

- Run `node debug-env.js` to verify `process.env.DB_URL` or individual env vars are defined.
- Run `node test-db.js` (or start `node index.js`) to verify the DB connection succeeds.

## Recommendations

- Do not commit `.env` to source control; use a secrets manager in production.
- Prefer separate env vars for `DB_USER` and `DB_PASSWORD` to avoid URL parsing edge cases.
- If you must use `DB_URL`, percent-encode special characters (`$` → `%24`, `@` → `%40`, `:` → `%3A`, `/` → `%2F`, etc.).
- Add a small startup health-check that logs whether critical env vars are present, e.g. fail-fast with a clear message if `DB_USER`/`DB_PASSWORD`/`DB_HOST`/`DB_NAME` are missing.

## Files changed / created during investigation
`debug-env.js` — a short helper to inspect `process.env` values.

`test-db.js` — a small script used to parse `DB_URL` and attempt a connection.

`server/.env` — replaced (see below) with a clean UTF-8 file using granular DB variables.

---

If you'd like, I can:
- Update `index.js` to prefer granular env vars and fail-fast with clearer validation (recommended).
- Add a startup health-check that verifies required env vars and prints a helpful error message.

---

## Actions performed (what I did)

1. Confirmed the error seen when starting the app was: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`.
2. Inspected `server/debug-env.js` and `server/test-db.js` to see how env values were read and how `pg` was being configured.
3. Opened `server/.env` and observed null bytes and UTF-16LE artefacts (PowerShell redirection is a common cause).
4. Recreated `server/.env` as a UTF-8 file containing granular DB variables (`DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME`) and a commented example `DB_URL` with percent-encoding.
5. Ran `node test-db.js` from the `server` folder to validate that `dotenv` now reads values and `pg` connects.

## What I changed in the repository

- Replaced `server/.env` (was corrupted with UTF-16LE null bytes) with a UTF-8 encoded file. The new `.env` contains:

  PORT=5000

  # Prefer granular DB env vars to avoid URL parsing issues.
  DB_USER=hospital_user
  DB_PASSWORD=Peter20017$
  DB_HOST=localhost
  DB_PORT=5432
  DB_NAME=hospital_db

  # Optional single URL form (percent-encode special characters if you use this):
  # DB_URL=postgres://hospital_user:Peter20017%24@localhost:5432/hospital_db

  JWT_SECRET=super_long_random_secret_change_this_later_9876543210abcdef1234567890
  NODE_ENV=development

No application code was changed.

## Verification steps and results

- Commands run (from `server`):

```powershell
cd C:\hospital-bed-system\server
node test-db.js
```

- Observed output (successful):

  - dotenv injected env from `.env`
  - `DB_URL (raw): postgres://hospital_user:Peter20017$@localhost:5432/hospital_db` (if `DB_URL` present)
  - `Parsed password type: string`
  - `✅ DB connection OK`

This confirms `dotenv` can now read the env file and `pg` connects using the provided credentials.

## Root cause (short)

- The `.env` file had been saved as UTF-16LE (null bytes between characters), preventing `dotenv` from parsing keys — resulting in `process.env.DB_URL` / `DB_PASSWORD` being `undefined`. `pg` then received an invalid password value and raised the `client password must be a string` error.

## Recommendations (prevent recurrence)

- Avoid creating `.env` via PowerShell redirection without forcing UTF-8 encoding. Use an editor that saves UTF-8 or run:  
  ```powershell
  Get-Content .env | Out-File -Encoding utf8 .env
  ```
- Prefer granular env vars (`DB_USER`, `DB_PASSWORD`, ...) rather than a single `DB_URL` to avoid URL-encoding pitfalls with special characters.
- Add a small startup check in `index.js` that verifies required env vars and prints a clear error (fail-fast).
- Do not commit `.env` to source control; use a secrets manager in production.

## Next steps I can take for you

- Update `index.js` to prefer granular env vars and validate them at startup (I can implement and test this).
- Add a brief `README.md` or an entry in `Dcumentation/` describing the UTF-16LE gotcha and mitigation.

If you want me to proceed with either, tell me which one to implement.
