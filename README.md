# ImageWeb

A small photo gallery. You upload a photo, Google Cloud Vision suggests tags for it, and you find photos again by searching for a tag.

Built with React, Supabase and a small Express server. It is a learning project, and every decision made along the way is written down in [`docs/`](docs/).

## What it does

- **Upload photos.** Files are stored in a Supabase Storage bucket and listed newest first.
- **Auto-tagging.** After an upload, the photo is sent to Google Cloud Vision (label detection). The 5 most confident labels (score 0.7 or higher) are saved as the photo's tags. If tagging fails or finds nothing confident, the photo is saved as `untagged` and the upload still succeeds.
- **Search by tag.** Type in the search box, or click a tag chip on any photo. Search is not case sensitive, and typing `untagged` finds untagged photos.
- **Delete.** Each photo has a Delete button with a confirmation prompt.
- **Friendly states.** "No photos yet" and "No photos match" messages, upload status messages, and a layout that goes from 3 columns to 2 to 1 on tablets and phones.

## How it fits together

```
Browser (React + Vite)
   |-- photos table and photos bucket ---->  Supabase
   '-- POST /tag  (photo as base64) ------>  Express server  ---->  Google Cloud Vision
                                              (keeps the Vision key off the browser)
```

The Vision key lives only in `backend/.env`. The browser never sees it, which is the reason the Express server exists.

## Run it locally

You need a recent Node.js (it was built and tested on v24), a free [Supabase](https://supabase.com) project, and (for tagging) a Google Cloud Vision API key.

### 1. Supabase

1. Create a Storage bucket named `photos` and make it **public**.
2. Create a table named `photos` with these columns:
   - `id` (auto-generated number, primary key)
   - `url` (text), the public URL of the file
   - `tags` (text), comma separated, for example `Dog, Snout`
   - `created_at` (timestamp, default `now()`)
3. Add row level security policies for the public (anon) key so the app can work:
   - **read** and **insert** on the `photos` table
   - **insert** on `storage.objects` for the `photos` bucket

   Delete needs three more policies (delete on the table, delete and select on the bucket). They are in [`docs/frontend-worklog.md`](docs/frontend-worklog.md) under item 8, together with the reason they are risky on a public site.

### 2. The front end

```bash
npm install
cp .env.example .env     # then fill in your Supabase URL and public key
npm run dev              # http://localhost:5173
```

### 3. The tagging server (optional)

Without this, photos still upload and show as `untagged`.

```bash
cd backend
npm install
cp .env.example .env     # then fill in VISION_API_KEY
node server.js           # http://localhost:3000
```

## Project status

This is honest about what has and has not been proven.

**Checked by hand in a browser:** upload, newest-first order, search, tag chips, delete, empty states, upload failure messages, the fallback to `untagged` when the server is down or a photo is too large, and the phone, tablet and desktop layouts.

**Not yet proven:** the real Google Vision call. The code is written and its error paths are tested, but it has not run against the live Vision API because no key was available while building. The confidence cut-off (0.7) is a starting point, not a measured value. There are no automated tests.

**Known limits**
- The tagging address is hard coded to `http://localhost:3000/tag`, so a deployed copy needs the tagging code moved to a server route first.
- Photos larger than about 7.5 MB upload fine but are not tagged (the server accepts 10 MB of base64).
- The app has no login. For the demo deployment the public Supabase key was allowed to insert, and (later, knowingly) to delete. Add Supabase Auth and restrict those policies before using this for anything real.
- A live demo exists but is access restricted. Ask if you would like to see it.

## Docs

| File | What it holds |
|---|---|
| [`CONTEXT.md`](CONTEXT.md) | The glossary: Photo, Label, Tag, Untagged |
| [`docs/auto-tagging-worklog.md`](docs/auto-tagging-worklog.md) | How auto-tagging was built, line by line, with the decisions and tests |
| [`docs/frontend-worklog.md`](docs/frontend-worklog.md) | The front-end work: eight items, decisions and the delete permissions |
| [`docs/deploy-worklog.md`](docs/deploy-worklog.md) | Putting it on Vercel for a demo, plus a log of every decision |
| [`docs/adr/`](docs/adr/) | Short records of the three biggest decisions |

## Tech

React 19, Vite, Supabase (database and storage), Express 5, Google Cloud Vision.
