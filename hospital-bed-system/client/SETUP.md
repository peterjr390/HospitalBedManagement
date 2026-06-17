# Client Setup & Dependencies Issue

## Problem

The React client app (`App.tsx`) requires `react-router-dom` and `axios` but npm install is failing due to:
1. **Network connectivity issues** — Multiple ECONNRESET/EIDLETIMEOUT errors when fetching from npm registry
2. **Vite version conflicts** — The installed vite version conflicted with `@vitejs/plugin-react` peer dependency

## Solution Implemented

### 1. Updated `package.json`
- Removed conflicting explicit `vite` dependency (let `@vitejs/plugin-react` manage it)
- Simplified devDependencies to reduce conflicts
- Added required dependencies:
  - `react-router-dom` (routing)
  - `axios` (HTTP client)
  - `tailwindcss` (styling - used in App.tsx)
  - `postcss` and `autoprefixer` (for Tailwind processing)

### 2. Added Tailwind Configuration
- Created `tailwind.config.js` — configured content paths for Tailwind scanning
- Created `postcss.config.js` — set up Tailwind + Autoprefixer processing
- Updated `src/index.css` — added `@tailwind` directives

### 3. Code Fixes
- Fixed `App.tsx` with input validation in login form
- Added proper error handling using `axios.isAxiosError()`
- Created `ProtectedRoute` wrapper component for authenticated routes
- Added role-based access control in `DashboardWrapper`
- Added logout button to dashboards

## Next Steps to Complete Installation

The npm registry connectivity is intermittent. Try one of these approaches:

**Option 1: Use a different npm registry (faster)**
```powershell
cd C:\hospital-bed-system\client
npm config set registry https://registry.npmmirror.com
npm install --legacy-peer-deps
npm config set registry https://registry.npmjs.org
```

**Option 2: Retry with aggressive timeout settings**
```powershell
cd C:\hospital-bed-system\client
npm install --legacy-peer-deps --fetch-timeout=120000 --fetch-retry-mintimeout=30000 --fetch-retry-maxtimeout=120000
```

**Option 3: Use yarn (if installed)**
```powershell
cd C:\hospital-bed-system\client
yarn install
```

**Option 4: Manual npm ci (cleaner approach)**
```powershell
cd C:\hospital-bed-system\client
npm ci --legacy-peer-deps
```

## Verification

Once dependencies are installed successfully, start the dev server:
```powershell
cd C:\hospital-bed-system\client
npm run dev
```

This should start Vite on `http://localhost:5173` by default. The app will:
- Show the login page
- Accept email/password with validation
- Redirect to role-specific dashboards on successful login
- Protect routes with token verification
- Show logout option on dashboards

## Files Modified/Created
- `src/App.tsx` — Enhanced login, routing, and auth logic
- `package.json` — Updated dependencies and removed conflicts
- `tailwind.config.js` — NEW: Tailwind configuration
- `postcss.config.js` — NEW: PostCSS configuration
- `src/index.css` — Added Tailwind directives
