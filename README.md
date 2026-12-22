# Learning Academy Hub

Prime Amigos Phase 1 (V1 Core): a mobile-friendly learning platform with **Practical AI Skills** plus sample Microsoft Official Course tracks **AI-901** and **AI-103**.

Ken can preview the full seeded app on Windows with only Node.js 22 LTS:

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If `DATABASE_URL` is unset, the app runs in **Local Preview Mode** and stores progress, learners, enrollments, and activity in `.data/local-store.json`. A subtle banner reads: `Local Preview Mode — add DATABASE_URL for Azure SQL`. Sample learners use the preview password `LearnHub123`.

## What V1 includes

- 3-language switcher: Traditional Chinese, Simplified Chinese, English
- Quick intake quiz that recommends a starting module
- Seeded Practical AI Skills, AI-901, and AI-103 tracks with lessons, guided labs, and original practice tests
- Module-level Free vs Paid access, with admin grants for paid modules
- Responsive YouTube player using `youtube-nocookie.com`
- Learner registration and sign-in at `/register` and `/login`
- Free vs paid module access, with admin grants for paid modules
- Admin Content Manager at `/admin` for tracks, modules, lessons, labs, questions, learners, and reports
- Admin **Settings** for uploading, previewing, and resetting the top-left brand logo
- Prisma schema for Azure SQL, including Phase 3 `ForumThread` / `ForumPost`
- `src/lib/auth.ts` hook ready for Phase 2 Auth.js (Microsoft, Google, Entra ID)

## Local Windows setup

1. Install [Node.js 22 LTS](https://nodejs.org/).
2. Clone this repository and open PowerShell in the project folder.
3. Run:

```powershell
npm install
npm run dev
```

4. Use the language switcher in the top bar. Take the intake quiz, open a lesson, complete a lab checkpoint, and try a practice test.

No SQL Server install is required for this preview path.

## Optional local SQL Server

```powershell
docker compose up -d
copy .env.example .env
```

Edit `.env` and set:

```env
DATABASE_URL="sqlserver://localhost:1433;database=learningacademy;user=sa;password=Your_strong_Password123;encrypt=true;trustServerCertificate=true"
```

Then:

```powershell
npx prisma db push
npx prisma db seed
npm run dev
```

## Connect Azure SQL Database Free Tier

1. Create a resource group in Azure, preferably East Asia.
2. Deploy the Bicep template:

```powershell
az deployment group create `
  --resource-group learning-academy-hub-rg `
  --template-file infra/main.bicep `
  --parameters infra/main.bicepparam `
  --parameters sqlAdminPassword="<strong-password>"
```

Defaults:

- App Service Linux, Node 22 LTS, SKU `F1` (Free)
- Azure SQL serverless Free Tier with `useFreeLimit: true` and `autoPauseDelay: 15`

To use `Basic` or `S0`, pass `sqlSku=Basic` or `sqlSku=S0`. To change App Service size, pass `appServiceSku=B1`.

3. Allow your client IP on the SQL server firewall if you will run migrations from your PC.
4. Set the App Service `DATABASE_URL` application setting, or use the value written by Bicep.
5. From a machine that can reach Azure SQL:

```powershell
npx prisma db push
npx prisma db seed
```

Connection string format:

```env
DATABASE_URL="sqlserver://YOUR_SERVER.database.windows.net:1433;database=learning-academy-hub-db;user=lahadmin;password=YOUR_PASSWORD;encrypt=true"
```

## Add Prime Amigos YouTube videos

Seeded lessons already use public videos from [https://www.youtube.com/@PrimeAmigos](https://www.youtube.com/@PrimeAmigos).

To add or replace a video:

1. Open `/admin`.
2. Choose the track and module.
3. Paste any of these URL shapes into **YouTube URL**:
   - `https://www.youtube.com/watch?v=VIDEO_ID`
   - `https://youtu.be/VIDEO_ID`
   - `https://www.youtube.com/shorts/VIDEO_ID`
4. Check the live embed preview, then click **Save changes**.

If a lesson has no valid URL, the player shows a prompt to open the Prime Amigos channel and paste a URL in Admin.

## Change the top-left brand logo

1. Open `/admin` and choose **Settings**.
2. Drop or choose a PNG, JPEG, or WebP logo up to 1 MB.
3. Check the light and dark previews, then click **Save logo**.
4. The new logo appears in the learner navbar and the admin sidebar. Use **Reset to default icon** to restore the GraduationCap mark.

In Local Preview Mode the logo is stored in `.data/site-settings.json`. With `DATABASE_URL` set, it is stored in the Azure SQL `SiteSetting` table as a data URL.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm test` | Run unit tests |
| `npm run lint` | Lint the project |
| `npx tsc --noEmit` | Typecheck |
| `npm run build` | Production build |
| `npx prisma db push` | Create/update Azure SQL or local SQL Server tables |
| `npx prisma db seed` | Load Practical AI Skills, AI-901, and AI-103 |

## Azure CI/CD

`.github/workflows/azure-deploy.yml` builds and tests every pull request. Deployment to Azure App Service runs on `main` when these repository secrets exist:

- `AZURE_WEBAPP_NAME`
- `AZURE_WEBAPP_PUBLISH_PROFILE`

## Phase map

- **Phase 1 (this repo):** core learning flows, local preview store, Azure SQL schema
- **Phase 2:** Auth.js with Microsoft, Google, and Entra ID via `src/lib/auth.ts`
- **Phase 3:** community forum using the existing `ForumThread` and `ForumPost` models
