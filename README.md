# ConstructMatrix Global

Open the extracted ConstructMatrix folder in VS Code. Use the folder that contains package.json. No Gemini API key or VS Code extension is required.

## Start on your computer

1. Install Node.js 24 with npm from https://nodejs.org/ and restart VS Code.
2. Open Terminal → New Terminal. On Windows use Command Prompt if PowerShell blocks npm scripts.
3. Run these commands from the project folder.

```sh
npm ci
npm run dev
```

4. Go to http://localhost:3000 in your browser. Use this exact hostname. Do not double-click the HTML or use Live Server.
5. Stop with Ctrl+C. Restart with npm run dev. Run npm test separately to check the local API with disposable data on port 3197.

## Try a full review

1. Register an Architect / Engineer with an email and password of 10–128 characters. Select Add sample home or New project. For a new project use JPG, PNG or WebP images up to 8 MB each. Export CAD or PDF sheets as images first.
2. In an incognito window register a Client / Customer with another email. Copy their customer ID from My projects. The same email cannot have both roles.
3. From the professional account open the project → Manage access. Enter the registered customer email and ID. Confirm both directly with the intended customer. The app does not send invitation emails.
4. Click Projects in the customer window to refresh. Open the home, select a room and pin, leave feedback, request changes or approve a design. Everyone on the project can see the entire project, including team details and all feedback.
5. In the professional window reopen the project to see decisions. Upload a revision and compare it with the previous version. Add pin lets you click a point and write a plain-language explanation. Use Progress & codes, Cost estimate and Project team for other updates.
6. Sign out. Sign back in with the same account type. Use Manage access → Remove to revoke a customer's future access.

## Where data goes

Local mode uses SQLite in private-data/records.db and private image files under private-data. Back up that whole directory with the app stopped. Do not upload it to Git or share it. Data stays on this server, not in browser storage. A server on localhost is only accessible from this computer.

Cloud mode uses Google Cloud Firestore and a private Cloud Storage bucket through the Firebase Admin SDK. See GOOGLE-CLOUD.md. Local and cloud modes are separate databases. Changing mode does not copy accounts, uploads or projects. Choose cloud mode before creating real accounts.

Changes are saved when forms are submitted or milestone boxes change. If someone else saves first, reopen the latest version and retry. Unsubmitted drafts do not persist. Sessions last up to seven days. Logging out removes the current session.

## Code map

- public/index.html and public/app.js contain the interface and walkthrough.
- public/0.jpg through 3.jpg are illustrative generated sample renderings.
- server.js handles email/password accounts, sessions, project authorization and updates.
- store.js selects local or Google Cloud persistence.
- test.js checks access, images, version conflicts, logout, restart, decisions and revocation.
- CHANGES.md compares the supplied files with this rebuild.

## Version 2 workflows

- **Design walkthrough** lets a client browse annotated work, switch revisions and compare the current and prior rendering side by side. Use Print report to print or choose Save as PDF in the browser. The report includes current views, comments, task progress and quotes. It excludes the field log.
- **Progress & codes** stores the jurisdiction, local reference, reviewer, due date, status and evidence. A qualified reviewer must check compliance.
- **Cost estimate** compares a hypothetical location multiplier to the saved regional estimate. Selected and completed quotes in the same currency count toward the estimate. There is no exchange-rate conversion or live market feed.
- **Project team** distinguishes directory listings from accounts. A trade contractor or supplier registers and gives the owner their email and account ID. The owner grants or removes access through Manage access. All members see other quotes, contacts and project details. This is an open comparison within a project, not a sealed bidding system.
- **Deals** lets an invited supplier, contractor or project owner submit a quote. Try 5 boards at USD 20 each. A customer can mark a quote preferred. The owner selects or declines open offers and completes or cancels selections. Authors may withdraw active offers. Expiry is checked in UTC. Quote history records decisions. No payment, purchase order or contract is issued.
- **Field log** can queue text notes while a previously opened project loses connectivity. Open the same project with the same account and browser to retry. Wait for zero pending notes before clearing browser storage. Local pending data remains after logout. Avoid unprotected notes on shared devices. With a passphrase of 12 or more characters the browser encrypts the body before queueing and uploading. Share the passphrase separately. Names, timestamps and the rest of the project remain outside this protection. Use HTTPS or localhost. No key recovery is available.
- **Optional Gemini** uses GEMINI_API_KEY and GEMINI_MODEL in the server .env. Supply an available model ID without the models/ prefix, then restart. Under Explain this feature, Send to Gemini sends the selected note title and description to Google. This may incur charges. Leave both settings blank to use the designer's explanations alone.

## Updating an earlier copy

Keep a backup of the old installation. Stop the old server before copying private-data into the extracted folder. Keep the same .env settings if you used Google Cloud. Run npm ci again. The included ZIP contains no real user records or credentials.

## Version 3 · Project dashboard

1. Register as Architect / Engineer and choose Add sample home, or open an existing project. The overview summarizes milestones, drawing reviews and the current regional estimate. The gallery shows the first four views. Open Design walkthrough to access every view.
2. Use Manage access to connect a registered client or contractor by account ID and email. Open Tasks → Add task and assign a deadline and priority. The owner can edit all tasks. An assignee can change the completion status of their tasks. Project members can see the full task list.
3. Clients can open Awaiting review to focus on outstanding designs and use Tasks → Assigned to me for their own list. The bell opens pending reviews and outstanding work. There are no email or push notifications.
4. Activity displays the last 80 saved project events from this version onward. Use the refresh button to see other people's updates. Old projects gain a gallery cover in the portfolio after their next save.
5. On a phone, tap the menu at the top left. Choose Appearance to toggle the theme. On the login screen use the light or dark mode button.

The separate private preview uses example accounts and browser storage only. Use this Node app for real sign-in, server data and access control. The optional Google Cloud setup remains in GOOGLE-CLOUD.md. The sample home and cover are illustrative renderings. Manrope and Lucide license files are included in public.
