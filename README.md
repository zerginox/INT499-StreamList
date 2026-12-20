# StreamList for EZTechMovie | Week 5

React classroom prototype. Start from this branch, week-5-final. Use only synthetic data. No live payments or licensed playback.

## Windows setup

Open the extracted folder containing package.json in VS Code. Use Node 24 and desktop Chrome. In PowerShell:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
```

Copy only on initial setup. In [Google Cloud](https://console.cloud.google.com/auth/clients), select or create a project. In Google Auth Platform configure Branding, Audience (External for personal accounts) and contact emails. Add your account as a test user if the project is in Testing. Create a Web application OAuth client. Add http://localhost and http://localhost:5173 as Authorized JavaScript origins. The Google Identity Services button uses a popup and callback. No redirect URI or client secret is needed here.

Set GOOGLE_CLIENT_ID in .env.local to the Web client ID ending in .apps.googleusercontent.com. Set TMDB_READ_TOKEN to your TMDB API Read Access Token. Keep both entries on separate lines. Never commit .env.local. Restart the server after changes.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run audit:pwa
npm.cmd run preview -- --port 5173 --strictPort
```

Visit http://localhost:5173/#/cart signed out. Expect only login. Complete Google sign-in, confirm the watchlist opens, search Movies, then add Basic and two EZ Tech T-Shirts. Verify $56.97. Open Checkout and type 1234567890123456. Save with a future month, refresh, edit and remove. Sign out. Check that a direct cart link is blocked again.

Install from Chrome's address bar on localhost. Use Application in DevTools to check the manifest, activated worker and Cache Storage. After the first online load, reload offline and expect the reconnect screen. Restore network before continuing. Build again after edits. Close all open app windows to activate an updated worker. Development mode skips worker registration. Use a fresh origin for development.

## Evidence and limits

The build injects a public file list into src/sw.js and produces dist/sw.js. The worker never caches API responses. Tests substitute session and movie responses in the browser and use a fake verifier in an isolated server test. The audit starts a separate preview on port 5188, checks the signed-out route and offline shell, then simulates a session for checkout. It does not certify live Google or TMDB access. Set CHROME_PATH if needed.

The Vite preview middleware verifies Google ID tokens with google-auth-library, holds expiring sessions in memory and checks movie requests. Restarting the server clears sessions. Static hosting alone cannot run the API. Use a dedicated HTTPS backend for a real deployment. Local keys separate accounts in the interface but do not secure data against someone with browser access. Test cards persist on the device until removed or site data is cleared. Only the two displayed samples can be saved. No CVV field, billing, subscription activation or streaming. Production requires hosted payment entry and server-side authorization and pricing.

The Week 2 design baseline is on the week-2-design branch. This product uses the TMDB API but is not endorsed or certified by TMDB.
