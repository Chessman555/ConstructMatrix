# Changes from the nine supplied files

The uploads contained an HTML shell referencing /src/main.tsx, project metadata, a generic AI Studio README, an environment example, Git ignore settings, TypeScript and Vite configuration and two npm manifests. The referenced src folder, backend, database and any cloud configuration were absent. This is a new implementation based on the description and the earlier visual walkthrough. Exact feature parity with missing source cannot be verified.

| Area | What changed |
| --- | --- |
| Startup | Replaced the incomplete React/Vite shell with a browser JavaScript frontend and a Node 24 Express API. Added a package lock, tests and container setup. |
| Accounts | Added professional and customer registration, role-checked login, salted scrypt password hashes, HTTP-only session cookies and server-side logout. |
| Projects | Added separate dashboards, multiple projects, customer access by email plus account ID, and revocation. The owner controls the design. Other listed professionals are directory entries, not co-editors. |
| Customer experience | Added visual pins, room navigation, design notes, feedback, change requests and design approvals by revision. |
| Storage | Replaced the previous prototype's downloadable HTML exchange with server persistence, local SQLite or cloud Firestore and Cloud Storage, private image routes and stale-edit protection. |
| Planning | Added a manually maintained milestone and permit checklist, team directory and configurable floor area × rate × regional factor estimate. |
| Setup | Replaced the Gemini key template with server storage settings. No AI service is required. |

## Scope

The walkthrough uses 2D images, not native BIM or interactive 3D. Approvals communicate preferences, not signatures or engineering certification. Permit checks and cost inputs are manual. The quote system is per project. Optional encryption and offline synchronization cover field notes only. There is no automatic code compliance, public marketplace, payment processing, Google social login, password reset or email verification. The app is a development project, not a production security certification.

Each project stores up to about 900 KB of metadata including notes and revision history. Images are separate. The server only accepts a submitted image of up to 8 MB. Shared customers can see all project details. Do not enter confidential information in the example until your own environment and policies have been reviewed.

## Version 2

Both supplied sets of nine files were compared. Only a blank line in package.json differed. Both referenced the absent src/main.tsx. The slate background and amber accents follow the uploaded HTML. The walkthrough and other screens extend the runnable rebuild. Exact Google AI Studio screen parity could not be confirmed.

New in this release are the trade and supplier accounts, project-level quotes and decisions, a regional estimate comparison, permit tracking, optional encrypted field notes with a local sending queue, optional server-side Gemini explanations, printable summaries, project search, light and dark themes and a side-by-side revision viewer. The extra interface logic lives in public/workflows.js. The server keeps quote decisions and field notes separate from ordinary design edits.

## Version 3

Added a responsive overview, role-aware navigation, project cover cards, gallery shortcuts, pending review list, activity history and task assignment with due dates and priority. The API authorizes project task changes and preserves task records across ordinary design edits. Existing SQLite and Firestore records remain readable without migration. The designer interface lives in public/studio.js and public/studio.css. The sample preview is a separate browser-only build. The full app uses the configured backend.
