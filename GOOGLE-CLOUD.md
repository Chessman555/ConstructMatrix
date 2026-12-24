# Connect your Google Cloud project

The ZIP has no credentials and creates no billable resources by itself. Cloud services may incur charges. Use a dedicated project, set budget alerts and check prices first. The server uses Google credentials. Customers use their own app email and password. No Google OAuth or Firebase Authentication setup is required.

## Run locally with cloud storage

1. In [Google Cloud Console](https://console.cloud.google.com/) create or select a project. Record the **project ID**, not the display name. Enable billing where required. Enable the Cloud Firestore and Cloud Storage APIs.
2. Under Firestore, create the **(default)** database in Native mode. Use a suitable region. Keep direct public access disabled. For a Firebase project deny direct client reads and writes in Firestore and Storage rules. Only the backend needs access.
3. In Cloud Storage create a dedicated bucket, preferably in the same region. Enforce public access prevention and uniform bucket-level access. Record the exact bucket name without gs:// or a trailing slash.
4. The backend identity needs Firestore data access (roles/datastore.user) on the project and object access (roles/storage.objectUser) on that bucket. If using a quota project, the developer may also need serviceusage.services.use. Keep the bucket private.
5. Install the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install). For local development run the following in your VS Code terminal, replacing YOUR_PROJECT_ID.

```sh
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud auth application-default login
gcloud auth application-default set-quota-project YOUR_PROJECT_ID
```

6. Copy .env.example to .env beside package.json. In PowerShell use Copy-Item .env.example .env or duplicate it in VS Code. Set the following values, replacing the two placeholders.

```ini
MODE=cloud
PROJECT_ID=YOUR_PROJECT_ID
BUCKET=YOUR_BUCKET_NAME
PORT=3000
HOST=127.0.0.1
```

7. Stop the previous process, run npm ci if needed and run npm run dev. Check for Google Cloud on the sign-in screen. This indicates configured mode only. Confirm connectivity by creating a new account, uploading a new project image, signing out and logging back in. Check users, sessions and projects in Firestore and the project folder in the bucket. Sample images are bundled and won't test uploads.
8. A permissions error usually means the wrong ADC account, missing API, missing default database or incorrect bucket name. Check the server terminal. Never put a private key in public or commit credentials.

## For clients on other devices

Cloud storage alone does not host the website. The Dockerfile is included for a managed HTTPS service such as Cloud Run. Build with the project folder as the Docker build context. Use a dedicated runtime service account with the two data roles above. Use the container's default production settings, supply PROJECT_ID, BUCKET and PUBLIC_ORIGIN as runtime environment variables. PUBLIC_ORIGIN must equal the exact external HTTPS origin without a trailing slash. Use a known custom domain or reserve the service URL before the final rollout. Keep access restricted during testing. Never upload local credentials or private-data.

Before public deployment, configure trusted proxy and rate limits for your host, restrict registration, add verified email and account recovery, define retention and backups, and review access controls. Each instance currently limits sign-in requests locally and may see a shared proxy address. Set a cleanup policy for expired session documents and unused uploads. Sessions are rejected after expiry even if their records remain. The app has no automatic migration, live push or offline cloud sync.

## References

- [Application Default Credentials](https://cloud.google.com/docs/authentication/provide-credentials-adc)
- [Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Cloud Storage](https://firebase.google.com/docs/storage/admin/start)
- [Firestore](https://cloud.google.com/firestore/docs/manage-data/add-data)
