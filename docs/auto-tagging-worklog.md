# Auto-tagging worklog

A full record of the work Claude did on 2026-11-27 to add automatic photo tagging to ImageWeb. It covers the starting point, how complete the project was before and after, every decision and why it was made, every changed line, what has been tested and what is still left.

The project's own words (Photo, Label, Tag, Untagged) are defined in [CONTEXT.md](../CONTEXT.md).

---

## 1. Where things stand

- **Written:** code for all four steps you asked for. That's `POST /tag` on the backend, the curl test procedure, `Upload.jsx` saving real tags with an `untagged` fallback, and tags shown under each photo.
- **Not yet proven against the real Vision API:** `backend/.env` was empty (0 bytes) and Supabase was paused, so no real photo has been tagged yet.
- **Checked in the browser (later the same day):** with Supabase back on and both servers running, the gallery layout, search, and the browser-to-backend connection all work (section 8a).
- **Tested without auto-tags, at your request:** two test uploads, one with the backend up but no key and one with the backend stopped, were both saved and shown as `untagged`. Both are still in your gallery as `claude-test-1-backend-on.png` and `claude-test-2-backend-off.png`.
- **Not done, on purpose:** nothing committed to git, no packages installed, `App.css` untouched.

---

## 2. Copy of the original code (before Claude touched anything)

**Where:** `/home/jacob/Projects/imageweb/imageweb-before-claude-2026-11-27/`

The copy sits next to the project folder rather than inside it, so it can't be committed by accident and ESLint won't lint it.

**How it was made:** `git archive HEAD | tar -x -C <folder>`. This writes out the files of your last commit (`20944da add Express backend skeleton`) and changes nothing in git.

**Why that commit is exactly the "before" state:**
1. `git status` listed only the 3 files Claude edited and the 2 docs Claude created, so your working tree matched the last commit when Claude started.
2. `git diff HEAD` contains only Claude's edits. It's reproduced in the appendix.
3. A file-by-file comparison with your own `imagewebzip.zip` found every file identical. The only difference is that the zip has no `.gitignore`.
4. `diff -r` between the copy and the current project shows exactly 3 changed files (`backend/server.js`, `src/components/Upload.jsx`, `src/components/Gallery.jsx`) and 2 new items (`CONTEXT.md`, `docs/`).

**Left out of the copy, on purpose:**

| Left out | Why |
|---|---|
| `.env`, `backend/.env` | Secrets shouldn't be copied around, and both files are unchanged in the project anyway. |
| `node_modules/` | Installed packages. `npm install` rebuilds them, and nothing was installed or changed. |
| `.git/` | The history stays in the project itself. |

**To go back to the original.** This overwrites Claude's changes, so only run it if you want that:
```bash
git restore backend/server.js src/components/Upload.jsx src/components/Gallery.jsx
```
You can also copy individual files back from the snapshot folder.

---

## 3. Completion percentage

**Your estimate for the whole project: 80% built.** The front end is still a very rough template, and you count that. The checklist below only covers the auto-tagging work (your four steps plus what already worked), so it reads higher (92%) because it doesn't count front-end polish. When the two numbers disagree, yours is the one for the whole project.

**How the checklist is measured.** The project is what you described: *"upload a photo, auto-tag it with Google Cloud Vision, search by tag"*, plus your four steps. That makes 12 checklist items, each worth the same. The percentage is items ÷ 12. It doesn't measure lines of code or hours. There are two numbers:

- **Built:** the code is written.
- **Proven:** the item has been seen working, either because you said it already worked or because Claude tested it.

Key: ✅ working / proven, 🔨 built but not proven end-to-end, ❌ not started.

| # | Item | Before Claude | Now |
|---|---|---|---|
| 1 | Gallery loads photos from Supabase and shows them | ✅ (but with a class-name typo, so the photo styling never applied) | ✅ typo fixed; checked in the browser¹ |
| 2 | Search box filters photos by tag | ✅ | ✅ checked in the browser with the new card markup |
| 3 | Upload to Storage, get public URL, insert row | ✅ | ✅ re-checked with two test uploads that survived a page reload |
| 4 | Gallery refreshes after an upload | ✅ | ✅ checked: each test photo appeared without reloading the page |
| 5 | Consistent `if (error) { console.error; return; }` handling | ✅ | ✅ |
| 6 | Express backend skeleton on :3000 (cors, JSON, `GET /`) | ✅ | ✅ |
| 7 | Step 1: `POST /tag` calls Vision, returns up to 5 labels scoring ≥ 0.7, handles errors cleanly | ❌ | 🔨 the input check and missing-key paths are tested; the real Vision call isn't |
| 8 | Step 2: curl test procedure | ❌ | ✅ written, and its large-body method tested with 4 MB |
| 9 | Step 3: Upload calls `/tag` and saves the tags | ❌ | 🔨 |
| 10 | Step 3: a `/tag` failure still saves the photo as `untagged` | ❌ | ✅ checked both ways: backend up with no key, and backend stopped (section 8a) |
| 11 | Step 4: tags shown on each photo card | ❌ | ✅ checked in the browser |
| 12 | End to end: a real photo uploaded through the app gets real tags that show up and can be searched | ❌ | ❌ |

¹ Step 4 changed the card markup, so item 1 was re-checked in the browser the same day (section 8a). It passes.

| | Built | Proven |
|---|---|---|
| **Before Claude** | **50%** (6 of 12) | 50% |
| **Now** | **92%** (11 of 12) | **75%** (9 of 12), up from 58% after the browser checks and tests without auto-tags |
| **Target** | **100%** | **100%** |

**What "before" meant in practice:** everything except auto-tagging worked. Search worked too, but every photo was saved as `untagged`, so there was nothing useful to search for.

