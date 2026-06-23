# GCP Deployment Guide: Orbit

This guide walks through deploying the Orbit platform (Backend and Frontend) to Google Cloud Platform using **Cloud Run**, **Cloud SQL**, and **Secret Manager**.

## 1. Create a Cloud SQL Instance (PostgreSQL + pgvector)

Orbit requires PostGIS and pgvector. Cloud SQL for PostgreSQL supports both.

1. Go to **Cloud SQL** in the GCP Console.
2. Create a new **PostgreSQL** instance (version 15 or 16).
3. Set an instance ID and password.
4. Enable **Private IP** if deploying within a VPC, or keep Public IP and use the Cloud SQL Auth Proxy for Cloud Run.
5. Connect to the database using `gcloud sql connect <instance-id> --user=postgres` and install the extensions:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
```

## 2. Store Secrets in Secret Manager

We need to store database credentials and API keys securely.
Go to **Secret Manager** and create the following secrets:
- `DB_URL`: `jdbc:postgresql:///<DB_NAME>?cloudSqlInstance=<PROJECT>:<REGION>:<INSTANCE>&socketFactory=com.google.cloud.sql.postgres.SocketFactory`
- `DB_USER`: Your postgres username
- `DB_PASS`: Your postgres password
- `GEMINI_API_KEY`: Your Google Gemini API Key
- `FIREBASE_SERVICE_ACCOUNT`: The JSON key for Firebase Admin SDK

*Note: Grant the **Cloud Run Service Agent** the `Secret Manager Secret Accessor` role so it can read these.*

## 3. Configure Cloud Build (CI/CD)

The repository contains a `cloudbuild.yaml` file. This builds the Docker images and deploys them to Cloud Run.

1. Go to **Cloud Build** -> **Triggers**.
2. Connect your GitHub repository.
3. Create a push trigger targeting the `main` branch.
4. Set the Configuration to `cloudbuild.yaml`.
5. Define the Substitution Variables in the trigger:
   - `_REGION`: e.g., `us-central1`
   - `_VITE_API_URL`: The URL of your deployed backend (you may need to deploy the backend once first to get this URL).
   - `_CLOUDSQL_INSTANCE`: Your Cloud SQL connection name (`project:region:instance`).

## 4. Deploy

Commit your code and push to the `main` branch. Cloud Build will automatically trigger and:
1. Build the Spring Boot container.
2. Build the Vite/React container.
3. Push images to Google Container Registry (GCR).
4. Deploy the backend to Cloud Run (attaching the Cloud SQL instance).
5. Deploy the frontend to Cloud Run.

## 5. Firebase Configuration

Ensure you've whitelisted your Cloud Run frontend URL in the Firebase Console under **Authentication -> Settings -> Authorized domains**. Otherwise, Firebase Phone Auth will fail on production.
