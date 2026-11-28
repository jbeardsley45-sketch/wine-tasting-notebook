# Wine Tasting Notebook — public cloud storage upgrade

This package keeps the existing Wine Tasting Notebook interface and adds shared Netlify Database storage. No password or login is required. Anyone who can open the public site can read, add, edit, and delete tasting records. Do not put private information in this notebook.

## What changes

- Tastings are stored in Netlify Database and shared across devices.
- Existing browser `localStorage` tastings are uploaded automatically the first time the app connects to an empty cloud database.
- If the cloud database already contains tastings, the cloud copy becomes the shared copy on that device.
- Saves and deletes are sent to the cloud. The local browser copy remains as a cache and the existing JSON/CSV export features remain.
- Bottle and label photos are retained as part of each tasting record.
- The tasting form, SAT fields, radar chart, comparison view, region map, and existing lookups remain in place.

## Deploy carefully

**Deploy this package to the Wine Tasting Notebook's Netlify site, not the Gelato Calculator site.** A Netlify deploy replaces the published files for the selected site. If these are currently separate sites, keep them separate.

1. Unzip this package on your Mac.
2. Open Terminal and change into the `wine-notebook-cloud` folder. For example, if it is in Downloads:

   ```bash
   cd ~/Downloads/wine-notebook-cloud
   ```

3. Install the project dependency:

   ```bash
   npm install
   ```

4. Install/use Netlify CLI without a global install:

   ```bash
   npx netlify-cli login
   npx netlify-cli link
   ```

   When prompted, select the **existing Wine Tasting Notebook site**. Double-check the site name before continuing.

5. Deploy the production build (this also applies the Netlify Database migration):

   ```bash
   npx netlify-cli deploy --build --prod
   ```

6. Open the same Wine Tasting Notebook URL. The app will connect to the cloud. On the first successful connection, if the cloud database is empty, it uploads tastings already saved in that browser. Wait for the header status to say `Your tastings uploaded` or `Cloud synced` before closing the page.

7. Open the same URL on another device and refresh. The shared tasting database should appear there too.

## Database and security notes

- This uses Netlify Database (`@netlify/database`) and a public Netlify Function. No environment variables or password are required.
- This is intentionally open: anyone with the URL can read, add, edit, or delete every tasting. A person could also automate requests to the public endpoint. Use only if that is acceptable.
- Netlify Database availability and included usage depend on the Netlify account's current plan/credits. If the database migration or function fails, check the deploy log and your site's Database availability.
- Netlify Functions have request-size limits. The app resizes uploaded photos to a maximum 1000 px edge and JPEG quality 0.78; avoid attaching unusually large numbers of high-detail photos to one tasting.
- Cloud updates are loaded when the app opens. If the notebook is already open on another device while someone changes records, refresh that page to load the latest shared data.
- Keep using Export to download a JSON backup periodically. CSV export is available for spreadsheet use.

## Troubleshooting

- `Cloud unavailable — local only`: open the Netlify deploy log and check that the migration ran and the `wine-tastings` function deployed.
- If `npx netlify-cli link` shows multiple sites, stop and confirm the Wine Tasting Notebook site before linking.
- If the app was previously used at a different URL/domain, its old `localStorage` is tied to that old origin. Open the old site and export JSON, or keep the old site accessible until its records have been migrated. The automatic first-run migration can only see local data stored under the same browser origin as the new deployment.