**What's needed to reach 100%:** no more code. The work that's left is testing:
1. Save `VISION_API_KEY=...` in `backend/.env`.
2. Turn Supabase back on. *(Done: you turned it back on later the same day.)*
3. Run the step 2 curl tests. This proves item 7. Claude can run them for you without ever displaying the key.
4. Upload one photo with the backend running and one with it stopped. This proves items 9 to 12.

No features beyond your four steps will be added.

---

## 4. What happened, in order

1. **Read the code.** Claude read everything in `src/` and `backend/`, plus `App.css` (read only). The `.env` files were checked for size and variable names only, so their values were never shown.
2. **Findings at the start:**
   - `backend/.env` was empty (0 bytes), even though the brief said the key was in it.
   - `server.js` imported `dotenv` but never called `dotenv.config()`, so the key could never have loaded.
   - `.gitignore`'s `.env` line covers both `.env` files, confirmed with `git check-ignore`, and no `.env` file has ever been committed.
   - Node v24.22.2 has `fetch` built in, so no HTTP package was needed.
   - `backend/node_modules` was already installed.
3. **Step 1.** Claude wrote `POST /tag`, ran `node --check`, and smoke-tested the two paths that don't need a key: an empty body gives 400, and no key gives 500.
4. **Project goal.** The goal was described back and confirmed, with the addition that tags are accepted off the confidence score. That is the `MIN_SCORE` filter.
5. **Grilling session** (`/grill-with-docs`). Claude asked nine design questions and you accepted all the recommendations. They're listed in section 5.
6. **Docs.** Claude wrote the `CONTEXT.md` glossary and ADR 0001.
7. **Steps 3 and 4.** Claude changed `Upload.jsx` and `Gallery.jsx`.
8. **Checks.** ESLint, `node --check`, a check that your Chrome supports `file.bytes()` and `toBase64()`, and a 4 MB body pushed through the curl method.
9. **Snapshot and worklog.** Claude made the snapshot and wrote this worklog, then added the full grilling session (Appendix A).
10. **Browser check.** With Supabase back on, Claude started both servers through the desktop app's preview tool and checked the gallery, search and the browser-to-backend link. The config is in `~/Projects/imageweb/.claude/launch.json`, outside the repo. Nothing was uploaded at this point, because an upload adds a real photo to your gallery.
11. **Testing without auto-tags.** You put the whole project at 80% built because the front end is a rough template, and asked for it to be tested without auto-tags. Claude ran:
    - two test uploads, with the backend up but no key, then with the backend stopped
    - an oversized-photo request straight to `/tag`
    - a page reload, to confirm the test rows really saved in Supabase
    - four searches

    All of them passed (section 8a). The test uploads were generated images, injected into the file input from the page's console because the browser pane has no file picker Claude can use.

---

## 5. Every decision

### 5a. Decided by Claude while writing step 1

You later chose to keep all of these in the grilling session (Q2).

| # | Decision | Alternatives | Why |
|---|---|---|---|
| D1 | Call `dotenv.config()` near the top of `server.js` | Build an exact path to the file with `import.meta.dirname` | It was imported but never called, so the key could never load. The plain call is one line. Downside: you must start the server from inside `backend/`, because `dotenv` reads `.env` from the folder you start Node in. |
| D2 | Read the key once into `const VISION_API_KEY` at startup | Read `process.env` inside the handler | It works the same way, and a named constant is easier to read. You do need to restart the server after editing `.env`. |
| D3 | The client sends `{ "image": "<raw base64>" }` and gets back `["Dog","Snout"]`. Errors come back as `{ "error": "<message>" }` | Send the Supabase URL; return a comma-separated string | Your brief says Vision can't fetch the Supabase URL. The `data:...;base64,` prefix a browser adds is rejected by Vision, so the server expects base64 without it. Returning an array leaves it to the client to decide how tags are stored (Q6). |
| D4 | `MAX_LABELS = 5`, sent to Vision as `maxResults` | Ask Vision for more labels and keep the first 5 in our own code | Vision already returns its top N labels, so asking for 5 gives the same result with less code. Your brief asked for "about 5". |
| D5 | `MIN_SCORE = 0.7` | 0.5 (more tags, more of them wrong) or 0.8+ (fewer tags) | Vision's score is its confidence that a label fits. Labels for the main subject usually score above about 0.85, and vague or wrong ones tend to fall below about 0.7. Search depends on tags, and a wrong tag puts a photo in the wrong results, which is worse than a missing tag. 0.7 is a starting point that hasn't been measured on your photos yet. The step 2 raw-scores test is how you'd tune it. |
| D6 | Send the key in the `X-Goog-Api-Key` header | `?key=` in the URL, which is what your original curl test used | Google accepts both. URLs often end up in logs and error messages, and headers usually don't. |
| D7 | Status codes 400, 500 and 502 | 500 for everything | Each code tells you where to look. **400** means the caller made a mistake (no image). **500** means our server is misconfigured (no key). **502 "Bad Gateway"** means Vision failed or couldn't be reached. |
| D8 | Two separate Vision error checks | One combined check using an `\|\|` trick | **`visionData.error`** means Vision refused the whole request: bad key, API not enabled, quota exhausted, broken base64. **`responses[0].error`** means the request was accepted but this image failed. That one arrives with HTTP 200, so it's easy to miss. Two plain `if` checks are easier to follow than one clever line. |
| D9 | Full error details go to the server log; the client gets a short generic message | Pass Google's message straight to the browser | The server terminal is where you debug, and the browser doesn't need Google's internal details. This uses the same `if (error) { console.error(...); return; }` shape as your Supabase code. |
| D10 | No labels returns `[]` with status 200 | Treat no labels as an error | Finding nothing is a valid result, not a failure. `\|\| []` is needed because Vision leaves out `labelAnnotations` entirely when it finds nothing. The client decides what to store; Q3 settled on `untagged`. |
| D11 | `try/catch` around `fetch` and `.json()`, with `let visionData` declared before the `try` | No `try/catch` | `fetch` throws when it can't reach Vision, and `.json()` throws if the reply isn't JSON. A variable declared inside the `try { }` block would disappear when the block ends. |
| D12 | Keep the existing `10mb` JSON limit | Raise it | Base64 is about a third bigger than the file, so 10 MB fits photos up to about 7.5 MB. Vision's own request limit is also about 10 MB, so raising ours wouldn't help. |
| D13 | Use Node's built-in `fetch` | `axios` or `node-fetch` | Nothing to install (Node 24 has `fetch`), so your rule about asking before installs never came up. |
| D14 | `req.body?.image` | `req.body.image` | Express 5 leaves `req.body` as `undefined` when a request has no JSON body. Without the `?.`, that request would crash instead of getting a clean 400. |

### 5b. Decided by you in the grilling session (all recommendations accepted)

This table is the short version. The full questions, with every option, code sample and recommendation, are in [Appendix A](#appendix-a-the-grilling-session-word-for-word).

| Q | Question | Your decision | Why |
|---|---|---|---|
| Q1 | Pace for steps 2 to 4 | Build all three in one go, then explain each step with its own test checklist | The aim was to go through it all fully. Step 3 doesn't depend on step 2 passing, because a `/tag` failure falls back to `untagged`. |
| Q2 | Is step 1 too complicated? | Keep it as it is | Each extra construct (`try/catch`, `let`, `?.`, `\|\| []`, status codes) handles one specific failure, and taking any out makes the endpoint crash instead of failing cleanly. |
| Q3 | Vocabulary and edge cases | Use **Photo, Label, Tag, Untagged**. Nothing confident enough means `untagged`, the same as a failure. Searching `tag` matching untagged photos is acceptable. Photos already uploaded stay untagged. | It gives everyone one word per idea, and each edge case now has a known answer. Re-tagging old photos would be a separate feature. |
| Q4 | Base64 in the browser | `await file.bytes()` then `bytes.toBase64()` | Two lines with no prefix to strip, compared with about 10 lines of `FileReader` and `new Promise`. Your browsers are up to date (Chrome 158, Firefox 160). |
| Q5 | Shape of the failure handling | A `getTags(file)` helper that always returns a string and never throws. Errors are console-only. The backend address is a named constant. | `handleUpload` keeps its step-by-step order with one new line. Console-only matches the rest of the app. An env variable only becomes worth it if you deploy. |
| Q6 | Tag format and card layout | Save with `tags.join(', ')`. Put a `<p>` below the square, inside a new wrapper `<div>`. | The text is readable as it is, and search already trims spaces. `.item` in `App.css` has `overflow: hidden`, so text inside it would be cut off, and `App.css` is off-limits. |
| Q7 | Class-name typo (`item-img` vs `.item-image`) | Fix it | It's one word on an element step 4 already touches. Photos now fill their squares as the CSS intended. |
| Q8 | How to see raw scores for tuning | Call Vision directly with curl, with the key loaded into a shell variable | No code changes needed. |
| Q9 | Record why tags are a text column? | Yes, ADR 0001 | It's hard to reverse, surprising to a future reader, and a real trade-off. Reason: it's the simplest thing that works for a one-person gallery. |

### 5c. Decided for this snapshot and log

| # | Decision | Alternatives | Why |
|---|---|---|---|
| S1 | Snapshot made from the last commit with `git archive` | Copy the folder and undo Claude's edits by hand | It's exact and checkable, it's confirmed by `git status`, `git diff` and your zip, and it changes nothing in git. |
| S2 | Snapshot folder next to the project | Inside the project | It can't be committed by accident, and ESLint and Vite won't pick it up. |
| S3 | Leave out `.env`, `node_modules` and `.git` | Copy everything | Keeps secrets in one place. Packages and history aren't code you wrote. |
| S4 | Completion is measured with a 12-item checklist, with "built" and "proven" counted separately | A single gut-feel number | Anyone can check it, and it doesn't count code as done before it's seen working. |
| S5 | Documentation is a Markdown file in `docs/` | A page outside the repo | It lives with the code it describes, so it's there whenever you look at the project. |

---

## 6. Every change, explained

The exact before/after lines are in the appendix diff, and the original files are in the snapshot folder.

### 6a. `backend/server.js` (step 1)

**Load `.env` and name the settings** (new lines near the top):
```js
// Read backend/.env and copy its values into process.env
dotenv.config();

const VISION_API_KEY = process.env.VISION_API_KEY;
const VISION_URL = "https://vision.googleapis.com/v1/images:annotate";
const MAX_LABELS = 5;
const MIN_SCORE = 0.7;
```
- `dotenv.config()` reads `backend/.env` into `process.env` (D1). On startup it prints `injected env (N) from .env`, where N is a count and never the values. N should be 1.
- The four constants name the key, the Vision address, the label count and the confidence threshold (D2, D4, D5).

**The new route.** The handler is an `async` function so it can `await` the Vision call.
```js
app.post("/tag", async (req, res) => {
```

**Check the input:**
```js
    const imageBase64 = req.body?.image;

    if (!imageBase64) {
        res.status(400).json({ error: "Request body must include 'image' as a base64 string" });
        return;
    }

    if (!VISION_API_KEY) {
        console.error("VISION_API_KEY is not set in backend/.env");
        res.status(500).json({ error: "Server is missing its Vision API key" });
        return;
    }
```
- `express.json()` has already turned the JSON body into `req.body`, and `?.` guards against a missing body (D14).
- No image gives 400. No key gives 500 and logs that the key is missing, but never logs the key itself (D7, D9).

**Build Vision's request.** This is the same shape as your original curl test:
```js
    const visionRequestBody = {
        requests: [
            {
                image: { content: imageBase64 },
                features: [{ type: "LABEL_DETECTION", maxResults: MAX_LABELS }],
            },
        ],
    };
```
- `requests` is an array because Vision can handle several images in one call. We send one.
- `maxResults` asks for Vision's top 5 guesses (D4).

**Call Vision:**
```js
    let visionData;
    try {
        const visionResponse = await fetch(VISION_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": VISION_API_KEY,
            },
            body: JSON.stringify(visionRequestBody),
        });
        visionData = await visionResponse.json();
    } catch (error) {
        console.error("Error calling Vision API:", error.message);
        res.status(502).json({ error: "Could not reach Vision API" });
        return;
    }
```
- The key goes in a header, not the URL (D6).
- `JSON.stringify` turns the object into the text that actually gets sent.
- `catch` handles network failures and replies that aren't JSON (D11).
- `fetch` does **not** throw when Vision answers with an error such as 403, which is why the next checks exist.

**Two kinds of Vision error** (D8):
```js
    if (visionData.error) {
        console.error("Vision API error:", visionData.error.message);
        res.status(502).json({ error: "Vision API rejected the request" });
        return;
    }

    const imageResult = visionData.responses[0];

    if (imageResult.error) {
        console.error("Vision could not process the image:", imageResult.error.message);
        res.status(502).json({ error: "Vision could not process the image" });
        return;
    }
```

**Turn labels into tags:**
```js
    const labels = imageResult.labelAnnotations || [];
    const confidentLabels = labels.filter((label) => label.score >= MIN_SCORE);
    const tags = confidentLabels.map((label) => label.description);

    res.json(tags);
});
```
- `|| []` covers Vision finding nothing (D10).
- `filter` keeps labels scoring at least 0.7, `map` keeps only the label text, and `res.json` sends back something like `["Dog","Golden retriever","Snout"]`.

### 6b. `src/components/Upload.jsx` (step 3)

**Your outline comment** gets one new line, so it still matches what the code does:
```js
//upload file to stroage
//get public URL
//ask the backend for tags
//insert the row
```

**The backend address** (Q5):
```js
const TAG_URL = "http://localhost:3000/tag";
```

**The `getTags` helper.** It sits above the component because it doesn't need any props or state.
```js
const getTags = async (file) => {
    try {
```
Everything that can fail is inside one `try`, so any failure ends up in `catch` and returns `'untagged'`.

```js
        const bytes = await file.bytes();
        const imageBase64 = bytes.toBase64();
```
`file.bytes()` gives the photo's raw bytes, and `.toBase64()` turns them into base64 text with no `data:` prefix (Q4).

```js
        const response = await fetch(TAG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageBase64 })
        });
```
These are the same three things your curl test sends: `-X POST`, `-H "Content-Type..."` and `-d`. The browser is allowed to call port 3000 from Vite's port because the server already has `app.use(cors())`.

```js
        if (!response.ok) {
            const errorBody = await response.json();
            console.error('Error tagging photo:', errorBody.error);
            return 'untagged';
        }
```
`fetch` doesn't throw on 400 or 500 responses, so we check `response.ok`, which is true for statuses 200–299. On failure it logs the server's message, such as "Server is missing its Vision API key", and returns `'untagged'`.

```js
        const tagList = await response.json();

        if (tagList.length === 0) {
            return 'untagged';
        }

        return tagList.join(', ');
```
An empty list means Vision found nothing confident enough, so the photo is `untagged` (Q3). Otherwise `["Dog", "Snout"]` becomes `"Dog, Snout"` (Q6).

```js
    } catch (error) {
        console.error('Error tagging photo:', error);
        return 'untagged';
    }
};
```
This catches the backend not running (`fetch` throws), a reply that isn't JSON, or a browser without `bytes()` or `toBase64()`.

**Inside `handleUpload`** there are two changes:
```js
        const tags = await getTags(file);

        const { error: insertError } = await supabase.from('photos').insert({
            url: urlData.publicUrl,
            tags: tags
        });
```
The order is now: upload to Storage, get the URL, get the tags, insert the row. `getTags` never throws, so the insert always runs and an upload is never lost.

| What happens | Browser console | Saved as |
|---|---|---|
| Everything works | nothing | `Dog, Golden retriever, Snout` |
| Nothing confident enough | nothing | `untagged` |
| Backend error (no key, Vision refused) | `Error tagging photo: <server's message>` | `untagged` |
| Backend not running | `Error tagging photo: TypeError: ...` | `untagged` |
| Photo bigger than about 7.5 MB | `Error tagging photo: SyntaxError: ...` (see section 9) | `untagged` |

### 6c. `src/components/Gallery.jsx` (step 4)

Before:
```jsx
<div className="item" key={photo.id}>
    <img src={photo.url} className="item-img" alt={photo.tags} />
</div>
```
After:
```jsx
<div key={photo.id}>
    <div className="item">
        <img src={photo.url} className="item-image" alt={photo.tags} />
    </div>
    <p>{photo.tags}</p>
</div>
```
- **New outer `<div key={photo.id}>`:** this is now the grid cell. `key` moved here because React needs it on the outermost element that `map` returns.
- **`<div className="item">`:** unchanged, still the square. It has `overflow: hidden` in `App.css`, so the tags must go outside it (Q6).
- **`item-img` changed to `item-image`:** the typo fix. `.item-image` makes the photo fill the square with a centred crop, and the hover dimming now works (Q7).
- **`<p>{photo.tags}</p>`:** shows the stored text as it is. Older photos show `untagged`.
- **`alt={photo.tags}`:** unchanged, but the alt text now describes the photo, for example "Dog, Golden retriever".

---

## 7. New files

| File | What it is |
|---|---|
| [`CONTEXT.md`](../CONTEXT.md) | Glossary of Photo, Label, Tag and Untagged. Words only, no implementation details. |
| [`docs/adr/0001-tags-as-comma-separated-text.md`](adr/0001-tags-as-comma-separated-text.md) | Records why tags are one text column and not a Postgres array or a separate table. |
| `docs/auto-tagging-worklog.md` | This file. |
| `~/Projects/imageweb/.claude/launch.json` (outside the repo) | Tells the Claude desktop app how to start the backend and the Vite dev server for previews. It isn't part of your project and git never sees it. |

---

## 8. Testing

### 8a. Already checked by Claude

| Check | Result |
|---|---|
| `node --check backend/server.js` | Passes |
| `POST /tag` with `{}` | 400 `Request body must include 'image' as a base64 string` |
| `POST /tag` with an image and no key | 500 `Server is missing its Vision API key`; the server log says the key isn't set |
| `POST /tag` with a 4 MB body sent with `-d @file` | Reached the key check, so the body was parsed |
| ESLint on `Upload.jsx` and `Gallery.jsx` | No problems |
| Headless Chrome 158: `Blob.prototype.bytes`, `Uint8Array.prototype.toBase64` | Both exist; `[104,105]` gave `aGk=`, which is correct |
| Firefox 160 | Installed; the APIs weren't run there directly |
| Snapshot against git and your zip | Identical (the zip just has no `.gitignore`) |
| Gallery in the browser pane (both servers running, Supabase on) | All 8 photos load. Each image fills its 292×292 square (`item-image`, `object-fit: cover`), the tags sit in a `<p>` below the square, there's no sideways scrolling, and there are no console errors. |
| Search with the new card markup | Typing `coffee` leaves only the "tea, coffee" photo, and clearing the box brings back all 8. |
| The page calling `/tag` from Vite's port (CORS) | Reached the backend and got `500 {"error":"Server is missing its Vision API key"}`. That's exactly the reply that makes `getTags` fall back to `untagged`. |
| `file.bytes()` and `toBase64()` in the app's own browser | Both present |

**Tested without auto-tags (requested by you, same day):**

| Test | Result |
|---|---|
| **Upload 1, backend up, no key** (`claude-test-1-backend-on.png`) | 8 photos became 9 without a reload, and the new photo shows `untagged`. Browser console: `Error tagging photo: Server is missing its Vision API key`. Backend log: `VISION_API_KEY is not set in backend/.env`. |
| **Upload 2, backend stopped** (`claude-test-2-backend-off.png`) | The backend was confirmed unreachable first. 9 photos became 10, and the new photo shows `untagged`. Browser console: `Error tagging photo: TypeError: Failed to fetch`, thrown in `getTags` and caught there. |
| **Page reload** | All 10 photos come back, and both test photos are still `untagged`, so the rows really are saved in Supabase, not just held on screen. |
| **Oversized photo** (8 MB, sent straight to `/tag`, nothing saved) | Base64 makes it 10.7 MB, which is over the 10 MB limit. Express replied `413` with an HTML page, and reading that as JSON throws `SyntaxError: Unexpected token '<'`. That's exactly what `getTags` catches before falling back to `untagged`, as predicted in section 9. |
| **Search `untagged`** | 7 photos (5 old, 2 test), all `untagged` |
| **Search `SUNSET`** (capitals) | 1 photo, "beach, sunset", so search ignores case |
| **Search `zebra`** | 0 photos, shown as an empty page (see section 9) |
| **Clearing the search** | All 10 photos come back |

**How the test uploads were done:** the browser pane has no file picker Claude can drive. So for each test, Claude drew a small labelled image on a canvas in the page, put it into the file input with `DataTransfer`, and fired the input's `change` event. That runs your real `handleUpload` code, exactly as if you'd picked the file yourself.

**Not tested yet:** a real Vision call, so items 7, 9 and 12. These need the key.

### 8b. Step 2: curl tests (proves item 7)

Start the server from `backend/`, because that's where `dotenv` looks for `.env`:
```bash
cd ~/Projects/imageweb/imageweb/backend
node server.js
```
You should see `injected env (1) from .env`.

In a second terminal, swapping in your own photo's path:

**A. A real photo returns tags.** `-w0` stops `base64` from adding line breaks, which would break the JSON. The body goes into a file because Linux limits one command argument to about 128 KB.
```bash
printf '{"image":"%s"}' "$(base64 -w0 ~/Pictures/dog.jpg)" > /tmp/tag-body.json
curl -X POST localhost:3000/tag -H "Content-Type: application/json" -d @/tmp/tag-body.json
```
Expected: something like `["Dog","Golden retriever","Snout"]`.

**B. No image returns 400:**
```bash
curl -X POST localhost:3000/tag -H "Content-Type: application/json" -d '{}'
```

**C. Not an image returns 502.** `aGVsbG8=` is the word "hello" in base64. The server terminal shows Vision's reason.
```bash
curl -X POST localhost:3000/tag -H "Content-Type: application/json" -d '{"image":"aGVsbG8="}'
```

**D. Raw scores, for tuning 0.7.** This asks Vision for 10 labels so you can see where the scores drop off:
```bash
source ~/Projects/imageweb/imageweb/backend/.env
printf '{"requests":[{"image":{"content":"%s"},"features":[{"type":"LABEL_DETECTION","maxResults":10}]}]}' "$(base64 -w0 ~/Pictures/dog.jpg)" > /tmp/vision-body.json
curl -s -X POST https://vision.googleapis.com/v1/images:annotate -H "Content-Type: application/json" -H "X-Goog-Api-Key: $VISION_API_KEY" -d @/tmp/vision-body.json | jq '.responses[0].labelAnnotations[] | {description, score}'
unset VISION_API_KEY
```
If `jq` complains about `null`, run the curl without the `| jq ...` part to see Vision's error.

### 8c. Step 3: upload test (proves items 9, 10 and 12)

You'll need Supabase on, the backend running and `npm run dev`.

1. Upload a photo. In the Supabase table editor, the new row's `tags` should be something like `Dog, Golden retriever, Snout`.
2. Stop the backend with Ctrl+C and upload a different photo. The browser console should show `Error tagging photo: ...`, and the photo should still appear, saved as `untagged`.

### 8d. Step 4: display test (proves items 11, 12 and re-checks item 1)

1. Each photo fills its square and shows its tags underneath. Older photos show `untagged`.
2. Type one of the new tags in the search box. Only matching photos should stay.

---

## 9. Noticed but deliberately not changed

These are outside the four steps, so they were only noted. Fixing any of them is your call.

| What | Where | Effect |
|---|---|---|
| `backend/.env` is empty | `backend/.env` | Tagging can't work until the key is saved. Every upload gets `untagged`. |
| Photos bigger than about 7.5 MB | `server.js` 10 MB limit (D12) | Express rejects the request with an HTML error page. `getTags` can't read that as JSON, so it logs a confusing `SyntaxError` and saves `untagged`. The upload is still kept. A test on the same day confirmed this (section 8a). Express also prints a long `PayloadTooLargeError` stack trace in the backend terminal, which looks alarming but is harmless. |
| Choosing the same file twice in a row does nothing | `Upload.jsx` file input | Most browsers don't fire `onChange` when the selected file hasn't changed. Pick a different file between tests. |
| Gallery order isn't guaranteed | `Gallery.jsx` `select('*')` with no `.order(...)` | New photos may not appear first. |
| A failed insert leaves a file in Storage with no row | `Upload.jsx` (this was already the case) | That file never shows in the gallery. |
| `photo.tags.toLowerCase()` crashes if a row's tags are `NULL` | `Gallery.jsx` search filter | The app always writes a string, so this can only happen if a row is edited by hand in Supabase. |
| Invalid media query `@media screen and(max-width: 600px)` (no space after `and`) | `App.css` line 64 | Browsers ignore that rule. `App.css` is off-limits. |
| CSS for features that don't exist (`.delete-button`, `.add-photo-button`, `#addPhotoInput`, `.nav-links`, `.navbar-logo`, `.profile-photo`) | `App.css` | No effect. Probably left over. |
| No `start` script, and `"main": "index.js"` doesn't match `server.js` | `backend/package.json` | No effect. You start the server with `node server.js` from `backend/`. |
| Comment typo "stroage" | `Upload.jsx` line 1 | Your note, left as you wrote it. |
| README is still the Vite template | `README.md` | It doesn't describe ImageWeb. |
| Short searches match a lot (for example, `tag` matches `untagged`) | `Gallery.jsx` uses `includes` | Accepted in Q3. |
| Photos uploaded before this change stay `untagged` | Supabase `photos` table | Accepted in Q3. Re-tagging them would be a separate feature. |
| Three photos have tags that don't match what's in them: a tree tagged "beach, sunset", a person in a canoe tagged "tea, coffee", and a beach tagged "car, bike" | Supabase `photos` table | These are the three oldest rows (14 July 2026). Their image URLs end in `400?random=1`, `2` and `3`, which looks like a random placeholder-image service, so the tags were sample data and aren't tied to the pictures. Searching those words finds the wrong photos. (Corrected on 2026-11-27 during front-end item 1. An earlier guess said "typed in by hand".) |
| The same apple photo appears at least three times | Supabase `photos` table | Probably repeat test uploads. Each upload gets its own row because the file name includes `Date.now()`. |
| Two test photos left in the gallery: `claude-test-1-backend-on.png` (green) and `claude-test-2-backend-off.png` (red) | Supabase `photos` table and `photos` bucket | Added by Claude's tests. They're left in place until you decide, because removing them is a permanent delete. |
| A search with no matches shows a blank page with no message | `Gallery.jsx` | Part of the front end still being a rough template. |
| Nothing on screen tells you when an upload is in progress, succeeded or failed | `Upload.jsx` | Errors only appear in the browser console. Also part of the rough front end. |

---

## 10. How the API key is kept safe

- **Where it lives:** only in `backend/.env`. `.gitignore`'s `.env` line covers it (confirmed with `git check-ignore`), and no `.env` file has ever been committed (`git ls-files`).
- **Never displayed:** Claude only checked the file's size and whether a `VISION_API_KEY=` line exists.
- **Sent in a header:** the server sends the key in the `X-Goog-Api-Key` header, never in the URL.
- **Never logged:** no log line prints the key. The missing-key log only says that it's missing.
- **Error details stay on the server:** Google's error messages are logged on the server only, and the browser gets short generic messages.
- **Raw-scores test (8b D):** the key goes into a shell variable with `source`. It's never echoed, your shell history stores the text `$VISION_API_KEY` rather than the key, and `unset` removes it afterwards. It does show up in the process list for the second or so curl runs, which is fine on a single-user machine.
- **Snapshot:** the snapshot folder contains no `.env` files.

---

## Appendix A: the grilling session, word for word

**How it ran.** You typed `/mattpocock-skills:grill-with-docs`, which loaded two skills:
- **grilling:** ask about every open design decision in rounds, with a recommended answer for each, and build nothing until you confirm.
- **domain-modeling:** pin down the project's vocabulary in `CONTEXT.md`, and offer an ADR only for decisions that are hard to reverse, surprising and a real trade-off.

Before asking anything, Claude looked up the facts itself: that there was no `CONTEXT.md` and no `docs/adr/` yet, what `App.css` does to `.item`, and that `backend/.env` was empty. That way the questions only covered decisions.

None of the nine questions depended on another's answer, so they were all asked in one round. After your answer, no new questions came out of it, so the session ended there.

### The round, as asked

`backend/.env` is still empty (0 bytes), so remember to save the key before step 2.

❓ **Q1** - **Pace**: You said "go through it all fully". Do you want me to:
- (a) build steps 2, 3 and 4 in one go, then explain each step with its own test checklist, or
- (b) keep pausing after each step so you can test it before I start the next?

➡️ (a). You asked to go through it all, and step 3 doesn't depend on step 2 passing: if `/tag` fails, the upload still saves as `untagged`. Each step still gets its own explanation and tests.

---

❓ **Q2** - **Is step 1 too complicated?** `/tag` uses five things your current code doesn't:
- `try/catch`: `fetch` throws when it can't reach Vision. Supabase returns `{ error }` instead, which is why you haven't needed this before.
- `let visionData` before the `try`, so the value still exists after the block ends.
- `req.body?.image`, so a request with no JSON body doesn't crash.
- `|| []`, for when Vision finds no labels.
- `res.status(400 / 500 / 502)`.

Should I (a) keep it as it is, or (b) simplify it, which would mean dropping some of that error handling?

➡️ (a). Each of those lines handles one specific failure you asked for ("handle Vision errors cleanly"), so taking any out makes the endpoint crash instead of failing cleanly. If one of them still doesn't make sense, tell me which and I'll go through it again.

---

❓ **Q3** - **Names for things**: I'm proposing these as the project's vocabulary and would write them into a `CONTEXT.md` glossary:
- **Photo**: an uploaded picture, meaning the file in the `photos` bucket plus its row. *Avoid:* image, picture.
- **Label**: one of Vision's guesses about what's in a photo, with a confidence score.
- **Tag**: a label we kept because its score reached the threshold. Tags are stored on the photo and used for search.
- **Untagged**: a photo with no tags, stored as the word `untagged`.

Three cases to check against those definitions:
1. Vision works, but its best label for a beach photo scores 0.62. Nothing passes, so the photo is `untagged`, exactly as if the backend had been down. Is it fine to treat those two cases the same?
2. Search matches any tag that *contains* what you type, so searching `tag` shows every untagged photo. Is that acceptable?
3. Photos you've already uploaded stay `untagged`. Tagging them afterwards would be a separate feature. Agreed?

➡️ Use those four terms, and yes to all three cases. The search behaviour in case 2 is how search already works, so I'm only pointing it out.

---

❓ **Q4** - **Turning the file into base64 in the browser**: There are two ways.

(a) Two lines. These only work in recent browsers, but current Chrome, Firefox and Safari all have them:
```js
const bytes = await file.bytes();
const imageBase64 = bytes.toBase64();
```
(b) `FileReader`. This works in every browser, but it needs a `new Promise` wrapper and has to strip the `data:image/jpeg;base64,` prefix:
```js
const readFileAsBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
};
```

➡️ (a). It's much simpler to follow, and you're the only user, on an up-to-date browser. I'll check it works in your browser while building.

---

❓ **Q5** - **How `Upload.jsx` handles a `/tag` failure**: The new part has to cope with three failures: the backend is down (`fetch` throws), `/tag` returns an error status, or Vision returns no tags. In every case it should still save the row as `untagged`. There are two ways to lay that out:
- (a) A small helper, `getTags(file)`, in `Upload.jsx`. It always returns a tags string and never throws, so `handleUpload` gets just one new line: `const tags = await getTags(file);`
- (b) Put the `try/catch` and the checks directly inside `handleUpload`.

Two smaller choices go with this. Failures go to `console.error` only, like the rest of the app, with no message on screen. The backend address is a named constant at the top of the file, `const TAG_URL = "http://localhost:3000/tag";`, not an env variable.

➡️ (a), with console-only errors and the hardcoded constant. The helper keeps `handleUpload` in the same step-by-step order it has now. The env variable only becomes worth it if you ever deploy this somewhere.

---

❓ **Q6** - **How tags are stored and shown on the card**: I'd save them with a comma and a space, `tags.join(', ')`, which gives `"Dog, Golden retriever, Snout"`. Your search already trims spaces, so that works there, and Gallery can show the text as it is.

There's one layout problem. In `App.css`, `.item` is a square with `overflow: hidden`, so any text placed inside it gets cut off. Since `App.css` stays untouched, the tags need to go *below* the square:
```jsx
<div key={photo.id}>
    <div className="item">
        <img ... />
    </div>
    <p>{photo.tags}</p>
</div>
```

➡️ Do both. The outer `<div>` takes over the `key` and becomes the grid cell, and the square stays exactly as it is.

---

❓ **Q7** - **An existing typo in `Gallery.jsx`**: The `<img>` has `className="item-img"`, but `App.css` styles `.item-image`, which fills the square with a centred crop. So that styling never applies right now. Big photos probably show only their top-left corner. Should I fix the class name while I'm editing that file in step 4, or leave it?

➡️ Fix it. It's one word on the element step 4 already touches, and it makes the photos fill their squares as the CSS intended. You'll see the photos change, which is why I'm asking first.

---

❓ **Q8** - **Seeing raw scores to tune the 0.7 threshold (step 2)**: There are two ways.
- (a) A second curl command that calls Vision directly. It loads your key from `backend/.env` into a shell variable that is never printed, and shows every label with its score.
- (b) A temporary `console.log(labels)` in `/tag`, which you'd delete afterwards.

➡️ (a), because it changes no code. The only extra is one `source` line in the terminal.

---

❓ **Q9** - **Writing down why tags are a text column**: Storing tags as comma-separated text is a decision someone could later try to "fix", for example with a Postgres `text[]` array column or a separate tags table. Changing it would mean migrating your rows and rewriting the search. Should I record it in a one-paragraph `docs/adr/0001-tags-as-comma-separated-text.md`? If yes, what was your reason for choosing text?

➡️ Yes. My guess at the reason: it's the simplest thing that works for a one-person gallery, and inserting it and searching it are both plain string code you already understand.

### Your answer

> Use all recommendations

### What changed after the session

- **Glossary written word for word into `CONTEXT.md`, with two adjustments.** "Photo" is defined without bucket and table names, because the glossary format bans implementation details. The literal word `untagged` is also left out of the glossary for the same reason; that detail lives in the code and in this worklog.
- **ADR 0001 written,** using the recommended reason.
- **Steps 3 and 4 built** exactly as the answers describe.
- **Q4's browser check done:** headless Chrome 158 has both `file.bytes()` and `toBase64()` (section 8a).

---

## Appendix B: full diff against the original (`git diff HEAD`)

Lines starting with `-` were removed and lines starting with `+` were added.

```diff
diff --git a/backend/server.js b/backend/server.js
index 06c85fc..cadd4dc 100644
--- a/backend/server.js
+++ b/backend/server.js
@@ -2,9 +2,17 @@ import express from "express";
 import cors from "cors";
 import dotenv from "dotenv";
 
+// Read backend/.env and copy its values into process.env
+dotenv.config();
+
 const app = express();
 const PORT = 3000;
 
+const VISION_API_KEY = process.env.VISION_API_KEY;
+const VISION_URL = "https://vision.googleapis.com/v1/images:annotate";
+const MAX_LABELS = 5;
+const MIN_SCORE = 0.7;
+
 app.use(cors());
 app.use(express.json({limit: '10mb'}));
 
@@ -12,6 +20,67 @@ app.get("/", (req, res) => {
     res.send("ImageWeb backend running");
 });
 
+app.post("/tag", async (req, res) => {
+    const imageBase64 = req.body?.image;
+
+    if (!imageBase64) {
+        res.status(400).json({ error: "Request body must include 'image' as a base64 string" });
+        return;
+    }
+
+    if (!VISION_API_KEY) {
+        console.error("VISION_API_KEY is not set in backend/.env");
+        res.status(500).json({ error: "Server is missing its Vision API key" });
+        return;
+    }
+
+    const visionRequestBody = {
+        requests: [
+            {
+                image: { content: imageBase64 },
+                features: [{ type: "LABEL_DETECTION", maxResults: MAX_LABELS }],
+            },
+        ],
+    };
+
+    let visionData;
+    try {
+        const visionResponse = await fetch(VISION_URL, {
+            method: "POST",
+            headers: {
+                "Content-Type": "application/json",
+                "X-Goog-Api-Key": VISION_API_KEY,
+            },
+            body: JSON.stringify(visionRequestBody),
+        });
+        visionData = await visionResponse.json();
+    } catch (error) {
+        console.error("Error calling Vision API:", error.message);
+        res.status(502).json({ error: "Could not reach Vision API" });
+        return;
+    }
+
+    if (visionData.error) {
+        console.error("Vision API error:", visionData.error.message);
+        res.status(502).json({ error: "Vision API rejected the request" });
+        return;
+    }
+
+    const imageResult = visionData.responses[0];
+
+    if (imageResult.error) {
+        console.error("Vision could not process the image:", imageResult.error.message);
+        res.status(502).json({ error: "Vision could not process the image" });
+        return;
+    }
+
+    const labels = imageResult.labelAnnotations || [];
+    const confidentLabels = labels.filter((label) => label.score >= MIN_SCORE);
+    const tags = confidentLabels.map((label) => label.description);
+
+    res.json(tags);
+});
+
 app.listen(PORT, () => {
     console.log(`Server is running on port ${PORT}`);
 });
\ No newline at end of file
diff --git a/src/components/Gallery.jsx b/src/components/Gallery.jsx
index 5aaf451..051ace9 100644
--- a/src/components/Gallery.jsx
+++ b/src/components/Gallery.jsx
@@ -35,8 +35,11 @@ const Gallery = ({ query, refreshCount }) => {
 	return (
 		<section className="gallery">
 			{filteredPhotos.map((photo) => (
-				<div className="item" key={photo.id}>
-					<img src={photo.url} className="item-img" alt={photo.tags} />
+				<div key={photo.id}>
+					<div className="item">
+						<img src={photo.url} className="item-image" alt={photo.tags} />
+					</div>
+					<p>{photo.tags}</p>
 				</div>
 			))}
 		</section>
diff --git a/src/components/Upload.jsx b/src/components/Upload.jsx
index 705bd97..857a93c 100644
--- a/src/components/Upload.jsx
+++ b/src/components/Upload.jsx
@@ -1,11 +1,47 @@
 //upload file to stroage
 //get public URL
+//ask the backend for tags
 //insert the row
 
 import supabase from "../supabaseClient";
 
 
 
+const TAG_URL = "http://localhost:3000/tag";
+
+// Asks the backend to tag the photo.
+// Always returns a string and never throws: if anything goes wrong,
+// the photo is saved as 'untagged' so the upload isn't lost.
+const getTags = async (file) => {
+    try {
+        const bytes = await file.bytes();
+        const imageBase64 = bytes.toBase64();
+
+        const response = await fetch(TAG_URL, {
+            method: 'POST',
+            headers: { 'Content-Type': 'application/json' },
+            body: JSON.stringify({ image: imageBase64 })
+        });
+
+        if (!response.ok) {
+            const errorBody = await response.json();
+            console.error('Error tagging photo:', errorBody.error);
+            return 'untagged';
+        }
+
+        const tagList = await response.json();
+
+        if (tagList.length === 0) {
+            return 'untagged';
+        }
+
+        return tagList.join(', ');
+    } catch (error) {
+        console.error('Error tagging photo:', error);
+        return 'untagged';
+    }
+};
+
 const Upload = ({ onUploadComplete }) => {
 
     const handleUpload = async (event) => {
@@ -30,9 +66,11 @@ const Upload = ({ onUploadComplete }) => {
 
 
 
+        const tags = await getTags(file);
+
         const { error: insertError } = await supabase.from('photos').insert({
             url: urlData.publicUrl,
-            tags: 'untagged'
+            tags: tags
         });
 
         if (insertError) {
```
