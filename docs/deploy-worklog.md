# Deploy worklog and master decision log

Started 2026-12-14. This file does two jobs:

1. **Part A:** getting ImageWeb live on Vercel for a demo. Nothing has been deployed yet.
2. **Part B:** one master log of every decision made on the project so far, in one place. The details and the line-by-line explanations stay in the other worklogs, which each entry points to.

**How to read the labels.** Every decision here is one of three kinds, and the label says which:
- **You decided** = you said it in your own words.
- **You accepted** = Claude recommended it and you said yes (including "use all recommendations").
- **ASSUMED** = Claude proposed an answer to fill a gap, as you allowed ("if we don't have decisions made you can make up questions and answers"). **Nothing marked ASSUMED is settled until you confirm it.**

Related files: [auto-tagging-worklog.md](auto-tagging-worklog.md), [frontend-worklog.md](frontend-worklog.md), [../CONTEXT.md](../CONTEXT.md), [adr/0001-tags-as-comma-separated-text.md](adr/0001-tags-as-comma-separated-text.md).

---

# Part A: Going live on Vercel for a demo

## A1. Where things stand

- **Nothing deployed, nothing installed, nothing pushed, nothing committed.** The only command run was `npm run build`, which worked (400 kB JavaScript, 114 kB gzipped; output goes to `dist/`, which git ignores).
- **Snapshot taken** (A2).
- **Still blocking a live demo that tags photos:** `backend/.env` is still empty (0 bytes), so there is no Vision key.
- **Still needed from you before any deploy:** (G1 to G11 are now confirmed.) Give a separate "yes" right before the deploy command, install the Vercel CLI (a package install, so Claude asks first), and sign in to Vercel yourself.

## A2. Saved copies of the code

| Copy | Location | What it is |
|---|---|---|
| Original, before Claude did anything | `~/Projects/imageweb/imageweb-before-claude-2026-11-27/` | Your commit `20944da`. |
| Before front-end work | `~/Projects/imageweb/imageweb-before-frontend-2026-11-27/` | Auto-tagging finished, front end untouched. |
| **Before deploy work** | `~/Projects/imageweb/imageweb-before-deploy-2026-12-14/` | Everything as of today: auto-tagging, all 8 front-end items, all docs. 22 files, checked identical to the project. No `.env` files in it. |

All three leave out `.env` files, `node_modules`, `.git` and `dist`. Made with `git ls-files` plus `tar`, which changes nothing in git.

## A3. Decisions you made about deploying

| # | Question | Your answer | What it means |
|---|---|---|---|
| D-Q1 | How to handle security before going public (options a to d) | **"I just need it live for a demo."** You didn't pick one of the four options, so this is a **partly open** answer: see G1 and G2 below. | A demo means other people open the link. That matters because a login-protected preview (option d) can only be opened by someone signed in to your Vercel account. |
| D-Q2 | Order of work | **Yes**: front end first, the `/tag` function afterwards | Live Supabase gets checked first. Tagging comes once there's a key. |
| D-Q3 | Local development after `TAG_URL` becomes `/api/tag` | **Ok**: use a small Vite proxy setting | Running locally keeps working as it does today. |
| D-Q4 | Documentation | **Yes**: this file, "the log of all our decisions so far" | Part B. |
| D-Q5 | How to deploy at all | Not asked. Forced by your rule: **no commits until you've reviewed**. See G8. | Vercel's GitHub import deploys pushed commits, so it's out for now. |

## A4. Open questions, grilled (all 11 answers CONFIRMED by you on 2026-12-14)

Run in the grill-with-docs style: each question has a recommended answer. **You replied "yeah confirm all of them" on 2026-12-14, so every answer below is now your decision.** Confirming them changes nothing outside this folder: each action that touches Supabase, your machine or Vercel still gets its own yes (section A5). Change any answer and the plan changes with it. Each one lists what it would affect.

---

❓ **G1: Who opens the demo link, and for how long?**
Your answer "live for a demo" suggests other people (classmates, an interviewer, a client) will open the link. A Vercel preview with Deployment Protection on (the default I'd checked for) can only be opened by someone signed in to your Vercel account, which would block them. So the choice is: public URL for the demo window, or keep it protected and screen-share.

➡️ **CONFIRMED 2026-12-14:** a public URL, kept up only for the demo, then taken down (G3). Others can open it without signing in. This is what makes G2 matter.

*Affects:* whether Deployment Protection stays on, and how risky the open permissions are.

---

❓ **G2: What do we do about the open database permissions on a public site?**
Right now the Supabase public key (which ships inside the site's JavaScript) can read, insert, delete and list photos and files. On a public URL, anyone with developer tools could delete every photo, upload junk files, or list your bucket. Options:
- (a) **Add a real login** (Supabase Auth) and restrict the permissions to signed-in users. Proper, but it's a new feature, and the demo audience would have to sign in or see a read-only gallery.
- (b) **Remove the delete and list permissions before going public.** The undo SQL is already in the worklogs. The demo would show everything except Delete, which you can show locally. Anyone could still upload junk.
- (c) **Deploy as it is**, accepting that anyone can wipe the gallery.
- (d) **Keep the site behind Vercel's login** and demo by screen-share. Safest, but conflicts with G1.

➡️ **CONFIRMED 2026-12-14: (b)**, with one extra step: before the demo, make sure the gallery holds only photos you're happy to lose, and take a quick backup of the 8 photos. It's the smallest change that removes the destructive part. Combined with taking the site down afterwards (G3), the exposure is limited to "strangers could upload files for a few days". It needs no new feature.

*Affects:* whether Delete works on the live site (it wouldn't, under (b)), and whether the delete/list policies are dropped. **Dropping the policies is a change to your Supabase database, so Claude would ask for a separate yes first.**

*Also true under any option:* the key in the page is public by design. This is a risk reduction for a demo, not a fix for a real launch.

---

❓ **G3: What happens after the demo?**
➡️ **CONFIRMED 2026-12-14:** the live site is removed (or protected again) right after. If you want to keep it, we do (a), the real login, first. Taking it down means deleting the Vercel project or deployment; Claude would not do that without your yes.

*Affects:* how long the exposure in G2 lasts.

---

❓ **G4: Does the demo need real auto-tagging?**
Auto-tagging is the headline feature, and you still have no Vision key.
➡️ **CONFIRMED 2026-12-14:** yes, so the plan has two phases. **Phase 1** is the front end alone (your Q2), which proves the site works live. **Phase 2** adds the tagging function once you have a key, before the demo. If there's no key by demo day, photos upload as `untagged` and the demo says so honestly. That fallback is exactly what it was built for.

*Affects:* whether `api/tag.js` gets built, and the Vision quota exposure in G6.

---

❓ **G5: How is the `/tag` backend hosted?**
Vercel doesn't run `server.js` (it calls `app.listen(3000)`).
➡️ **CONFIRMED 2026-12-14:** the `/tag` code moves into one serverless function, `api/tag.js`, in the same project: same address, so no CORS. To avoid keeping two copies of the same code, `backend/server.js` would import that one handler for local use (`app.post("/tag", tagHandler)`). That works if the function is written in the `(req, res)` style Vercel supports. **To verify in Vercel's current docs before building**, not from memory.

*Affects:* a small refactor of `server.js`, which means a decision-log update to the tagging decisions D1 to D14.

---

❓ **G6: How do we stop strangers from running up your Google Vision bill?**
A public `/tag` address lets anyone send it images.
➡️ **CONFIRMED 2026-12-14:** two cheap guards. (1) In Google Cloud, cap the Vision quota to a small daily limit. That's a setting in your Google account, so you'd do it; Claude can't. (2) The function rejects anything over about 3 MB, which Vercel's body limit forces anyway. A real rate limiter is out of scope.

*Affects:* whether tagging is safe to leave on for the demo window.

---

❓ **G7: What about the photo size limit?**
I believe Vercel functions accept about 4.5 MB per request, and base64 makes a photo about a third bigger, so photos over roughly 3.3 MB couldn't be tagged. **To verify in Vercel's docs.**
➡️ **CONFIRMED 2026-12-14:** accept it. Bigger photos still upload and show `untagged`. Decision D12 in the tagging worklog (the 10 MB limit) would get a note, not a rewrite.

*Affects:* the demo script. Use photos under 3 MB.

---

❓ **G8: How does the code get to Vercel, if nothing can be pushed?**
Your repo has a GitHub remote (`project-1`), and Vercel's usual route deploys pushed commits. You've said no commits until you've reviewed.
➡️ **CONFIRMED 2026-12-14:** the Vercel command-line tool, deploying this folder directly. Rules attached:
- Installing the CLI is a package install: Claude asks first (it also counts if run as `npx vercel`).
- You sign in to Vercel yourself. Claude never enters your login.
- Deploy only from the inner `imageweb/imageweb` folder. The outer folder holds the zip and three snapshots.
- Before the first deploy, Claude checks which files the CLI would upload, and confirms `.env` and `backend/.env` are not among them. How the CLI treats `.gitignore` is **to be verified in the docs**, not assumed.
- `vercel link` creates a `.vercel/` folder and may add a line to `.gitignore`. Claude says so before it happens.
- A **separate explicit yes** from you right before the actual deploy command, because deploying publishes your site.

*Affects:* all of Phase 1.

---

❓ **G9: Which settings does Vercel need?**
➡️ **CONFIRMED 2026-12-14:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set in the Vercel project (they're baked in when the site builds), and, in Phase 2, `VISION_API_KEY` as a server-only setting. **`VISION_API_KEY` must never get a `VITE_` prefix**, or it would end up in the public JavaScript. Claude would set them through the CLI or tell you where to paste them. **Typing key values into Vercel is something Claude won't do from your files unless you say so**, and it never prints them.

*Affects:* Phase 1 needs the two Supabase values; Phase 2 needs the Vision key.

---

❓ **G10: Does the lint error come back?**
The earlier `'process' is not defined` ESLint error in `backend/server.js` would also appear in `api/tag.js`.
➡️ **CONFIRMED 2026-12-14:** fix it once, for both files, by telling your ESLint config that the `api/` and `backend/` folders run in Node. It's a small edit to your `eslint.config.js`, so Claude asks first.

---

❓ **G11: Do we record anything in the glossary or an ADR?**
- **`CONTEXT.md`:** no new terms. "Deployment", "preview" and "function" are general technical words, not terms unique to this project, so they don't belong in the glossary.
- **ADR candidate:** "The public key is allowed to read, insert, (and for now) delete rows and files." It's hard to reverse (anyone who has the key), surprising to a future reader, and a real trade-off. **Written 2026-12-14 after G2 was confirmed:** [adr/0002-public-key-may-insert-for-demo.md](adr/0002-public-key-may-insert-for-demo.md).

---

## A5. The plan, in order (each step needs your OK where marked)

| # | Step | Needs from you |
|---|---|---|
| 1 | Confirm or change G1 to G11 above | **Your answers** |
| 2 | Look up Vercel's current docs for the facts marked "verify" (function shape, body limit, what the CLI uploads, protection defaults) | Nothing |
| 3 | If G2 is (b): drop the delete and list policies in Supabase, via your Chrome | **A yes** (it changes your database). **DONE 2026-12-14**, see A7 |
| 4 | Install the Vercel CLI | **A yes** (package install). **DONE 2026-12-14**, see A7 |
| 5 | You sign in to Vercel | **You, by hand.** **DONE 2026-12-14** |
| 6 | `vercel link` and set the two Supabase settings | **A yes** (creates `.vercel/`, sets settings). **Link DONE 2026-12-14** (in a staging copy, see A7); settings still to do |
| 7 | Check what would be uploaded, then **deploy Phase 1** | **A separate yes** |
| 8 | Check the live site in the browser: gallery, search, upload, chips | Nothing |
| 9 | Once there's a Vision key: write `api/tag.js`, change `TAG_URL` to `/api/tag`, add the Vite proxy, set `VISION_API_KEY`, deploy Phase 2 | A yes, and the key |
| 10 | After the demo: take the site down, restore any permissions you want back | **A yes** |

Steps 3, 7 and 10 each change something outside this folder. None of them has been done.

## A7. Progress log

### Step 3 done: delete and list policies dropped (2026-12-14)

- **Your yes:** "Yes, drop them", after the plan was confirmed.
- **Delay:** the imageweb project was in a restore ("Coming up...", then "Restoration in progress") and the SQL Editor was disabled. We waited until you said "good now". The restore had caused a 40 to 47% request success rate for the previous hour.
- **Before:** a read-only query on `pg_policies` returned 3 rows: all three policies existed.
- **Run in the SQL editor (your Chrome, project `imageweb`):**
  ```sql
  drop policy "Allow delete photos" on public.photos;
  drop policy "Allow delete photo files" on storage.objects;
  drop policy "Allow list photo files" on storage.objects;
  ```
  Supabase showed a "Potential issue detected: destructive operations" confirmation. It was confirmed because these were exactly the statements you approved. Result: "Success. No rows returned."
- **After:** a read-only listing of every policy on `public.photos` and `storage.objects` returned exactly three, all the app needs:

  | Table | Policy | Command |
  |---|---|---|
  | `public.photos` | Public insert access | INSERT |
  | `public.photos` | Public read access | SELECT |
  | `storage.objects` | Public upload access | INSERT |

- **App check:** the local site still reads the gallery with its own key: 8 rows, 8 photos shown, no errors. A delete was **not** tried on a real photo.
- **Effect:** Delete no longer works against this database. The app's check for "zero rows deleted" would show the error. Local Delete buttons stay in the code but will fail until the policies are put back.
- **Undo (to restore Delete):** the three `create policy` statements are in [frontend-worklog.md](frontend-worklog.md) under item 8.
- **Not changed:** nothing in Vercel, git, or your files. The SQL editor was cleared, and a saved "Untitled query" remains in your Supabase.

### Step 4 done: Vercel CLI installed (2026-12-14)

- **Your yes:** "Yes, install it".
- **How:** `npm install -g vercel` run from `/tmp`, so it went into your user-owned nvm folder (`~/.nvm/versions/node/v24.22.2`), with no `sudo`. It added 2 packages in 24 s. Version: Vercel CLI 69.1.0.
- **Why global:** it leaves this project's `package.json`, `package-lock.json` and `node_modules` untouched while you review. Checked: no change to either file.
- **Undo:** `npm uninstall -g vercel`.
- **Not done yet:** no sign-in, no `vercel link`, no deploy.

### Step 5 done: signed in and linked, using a staging copy (2026-12-14)

- **Sign-in:** you ran `vercel login` yourself. `vercel whoami` showed the account `kingjacob2020` (read-only).
- **Your yes:** "yh" to `vercel link`.
- **Deviation from the plan, and why:** `vercel link` has no option to skip Git, and this repo has a GitHub remote, so the CLI could have connected it. That would change something on the GitHub side, against your "nothing to github" rule. So the link was run in a **staging copy with no `.git`**: `~/Projects/imageweb/deploy-staging/imageweb/` (24 files, made with `git ls-files`, no `.env` files, checked identical to the project at the time). The real repo got **no `.vercel/` folder and no `.gitignore` edit**; `git status` still shows the same 8 changes.
- **Result:** a new Vercel project `jb06/imageweb` was created and linked. Nothing was deployed.
- **What the CLI added in staging only** (so you know before anything is deployed):
  1. **`vercel.json`**: the CLI detected your Vite front end and your Express backend and wrote a "services" setup that would deploy **both**, sending `/api/...` to `backend/server.js`. This was not asked for. It also affects G5 (we planned to move `/tag` into `api/tag.js`): Vercel may be able to run the Express file as it is, but that needs checking in the docs, and the route is `/tag` today, not `/api/tag`.
  2. **`.env.local`**: holds a temporary Vercel sign-in token (`VERCEL_OIDC_TOKEN`). It is a secret, was never printed, and sits only in staging, which has `.env*` in its `.gitignore`. It never goes in the real repo.
  3. **`.vercel/`** (project and team IDs) and a **`.gitignore`** edit, both in staging only.
- **Consequence for Phase 1:** as written, the auto-generated `vercel.json` would also deploy the backend with no Vision key, giving a public `/api` address that only returns errors. Phase 1 is front end only (G4), so that backend service should be removed first. **Not decided yet.**
- **Staging copy goes stale:** it was copied before any further edits. It must be re-synced from the project right before each deploy, and the diff checked.
- **Undo:** delete the Vercel project (dashboard or `vercel project rm imageweb`), then the folder `~/Projects/imageweb/deploy-staging/`. Both need your yes.

### Step 5b: option A applied, then a dry run (2026-12-14)

- **Your decisions:** you asked for "Explain more first", then chose **"Yes, go with option A"** (delete the CLI-generated `vercel.json` so Vercel falls back to its standard Vite setup).
- **Done:** `vercel.json` deleted from the **staging copy only**. A backup of the CLI-generated file is at `~/Projects/imageweb/deploy-staging/vercel.json.cli-generated-2026-12-14.bak`. Your real repo is untouched (still the same 8 changes).
- **Check run:** `vercel deploy --dry`. Its own help says it inspects the detected framework and files "without uploading or creating a deployment". Nothing was uploaded or deployed.
- **Good result, the `.env` check you were promised:** 23 files would be uploaded (about 262 KB). **No `.env` file is among them.** The CLI ignores `.env.local`, `.gitignore` and `.vercel`.
- **Problem found: option A did not fully work.** With `vercel.json` gone, the dry run still reports the framework as **"Services"**, not Vite. The "Services" setting appears to be stored on the Vercel project itself (it was set when `vercel link` ran), not only in the file. Left as it is, the deploy would likely still treat the folder as front end plus backend.
- **Second finding: the upload includes more than the app.** The 23 files include `docs/` (your worklogs, about 114 KB), `CONTEXT.md`, `backend/` (including `server.js`) and the lock files. Vercel does not serve these as web pages, but they would be stored on Vercel, and the worklogs hold project details. **Not decided yet:** whether to exclude them with a `.vercelignore` in staging.
- **Open choices, waiting for you:**
  1. How to make Vercel treat the folder as plain Vite: put `{"framework": "vite"}` in a one-line `vercel.json` in staging (nothing changes on Vercel's side), or change the project's framework setting to Vite in Vercel (a settings change there).
  2. Whether to add a `.vercelignore` (staging only) to leave out `docs/`, `CONTEXT.md` and `backend/` for Phase 1.

### Step 5c: one-line `vercel.json` forces Vite (2026-12-14)

- **Your decision:** "Yes, one-line file" (chosen over changing the Vercel project setting).
- **Done, in the staging copy only:** `vercel.json` now contains just `{ "framework": "vite" }`.
- **Checked with `vercel deploy --dry` (nothing uploaded):** framework now **Vite**. 24 files would be uploaded (the extra one is this `vercel.json`). Still no `.env` file; the CLI ignores `.env.local`, `.gitignore` and `.vercel`.
- **Nothing changed on Vercel's side**, and your real repo is untouched (same 8 changes).
- **Still open:** whether to leave `docs/`, `CONTEXT.md` and `backend/` out of the upload (`.vercelignore` in staging).

### Step 5d: `docs/`, `CONTEXT.md` and `backend/` left out of the upload (2026-12-14)

- **Your decision:** "Yes, leave them out".
- **Done, in the staging copy only:** a `.vercelignore` file with three lines: `docs`, `CONTEXT.md`, `backend`. Your real repo, your worklogs and your backend are untouched (same 8 changes).
- **Checked with `vercel deploy --dry` (nothing uploaded):** framework Vite, **16 files, about 112 KB**: `.vercelignore`, `README.md`, `eslint.config.js`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, `public/favicon.svg` and the 7 files in `src/`. No `.env` file, nothing from `docs/`, `backend/` or `CONTEXT.md`.
- **Consequence for Phase 2:** `backend/` is not uploaded, so when the `/tag` function is added the ignore list must change (the function would live in `api/`, per G5, or `backend/` must come back). Noted for then.
- **Not checked:** a real build on Vercel's servers. The same code built cleanly on this machine earlier today (`npm run build`), but the first real deploy is the actual test.

### Step 6b: the two Supabase settings added to Vercel (2026-12-14)

- **Your decision:** "Yes, set them" (chosen over pasting them in yourself).
- **Done:** `vercel env add` run four times from the staging folder, reading the two values from your real `.env` and passing them straight to the CLI. **The values were never printed or logged.** Only the names were read out first (`VITE_SUPABASE_URL`, 40 characters; `VITE_SUPABASE_ANON_KEY`, 46 characters).
- **Where they now exist:** the Vercel project `imageweb`, in the **Production** and **Preview** environments (not Development). Verified with `vercel env ls`, which shows names and environments only: all four combinations are there.
- **Why both environments:** so either kind of deploy gets the settings. They are baked into the site when Vercel builds it.
- **Not set:** `VISION_API_KEY`. It stays out of Vercel until Phase 2, and must never get a `VITE_` prefix.
- **Undo:** `vercel env remove VITE_SUPABASE_URL` and `vercel env remove VITE_SUPABASE_ANON_KEY` (from the staging folder).
- **Your repo:** untouched (same 8 changes).

### Step 7a: preview deploy chosen, staging re-synced, final dry run (2026-12-14)

- **Your decision:** "Preview deploy" (chosen over a production deploy).
- **Staging re-synced** from your real project (the copy mechanism skips `.gitignore`, so the CLI's edits there stay). Differences afterwards: only the staging-only files (`.env.local`, `.vercel`, `.vercelignore`, `vercel.json`, and the CLI's own `.gitignore` lines). Your real repo is untouched (same 8 changes).
- **Final dry run** (nothing uploaded): the first attempt failed with a network timeout reaching Vercel (an internet problem, not a project problem); the retry worked. Framework **Vite**, **16 files**, 112 KB, **no `.env` file**, nothing from `docs/`, `CONTEXT.md` or `backend/`.
- **Read-only check of the project's settings** (`vercel api`, a GET request, nothing changed):
  - **Deployment Protection is ON** for the project (`all_except_custom_domains`). **Every `.vercel.app` address, preview and production alike, asks the visitor to sign in to Vercel.** Only a custom domain would be open to the public.
  - No password protection, no IP limits.
  - **No Git repository is connected** (link is empty), as you wanted.
  - The project's stored framework is still "services" (from `vercel link`); the one-line `vercel.json` overrides it at deploy time.
- **What this means for G1 (public demo link):** a preview deployed now can only be opened by someone signed in to your Vercel account, and so can a production one. To let other people open it, one of these is needed, **none decided yet**: turn Deployment Protection off for this project (a settings change on Vercel), keep it on and demo on your own screen, or use a Vercel "shareable link" if your plan offers one (not checked).
- **Open decisions:** the final yes to deploy the preview, and the protection choice above.

### Step 7b: DEPLOYED, and it did not go out as a preview (2026-12-14)

- **Your yes:** "Yes, deploy preview". Command run from the staging folder: `vercel deploy --yes` (no `--prod`).
- **Build:** succeeded on Vercel (queued, built in about 7 seconds, aliased). It uploaded the 16 files from the dry run.
- **What went wrong: it was not a preview.** Vercel's own message: "This is the project's first deployment, so it was assigned to production." A project's first deployment becomes its production deployment, whatever the command. I did not know this rule beforehand and did not warn you. **You chose a preview, and what went out is the production deployment.**
- **Addresses:**
  - Production alias: `https://imageweb-sooty.vercel.app`
  - This deployment's own address: `https://imageweb-1jhbnd4zi-jb06.vercel.app`
- **Who can open them (checked with anonymous requests):**
  - The **production alias is PUBLIC.** A request with no login gets HTTP 200 and the real page. So Deployment Protection (`all_except_custom_domains`) does not cover the production `.vercel.app` alias, which is different from what step 7a said ("every address asks for a login"). **Step 7a was wrong on this point.**
  - The deployment's own address redirects to a Vercel sign-in (HTTP 302), so it is protected.
- **Live check in the browser pane:** the site loads, shows all **8 photos** and **6 tag chips**, **no console errors**. The built file is `index-CmPnojGG.js`, the same file name as the local build earlier today. The bundle contains the Supabase project address, as expected for the public key.
- **What visitors see that will not work:** the **Delete buttons are shown (8) but fail**, because the delete permissions were dropped (B9, step 3). Not changed.
- **Side effect I caused: a protection-bypass secret.** To check the site I ran `vercel curl`. It **added a "Protection Bypass for Automation" secret to the Vercel project** and said it stays until revoked. I did not know it would do this. The secret value was not printed. Anyone holding it could get past protection on the protected addresses. **Not revoked yet, waiting for your decision.** To revoke: Deployment Protection in the project's settings, or `vercel project protection disable <project id> --protection-bypass --protection-bypass-secret <secret>`.
- **Not changed:** your real repo (same 8 changes), your Supabase data, GitHub (nothing connected).
- **Risk now live (ADR 0002, G2):** anyone can open the site and **upload photos** (insert stays open). They cannot delete or list files. Tagging is not live (no `/tag`), so uploads save as `untagged`.
- **To take it down:** `vercel remove` (it asks for approval), which deletes the deployment and its production alias. Needs your yes.
- **Open decisions:** keep the public link up for the demo or take it down now; revoke the bypass secret; anything about a future true preview.

### Step 7c: protection-bypass secret revoked (2026-12-14)

- **Your decision:** "Yes, revoke it" (the secret `vercel curl` had created, see step 7b).
- **Checked first (read-only):** the project had **exactly one** bypass secret, scope "automation-bypass", created 2026-12-14 at 14:47, which is when `vercel curl` ran. Nothing else existed, so this was a clean undo. Its value was never printed; the metadata showed only that it is 32 characters long. It was also marked as exposed to the project as an environment variable, which the revoke removes.
- **Done:** `vercel project protection disable imageweb --protection-bypass --protection-bypass-secret <secret>`, with the secret passed straight from Vercel's API response to the command and never shown. Vercel replied `protectionBypass: false`.
- **Verified:** the project now has **0** bypass secrets. Protection setting unchanged (`all_except_custom_domains`). The production alias still answers HTTP 200 (public), and the deployment's own address still redirects to a Vercel sign-in (HTTP 302).
- **Lesson, so it does not repeat:** `vercel curl` modifies the project (it creates a bypass secret). Use an anonymous `curl` or the browser pane for checks on public addresses, and say beforehand when a command changes anything.
- **Still open:** keep the public link up for the demo or take it down (`vercel remove`, needs your yes); Phase 2 (real tagging).

### Step 8a: keep the link up, but behind a key (2026-12-14), options researched

- **Your decision:** "yes keep it up but lets just set a key to access the site". The site stays up for the demo; visitors should need a key. **Nothing changed yet in this step:** only research.
- **Your plan (read-only check):** Vercel **Hobby**.
- **What Vercel offers, from Vercel's docs (searched today):**
  - **Password Protection:** Pro and Enterprise only, so **not available on Hobby** (on Pro it is billed per project, about $20 a month per project; a legacy plan is $150 a month). Source: Vercel's Password Protection and pricing pages.
  - **Vercel Authentication:** all plans, but a visitor needs a Vercel account that has access to your project. It is a login, not a key.
  - **Shareable Links:** included on Hobby, limited to **one link per account**; they let people without a Vercel account open a *protected deployment*. Not confirmed to work for the production address.
  - **"All Deployments" scope** (would protect the production `.vercel.app` address too): the sources **conflict on whether Hobby gets it** (one says all plans, one says Pro and Enterprise). It can be tested, but enabling it is a change to your Vercel project settings.
  - **A small gate file in the site itself ("Routing Middleware"):** runs on Vercel before the page is served, so it is a real key check, not hidden in the page. Free to try, but the docs I found **disagree on the file name** (`middleware.js` or `proxy.js`), say nothing about Vite specifically (only Gatsby and similar), say nothing about Hobby limits, and had **no Basic Auth example**. So it needs a test before it can be trusted.
- **Why not a passcode inside the React app:** anything in the page's JavaScript can be read by a visitor, and the page and the Supabase public key would already have been served. It would look like protection and not be.
- **Honest limit of every option:** the site has been public since the deploy (about an hour). Anyone who opened it already has the Supabase public key. The key gate hides the site from now on; it does not un-share what was visible, and it does not stop someone who saved the key from calling Supabase directly. For uploads, the exposure is the same as ADR 0002.
- **Key handling rule proposed:** you choose the key and type it into your own terminal (`vercel env add`), so Claude never sees it.
- **Open decisions:** which route (gate file, Vercel's own protection, or paying for Pro), the key itself (yours), and a yes to redeploy.

### Step 8b: you asked whether a key is needed at all (2026-12-14)

- **You said:** "actually is it not fine to leave as is, as there is no data". The gate build was **paused before any file was written**; staging and the live site are unchanged. (A background read of Vercel's middleware docs had been started and is no longer needed.)
- **Claude's answer:** mostly yes, for a short demo. There are no accounts, no logins, no personal records, and nothing to delete or list. What "no data" does NOT cover:
  1. **Anyone can upload files** into your Supabase bucket (insert stays open, ADR 0002). Possible results: junk or unwanted images shown in your gallery, someone using your free storage as hosting, and content you did not choose appearing under your project.
  2. **Free-tier limits:** your Supabase project already needed a restore today. Heavy traffic or uploads on the free plan could pause it again during a demo.
  3. **Your 8 photos are readable by anyone** with the link. If they are your own photos, that is the one "data" there is.
  4. **Later, tagging:** once `/tag` is live it spends your Google Vision quota per request; that one does need a real guard (G6).
- **Why it is still reasonable to leave it:** the damage is limited (nothing is deleted or leaked beyond the gallery photos), the exposure is short, and it is easy to undo by taking the site down. A gate would cost a new file, a key, a redeploy and testing for a Hobby-plan feature whose docs are unclear.
- **Mitigations that cost almost nothing:** keep the link private (share it only with the people at the demo), check the gallery before the demo, and take the site down afterwards (G3).
- **Status of your decision:** you asked it as a question, so it is recorded as **"leaning: leave as is, no key"** until you confirm.

### Step 8c: confirmed, the site stays public with no key (2026-12-14)

- **Your decision:** "Yes, leave it". This confirms the leaning in step 8b: **no key, no gate**. The site stays public at `https://imageweb-sooty.vercel.app` for the demo.
- **Nothing changed:** no gate file, no new Vercel settings, no redeploy. Staging, the live deployment and your real repo (same 8 changes) are as they were after step 7c.
- **Accepted risks (from 8b):** anyone with the link can upload photos; free-tier limits could pause Supabase again; the 8 gallery photos are viewable by anyone with the link.
- **Your cheap steps:** share the link only with demo attendees, check the gallery right before presenting, and take the site down afterwards (G3, needs your yes; `vercel remove`).
- **Still open:** when to take it down, and Phase 2 (real tagging; needs a Vision key, a quota cap per G6, and the ignore list in staging changed so the `/tag` code is uploaded).

### Step 9: full feature test of the live site (2026-12-14)

- **Your request:** "test the site to make sure all features work. i was checking and delete doesnt work".
- **How:** tested `https://imageweb-sooty.vercel.app` in the browser pane. **Nothing real was written:** delete and upload were tested with simulated server replies (a wrapper around `fetch` that blocks the write and answers like the server would). Reads were real.
- **Passed (real, on the live site):**
  - Loads the gallery: **9 photos**, all 9 images load; 6 tag chips (car, bike, tea, coffee, beach, sunset) and 6 `untagged` labels.
  - Search by tag: "car" gives 1 photo; "CAR" (upper case) gives 1; "untagged" gives the 6 untagged photos; a nonsense word shows "No photos match “zzzznomatch”" with the hint; clearing the box restores all 9.
  - Clicking a tag chip puts the tag in the search box and filters (tested with "car").
  - Layouts: phone (375 px) is 1 column with no sideways scroll and the Delete button always visible (30 px tall); tablet (768 px) and desktop are 3 columns.
  - No app errors in the console. The only error was a 404 caused by my own probe of a file that does not exist in the built site.
- **Passed (simulated server replies):**
  - Upload failure shows "Upload failed. Try again." and the button works again.
  - Upload success path shows "Uploading photo…", then "Photo uploaded."; with tagging unreachable the photo is saved as `untagged`.
- **Problem 1: Delete "doesn't work", as you saw.** Cause: the delete permissions were dropped on purpose in step 3 (ADR 0002). Clicking Delete shows the confirm box, then **nothing visible happens**: the app only writes "Photo was not deleted (the database refused it)" to the developer console. The button is still shown on every card. Reproduced with a simulated refusal; no real delete was sent. This is a demo-quality flaw: a button that looks live but silently does nothing.
- **Problem 2: tagging calls the wrong address on the live site.** `TAG_URL` is still `http://localhost:3000/tag`. On the live site the browser tries the *visitor's own machine*; for other people that fails and the photo is saved `untagged`. Harmless for now, and it is a Phase 2 item (planned `/api/tag`).
- **Observation: the gallery grew from 8 to 9 photos.** The newest is `apple.jpg`, uploaded 2026-12-14 14:50 GMT, `untagged`, after the deploy. It was not uploaded by Claude (all Claude's tests were simulated). It is most likely your own test upload, and it suggests a real upload from the live site works; that is not proven, since an upload from your local copy looks the same.
- **Not tested:** a real upload (it would add a photo that can no longer be deleted from the app), the real file-picker dialog (only you can open it), and real tagging (no Vision key).
- **Open decision:** what to do about the silent Delete button (see the choices in the reply). Nothing changed in this step: staging, the live site, Supabase and your repo (same 8 changes) are untouched.

### Step 10: Delete turned back on, at your request (2026-12-14)

- **Your decision:** "nah i want delete to work" (rejecting the options to hide the button or show a message; this chose "turn the permissions back on"). This **reverses step 3** (the drop) and supersedes the "no delete" part of ADR 0002; recorded as [adr/0003-public-key-may-delete-again.md](adr/0003-public-key-may-delete-again.md).
- **Claude's recommendation was against this** while the link is public, because anyone with the link can delete every photo. You chose it anyway; it is your call and it is recorded as accepted.
- **Safeguard first (G2's extra step):** the 6 photos stored in Supabase were copied to `~/Projects/imageweb/photo-backup-2026-12-14/` (outside the repo, no `.env`). The other 3 gallery photos are placeholder images from an outside service, so there is nothing of yours to copy. **All 6 files are byte-for-byte identical (same checksum): the same test picture under different names.**
- **Run in your Supabase SQL editor (your Chrome):**
  ```sql
  create policy "Allow delete photos" on public.photos for delete to anon using (true);
  create policy "Allow delete photo files" on storage.objects for delete to anon using (bucket_id = 'photos');
  create policy "Allow list photo files" on storage.objects for select to anon using (bucket_id = 'photos');
  ```
  Result: "Success. No rows returned." Not a destructive statement, so no warning dialog.
- **Verified:** a read-only listing of the policies on both tables shows six: delete, insert, read on `public.photos` and delete, select, upload on `storage.objects`.
- **Real test on the live site** (a throwaway photo, then removed with the real Delete button):
  1. Uploaded `claude-test-delete-live.png` through the live page: "Photo uploaded.", gallery 9 to 10 photos, file reachable. **This also proves a real upload works on the live site.**
  2. Clicked its Delete button (browser confirm box accepted by script): gallery back to 9 photos, no console errors.
  3. Checked Storage: the file URL answered 200 for a moment, then **400 with a cache-buster**; the Storage listing shows **6 files and not the test file**. So the 200 was a cached copy, **checked this time, not assumed**.
  4. The 9 original photos are untouched. Net result: no test data left.
- **Also done:** the SQL editor was cleared again; the Chrome tab is still open (it has a saved "Untitled query").
- **Risk now live:** anyone with `https://imageweb-sooty.vercel.app` can delete every photo and file. Undo: the three `drop policy` statements in step 3.
- **Your repo and Vercel:** unchanged. No redeploy was needed, because the Delete button was already in the site; only the database permissions changed.

### Step 11: you asked again about a code for the site (2026-12-14), options only

- **You asked:** "is it possible to set it up that only people with a code can get into the site". This came after Delete was turned back on (step 10), so it supersedes the "leave it, no key" decision of step 8c **only if you choose a route**. Nothing was built or changed in this step.
- **Options given:**
  - **A. A gate file in the site (Routing Middleware).** From Vercel's docs (read by a helper agent): file `middleware.js` at the project root is picked up with no `vercel.json` setting; a default-exported function receives a standard `Request`; `next()` from the package `@vercel/functions` lets a request continue; available on all plans; runs on Node.js by default. **The docs do NOT say:** how to send a 401 with a `WWW-Authenticate` header (no example), anything specific to Vite, whether `process.env` is available, or any Hobby limits. So it needs a real test after deploying. It needs one package installed in the **staging copy only**, and you type the code yourself with `vercel env add`.
  - **B. Vercel Password Protection:** Pro only (about $20 a month per project); not on your Hobby plan.
  - **C. Vercel login or Shareable Link:** one link per account on Hobby; not a code; not confirmed for the production address.
  - **D. Supabase Auth login:** the proper fix; a new feature.
- **Honest limit of A to C:** they hide the website, not the database. The Supabase public key was in the public page for about an hour; anyone who saved it can still call Supabase directly (including delete, now allowed by step 10). Only D closes that.
- **Open decision:** which route, and then your yes to any package install and to redeploying (a redeploy replaces the live version).

### Step 12: route C chosen, a shareable link (2026-12-14), research

- **Your decision:** "yeah a sharable link would do" (chosen over a gate file, Pro password or a real login).
- **Facts found (Vercel docs and a community thread; read-only research):**
  - A link is created **in the Vercel dashboard only**: project, Deployments, pick the deployment, **Share**, "Anyone with the link", **Copy Link**. The docs say to use that copied URL, not the one in the address bar. There is no CLI command for it.
  - **Hobby: one shareable link per account in total.**
  - Links are tied to a specific deployment, so a redeploy needs a new link.
  - Expiry: the docs I found do **not** say how long a link lasts or whether you can set an expiry. Check the dashboard when creating it.
  - A community report says a Hobby link could not be created while the project had an auto-linked Git remote. This project has **no Git link** (checked in step 7a).
- **The catch:** the two production addresses, `imageweb-sooty.vercel.app` and `imageweb-jb06.vercel.app`, are **public today** (protection is `all_except_custom_domains`, which does not cover them). A shareable link only matters on a protected address. So for the link to be the only way in, protection has to be widened to **all deployments**. Vercel's own sources **conflict on whether Hobby allows that** (one says all plans, one says Pro and Enterprise). It can only be found out by trying.
- **Proposed next step (a settings change on Vercel, so it needs your yes):** `vercel project protection enable --vercel-authentication --deployment-type all`, then an anonymous `curl` of both addresses to confirm they now ask for a sign-in. If Hobby refuses, nothing changes and we choose a fallback together.
- **Then:** you create the link in the dashboard (the link is an access secret; I would not create it unless you ask), and share it only with the demo attendees.
- **Same limits as every site gate:** it hides the website, not Supabase. The public key was exposed for about an hour while the site was public, and Delete is open (step 10), so someone who saved the key can still call Supabase directly. Only a real login (route D) closes that.
- **Nothing changed in this step.**

### Step 12b: protection widened to all deployments, the site is now private (2026-12-14)

- **Your decision:** "Yes, try it".
- **Done (a settings change on your Vercel project):** `vercel project protection enable imageweb --vercel-authentication --deployment-type all`. Vercel accepted it, so **Hobby does allow "All Deployments"** (the conflicting sources in step 12 are settled by this).
- **Before:** `ssoProtection: all_except_custom_domains`. `imageweb-sooty.vercel.app` answered 200 (public); `imageweb-jb06.vercel.app` and the deployment's own address already redirected to a Vercel sign-in (302).
- **After (anonymous requests, plain `curl`, nothing changed by checking):** all three addresses, `imageweb-sooty.vercel.app`, `imageweb-jb06.vercel.app` and `imageweb-1jhbnd4zi-jb06.vercel.app`, redirect to a Vercel sign-in (302). The site's JavaScript file also redirects (302), so nothing is served without a sign-in. Setting is now `ssoProtection: all`.
- **Consequence right now:** **the site is private. Only you, signed in to Vercel, can open it.** The people at the demo cannot until the shareable link exists.
- **Undo (back to the previous setting, public production address):** `vercel project protection enable imageweb --vercel-authentication --deployment-type standard`. (The previous type was recorded by Vercel as "standard", shown earlier as `all_except_custom_domains`.)
- **Next:** you create the shareable link in the dashboard (Deployments, the latest deployment, Share, "Anyone with the link", Copy Link). One per Hobby account, tied to that deployment. Check the dashboard for an expiry option. Then share it only with demo attendees.
- **Your repo, staging, Supabase:** unchanged (same 8 changes).

### Step 12c: creating the shareable link in Chrome, stopped (2026-12-14)

- **Your decision:** "You do it in Chrome" (rather than creating the link yourself).
- **What happened:** you were already signed in to Vercel in Chrome. The deployment's page (`vercel.com/jb06/imageweb/<deployment id>`) loaded, but **screenshots of Chrome time out in this setup**, so Claude could only work from the page structure. The page's **Share buttons have zero size on screen** (collapsed in the layout), clicking one opened nothing, and the only visible control was a "Deployment Actions" menu whose items could not be read. After several failed attempts the rule is to stop rather than keep clicking blind.
- **Nothing was created or changed:** no link exists, no setting was touched. The Chrome tab was left open on the deployment page.
- **Open:** you create the link yourself (steps in the reply: Deployment Actions or Share, "Anyone with the link", Copy Link), or tell Claude to try another way. The site stays private until a link exists.

### Step 12d: you suggested adding the person by email (2026-12-14)

- **You said:** "i can just add him by email" (after pasting the plain site address, which is not a shareable link: it redirects anyone without access to a Vercel sign-in, checked with an anonymous request).
- **Research (Vercel docs and community posts):** Hobby accounts **cannot add team members** (that needs Pro: Developer seats $20 per user per month; Viewer seats free). The docs' "Sharing a Preview Deployment" page describes a **limited Hobby option: one collaborator at a time on preview deployments**. Not confirmed for production deployments such as this one. The invited person needs a **Vercel account** (free). The invite sends an email, so **you** send it, not Claude.
- **Unverified:** exactly what access an invited person gets (deployment view only, or project settings and the environment variables with the Supabase values). Read the invite dialog before sending.
- **Compared with the shareable link:** a link needs no account but is hard to find or create in this dashboard; an email invite needs the person to have an account and is limited to one person.
- **Status:** your idea, not yet done. Nothing changed. The site is still private (protection `all`).

### Step 13: commit everything, push, and pin on GitHub (2026-12-14)

- **Your decision:** "also then lets push it all to github. and then we should make sure imageweb and gradepilot are pinned to the front page of my github". This replaces the earlier "nothing to github, I'll do it myself" (step 7 rule): you now asked Claude to do it. You also said "ill add his email later when im done" (the interviewer's access is yours to do later).
- **Checked first (read-only):** branch `main`, in sync with GitHub; no `.env` file tracked; no secrets in the files (the only "secret-looking" match in `package-lock.json` is a `sha512` package checksum); no personal email, Supabase project address or Vercel project IDs in the docs (only your GitHub username and the Vercel site address).
- **Two local commits made** (history style kept short and lowercase): one for the code (`backend/server.js` and 5 files in `src/`: 6 files), one for the docs (`CONTEXT.md` and `docs/`: 7 files). Not included, on purpose: everything outside the repo (the Vercel staging copy with its `vercel.json`, `.vercelignore` and `.vercel`, the photo backup, the snapshots).
- **Push: did not happen.** `git push origin main` failed with "could not read Username for https://github.com": no saved GitHub credentials in this environment (no credential helper, no SSH key, no `gh` tool). Claude does not enter logins. GitHub's `main` is unchanged. **You run `git push origin main` yourself.**
- **Pinning:** a profile can pin up to **6 public repositories or gists, in total**, that you own or contributed to ([GitHub docs](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/pinning-items-to-your-profile)). It is done in the web page ("Customize your pins"); there is no command for it, and Claude does not do it for you. **ImageWeb is the repo named `project-1`** (public) and would show as "project-1" unless renamed. **No repository named GradePilot** was visible among your 10 public repos (`project-1`, `project-2`, CS230-Coursework, react-learning, cs50, CS335-java-coursework, two COVID trackers, spammer.py, python): it may be private, in an organisation, or under another name. **Open question for you.**
- **Your answer:** "gradepilot is project -2 / imageweb is project-1". So **GradePilot = `project-2`** (public, last pushed 2026-07-04, no description) and **ImageWeb = `project-1`** (public, no description). Both are public, so both can be pinned. Pinned cards show the repo name and its description, so both currently show as plain "project-1" and "project-2" with nothing underneath.
- **Before pushing (checklist given to you):** needs your GitHub login; your skim of the docs (they become public); then, before an interviewer opens it: a real README, a repo rename and descriptions, and a decision on whether the README links to the demo site (which is private right now).
- **Suggestions, not done:** rename `project-1` to `imageweb` in GitHub's settings (old links redirect); replace the README, which is still the Vite template, before an interviewer opens the repo.

### Step 14: README, `.env.example`, and a review of both GitHub repos (2026-12-14)

- **Your decisions:** "Yes, write the README and .env.example", "and then of course include our worklog and stuff", "dont push anything", "take a look at the repos as they are and let me know what we gotta change", "give me a line by line on how i can do that myself".
- **Written, not committed (so you can review them first):** `README.md` (replaces the Vite template: what it does, how it fits together, run it locally, honest status, known limits, links to the docs, tech), `.env.example` (the two Supabase names, no values) and `backend/.env.example` (`VISION_API_KEY`, no value). Checked: `.env` and `backend/.env` are ignored by git, the example files are not, all links in the README point at files that exist, and the example files hold no values.
- **README honesty points:** says the real Google Vision call has never run (no key) and that checks were by hand; says there is no login and that delete was turned on knowingly; says the live demo is access restricted ("ask if you would like to see it"), because the site is private right now.
- **Nothing pushed.** Two local commits are still ahead of GitHub; the three files above are uncommitted.
- **Review of the repos as they are on GitHub (public, read-only):**
  - **ImageWeb = `project-1`:** public, branch `main`, 18 files, no description, no website, no topics, no licence; README is the Vite template; no `.env.example`; GitHub still holds the **older code** (before auto-tagging, tag chips, delete and the new layout; 2 commits behind your machine).
  - **GradePilot = `project-2`:** public, branch `main`, 17 files, website set to `https://gradepilot-rho.vercel.app` (**opens for anyone, HTTP 200**, so it can be sent to the interviewer as it is), no description, no topics, no licence; **README is a single line (the link)**; the app only uses React and makes no outside calls.
  - **Both:** no `node_modules`, no `.env` file ever committed; a scan of the **full history** of both (14 and 9 commits, plus your 2 local ones) found **no key-like strings**. Counts only; no values were printed.
- **What to change (given to you as a line-by-line guide):** review and commit the README and examples; push (needs your login); rename `project-1` to `imageweb` and `project-2` to `gradepilot`; add a description and topics to both; write a real README for GradePilot; pin both; optional: add a licence.

### Step 15: clean-up before the push (2026-12-14)

- **Your decisions:** "ok i think we can push everything to project 1, remove all the old stuff that isnt good". I asked what "old stuff" meant and you chose **"Only unused CSS"**. Rewriting GitHub's history was offered and **not** chosen, so all 11 old commits stay.
- **Removed from `src/App.css` (36 lines, 5 blocks):** `.navbar-logo`, `.nav-links` (and `.nav-links i`), the phone `@media` block for `.profile-photo`, `#addPhotoInput`, `.add-photo-button`. These were left over from the first mock-up; no component uses any of those names.
- **Checked:** the computed style of every element on the page (34 elements) gives the **same fingerprint before and after** (`f4db2000`), and `npm run build` passes. The page looks identical.
- **Commits (local, not pushed):** one for the CSS clean-up, one for the README and the two `.env.example` files, then the docs commit. **Push still needs your login** (git has no GitHub credentials here).
- **Seen in passing:** the gallery currently shows 3 photos (the July samples, tags car/bike, tea/coffee, beach/sunset). The test uploads from earlier are gone.

### Rule added by you (2026-12-14): nothing goes to GitHub

You said: "nothing to github ill look through everything first and then do it myself."
- **No push, no commit, no PR, no GitHub integration** from Claude. You will do any GitHub step yourself after your review.
- **For the Vercel steps:** `vercel link` and `vercel deploy` can offer to connect a Git repository. Claude answers **no** to any such prompt. The deploy uploads this folder directly through the CLI and does not use GitHub (G8).
- This matches the earlier rule "no committing until I review everything" (B1), and extends it to pushing.

### Notes about the browser steps
- Screenshots of the Supabase tab timed out, so it was driven through the page structure instead.
- Typing into the editor did not register (the same as on 2026-11-27), so text was set through the editor's own API.

## A6. Risks that stay even under the assumed plan

- **Anyone can upload files** to your bucket while the site is up (anon insert stays open under G2 option b).
- **The key is visible to anyone** who views the page's source. That's how Supabase's public key is meant to work, and it's only safe once permissions are locked down properly.
- **Backups:** the 8 original photos exist only in Supabase and (for the three sample ones) as placeholder-service URLs. A backup before the demo is cheap insurance.
- **No automated tests** exist anywhere in the project. Everything was checked by hand in the browser.

---

# Part B: Master decision log, everything so far

One list, in the order things happened. For the reasoning, the alternatives, and the line-by-line explanations, follow the link in each section.

## B1. Ground rules you set (2026-11-27)

| Rule | Source |
|---|---|
| You want to understand every line so you can recreate it yourself: explain what each change does and why, keep code simple, use named intermediate variables | Your brief |
| Pause after each step so you can test it | Your brief (later relaxed for steps 2 to 4, and for round 1 items 3 to 5: "just build each item step by step no stops") |
| Don't make changes beyond the current step | Your brief |
| Never print, commit or log the Vision API key | Your brief |
| Tell you before anything that installs packages or changes git state | Your brief |
| Don't touch `App.css` | Your brief. **Lifted on 2026-11-27** for the front-end work (frontend Q1), as long as the original stays saved |
| **No committing until you've reviewed everything** | You: "no commiting until i review everything" and "no commiting remember". Saved to Claude's memory |
| Keep a record: snapshot of the code before changes, completion before/now/target, every decision | You, 2026-11-27 |

## B2. Project goal and shape

- **Goal (you confirmed):** a personal photo gallery where you upload a photo, Google Vision tags it automatically, and you search by tag. Tags are accepted by confidence score.
- **Stack:** React + Vite front end, Supabase (a `photos` table and a public `photos` Storage bucket), an Express backend that calls Vision.
- **Why a backend at all:** the Vision key must stay off the browser, and Vision can't fetch from a Supabase URL, so the image goes in as base64.
- **Why a `/tag` failure can't lose the upload:** the file is already in Storage before tagging happens, so a failure saves the photo as `untagged`.
- **Completion estimate (you):** the whole project was about **80% built** because the front end was "a very rough template". Details in [auto-tagging-worklog.md](auto-tagging-worklog.md) section 3.

## B3. Auto-tagging: decisions Claude made in step 1, which you kept

Full reasoning in [auto-tagging-worklog.md](auto-tagging-worklog.md) section 5a. You confirmed all of them when you answered Q2 "keep step 1 as it is".

| # | Decision | Short reason |
|---|---|---|
| D1 | Call `dotenv.config()` at the top of `server.js` | It was imported but never called, so the key could never load |
| D2 | Read the key once into `VISION_API_KEY` | A named constant is easier to read |
| D3 | Client sends `{ "image": "<raw base64>" }` and gets back an array of tags; errors come back as `{ "error": ... }` | Vision rejects the `data:` prefix; an array leaves storage format to the client |
| D4 | `MAX_LABELS = 5`, passed to Vision as `maxResults` | Same result as filtering in our own code, with less code |
| D5 | `MIN_SCORE = 0.7` | Wrong tags hurt search more than missing ones; a starting point not yet measured on your photos |
| D6 | Key sent in the `X-Goog-Api-Key` header, not the URL | URLs end up in logs |
| D7 | Status codes 400 (caller's mistake), 500 (server misconfigured), 502 (Vision failed) | Each tells you where to look |
| D8 | Two separate Vision error checks (whole request refused vs this image failed) | The second arrives with HTTP 200 and is easy to miss |
| D9 | Full error details go in the server log; the browser gets short messages | Keeps Google's internals out of the page |
| D10 | No labels returns `[]` with 200 | Finding nothing is a valid result |
| D11 | `try/catch` around `fetch`, with `let visionData` declared before it | `fetch` throws only when Vision can't be reached |
| D12 | Keep the 10 MB JSON limit | Base64 is a third bigger; Vision's own limit is about 10 MB. **Will need a note if deployed on Vercel (G7)** |
| D13 | Use Node's built-in `fetch` | No package to install |
| D14 | `req.body?.image` | Express 5 leaves `req.body` undefined with no body |

## B4. Auto-tagging: grilling session 1 (all accepted)

Full questions word for word in [auto-tagging-worklog.md](auto-tagging-worklog.md) Appendix A.

| Q | Decision | You |
|---|---|---|
| Q1 | Build steps 2 to 4 in one go, each with its own test checklist | accepted |
| Q2 | Keep step 1 as written | accepted |
| Q3 | Vocabulary: **Photo, Label, Tag, Untagged**. Nothing confident enough means `untagged`, same as a failure; searching "tag" matching untagged photos is fine; old photos stay untagged | accepted |
| Q4 | Base64 in the browser with `file.bytes()` then `bytes.toBase64()` | accepted |
| Q5 | A `getTags(file)` helper that never throws; console-only errors; `TAG_URL` as a named constant | accepted |
| Q6 | Save tags as `tags.join(', ')`; show them in a `<p>` below the square photo, not inside it | accepted |
| Q7 | Fix the `item-img` / `item-image` class-name typo | accepted |
| Q8 | See raw scores by calling Vision with curl and the key in a shell variable | accepted |
| Q9 | Record "tags as comma-separated text" as ADR 0001 | accepted |

## B5. Snapshots, logs and the "no stops" instruction

| Decision | Who | Source |
|---|---|---|
| Snapshot of the original code from the last commit (`git archive`), next to the project, without `.env`, `node_modules`, `.git` | Claude, on your request | auto-tagging-worklog S1 to S3 |
| Completion measured with a 12-item checklist, "built" and "proven" counted separately; your own 80% overrides it for the whole project | Claude, then you | auto-tagging-worklog S4 |
| Documentation lives in Markdown in `docs/` | Claude | S5 |
| Full grilling session saved word for word as an appendix | You asked | auto-tagging-worklog Appendix A |
| Tests that need no key were run in your browser: uploads with the backend up and down, an oversized photo, search | You asked ("tested without the auto tags") | auto-tagging-worklog 8a |
| Two helper files outside the repo: `~/Projects/imageweb/.claude/launch.json` (starts both dev servers) | Claude | auto-tagging-worklog section 7 |

## B6. Front end: decisions you made (grilling session 2, all accepted)

Full text in [frontend-worklog.md](frontend-worklog.md) section 5.

| Q | Decision |
|---|---|
| Q1 | `App.css` may be edited, as long as the original is kept saved |
| Q2 | Round 1 = items 1 to 5; round 2 = items 6 to 8 (later built too) |
| Q3 | Keep the template's look and make it consistent |
| Q4 | One item at a time (later: "just build each item step by step no stops") |
| Q5 | Commit the tagging work first. **Superseded:** you later said no commits until you've reviewed everything |
| Q6 | A front-end worklog in the same style |
| (yours) | **Make a mock in Claude Design first.** You then approved it: "Looks good, build it" |

## B7. Front end: choices Claude made, which you approved by approving the mock

M1 system font stack; M2 content centred at 960 px; M3 logo left and search right, with a "Search by tag" placeholder; M4 dark 44 px "Add photo" button; M5 status message beside the button; M6 tags as small grey text; M7 empty-state wording; M8 grid gaps 24 and 16 px; M9 three columns (phone layout came in item 7). Details in [frontend-worklog.md](frontend-worklog.md) 5b.

## B8. Front end: what was built (8 of 8)

| # | Item | Decided by |
|---|---|---|
| 1 | Newest photos first (`.order('created_at', { ascending: false })`) | Q2 |
| 2 | Base styles | Q2, M1 to M3, M6, M8 |
| 3 | Empty states ("No photos yet", "No photos match …"), with a `hasLoaded` flag so the first doesn't flash | Q2, M7 |
| 4 | Upload feedback from one `status` value | Q2, M5 |
| 5 | Real upload button with a hidden input and `useRef`. **Claude chose this** over the CSS trick, because you asked for no stops | Claude |
| 6 | Tag chips that search when clicked; `untagged` stays plain text | Q2 |
| 7 | 3, then 2, then 1 columns at 700 and 420 px | Q2 |
| 8 | Delete button with a confirm prompt; row deleted first, then the file. **Claude chose** the order and the `window.confirm` prompt | Q2 |

## B9. Supabase permissions: the three you authorised

Each was run in your Chrome, in the `imageweb` project's SQL editor. **Undo SQL for each is in [frontend-worklog.md](frontend-worklog.md).**

| When | Permission | Why | You |
|---|---|---|---|
| 2026-11-27 | `delete` on `public.photos` for the public key | Delete button | "you run it. i cant for now", and "claude in chrome" |
| 2026-11-27 | `delete` on `storage.objects` (`photos` bucket) for the public key | Delete the file too | same |
| 2026-11-29 | `select` on `storage.objects` (`photos` bucket) for the public key | Storage only deletes files it can see; without it, delete returned an empty list | "Yes, add it" |

**Consequence you were warned about:** anyone with your Supabase URL and key can delete photos and list the bucket. Safe enough on your own machine; **the reason G2 exists now.**

## B10. Corrections: things Claude got wrong and fixed

Listed so the log is honest.

| Date | What was wrong | Fixed |
|---|---|---|
| 2026-11-27 | Claude guessed the odd tags on the three oldest photos were typed by hand | They are placeholder-service sample data (URLs ending `400?random=1`); the note was corrected |
| 2026-11-27 | Claude said its notes already recorded "no committing before review" when they didn't | Written to memory right away (`feedback-no-commits-before-review`) |
| 2026-11-29 | Claude said Storage "returned the removed file" and the file still loading was "probably cache" | Neither had been checked. The file really was still there; the cause was the missing read permission, fixed by the third permission above |
| 2026-11-29 | Claude only linted `src/` and missed `'process' is not defined` in `backend/server.js` | Reported; left open (G10) |

## B11. Test data and cleanup

Four test photos were created during testing (`claude-test-1` to `-5`, plus a fifth throwaway). All were deleted through the app's own Delete button, and their files are gone from Storage. Your 8 original photos were never touched. No fake rows were ever written (network tests used faked replies).

## B12. Still open from earlier work

| Item | State |
|---|---|
| **Vision API key** | Not in `backend/.env`. Real tagging has never run. This blocks: `/tag` against real Vision, real tags saved on upload, the full end-to-end test |
| The real file picker | Only you can open it; the browser pane can't |
| Checkpoint commit of the tagging work | Drafted in frontend-worklog section 3. **On hold: you said no commits until you've reviewed** |
| ESLint `process` error in `backend/server.js` | Left alone; would also affect `api/tag.js` (G10) |
| Unused template CSS (`.nav-links`, `.profile-photo`, `#addPhotoInput`, `.add-photo-button`, `.navbar-logo`), and the README | Left alone |
| Your review of everything | Pending |

## B13. Completion, as of today

| Measure | Value |
|---|---|
| Whole project (your estimate, 2026-11-27) | 80% built |
| Auto-tagging, 12-item checklist | 11 built, 9 proven (75%) |
| Front end, 8 items | 8 built and checked in the browser (100%), except the real file picker |
| Deploy | 0%: nothing deployed (Part A) |

## B14. Decisions on deploying, in the order you made them (2026-12-14)

Every answer you gave about getting ImageWeb live, in your own words where short, with what it led to. Claude's recommendations that you did not answer separately are not listed here: see A4.

| # | When | You said | What it decided | Result |
|---|---|---|---|---|
| 1 | Start | "can we get this live with vercell?" | Put the site on Vercel | Claude explained the plan and the security risk |
| 2 | Q1 | "i just need it live for a demo" | The purpose is a demo, so a public link for a limited time | Led to G1 to G3 |
| 3 | Q2 | "yeah" | Front end first, `/tag` function afterwards | Phase 1 and Phase 2 (G4) |
| 4 | Q3 | "ok cool" | Run locally with a small Vite proxy setting once `TAG_URL` becomes `/api/tag` | Not built yet |
| 5 | Q4 | "yeah lets build the log of all our desicions so far" | This file | Parts A and B written |
| 6 | Grill rule | "if we dont have desicions made for certain thing you can make up questions and answers using the /mattpocock-skills:grill-with-docs" | Claude may propose answers to open questions, to be confirmed | Questions G1 to G11 |
| 7 | G1 to G11 | "yeah confirm all of them" | All 11 proposed answers are yours | A4 marked CONFIRMED; ADR 0002 written |
| 8 | Supabase | "Yes, drop them" | Drop the delete and list permissions | Done: only insert, read and upload remain |
| 9 | Waiting | "Yes, keep waiting" and "Will do" | Wait for the Supabase restore; you tell Claude when it is healthy | "good now" |
| 10 | CLI | "Yes, install it" | Install the Vercel CLI globally | Vercel CLI 69.1.0 |
| 11 | Rule | "nothing to github ill look through everything first and then do it myself" | No push, PR or GitHub link from Claude; you push after your review | Linked in a git-free staging copy |
| 12 | Sign-in | "I'll sign in" and "loggin in" | You sign in to Vercel yourself | Signed in as `kingjacob2020` |
| 13 | Link | "yh" | Run `vercel link` | New Vercel project `imageweb` linked (in staging) |
| 14 | vercel.json | "Explain more first", then "Yes, go with option A" | Delete the CLI-generated `vercel.json` | Done in staging; did not fully work (see A7, step 5b) |
| 14v | Clean-up | "push everything to project 1, remove all the old stuff that isnt good" | Remove only the unused CSS; keep all history; push is yours to run | 5 unused blocks removed, look unchanged (step 15) |
| 14u | README | "Yes, write the README and .env.example ... include our worklog and stuff ... dont push anything" | Write README, `.env.example` and `backend/.env.example`, linking the worklogs; review both repos; push nothing | Written and left uncommitted; both repos reviewed and clean (step 14) |
| 14t | Repos | "gradepilot is project -2 / imageweb is project-1" | GradePilot is `project-2`, ImageWeb is `project-1` | Both public and pinnable; names and descriptions still to improve (step 13) |
| 14s | GitHub | "lets push it all to github" and "make sure imageweb and gradepilot are pinned" | Commit everything and push; pin both repos on your profile | Committed locally (2 commits); push needs your login, so you run it; pinning is a web step (step 13) |
| 14r | Who to add | "thats the email there" (pasted the interviewer's email) | The person to give access to is the interviewer who will view the demo; the address was given in chat and is deliberately not stored in this repo | You add him in Vercel yourself; Claude sends and books nothing |
| 14q | Access route | "i can just add him by email" | Give one person access by email instead of a link | Researched (step 12d); you do it, not yet done |
| 14p | Link | "You do it in Chrome" | Claude creates the shareable link in your Chrome | Stopped: Chrome buttons not usable blind (step 12c); no link yet |
| 14o | Protection | "Yes, try it" | Widen Deployment Protection to all deployments | Accepted on Hobby; site is now private until a shareable link is made (step 12b) |
| 14n | Access route | "yeah a sharable link would do" | Use a Vercel shareable link as the way in | Researched (step 12); protection widening awaits your yes |
| 14m | Access (again) | "is it possible to set it up that only people with a code can get into the site" | Ask for a code gate | Options laid out (step 11); route not chosen yet |
| 14l | Delete | "nah i want delete to work" | Turn the delete and list permissions back on, even with the public link | Done and tested for real (step 10); ADR 0003 |
| 14k | Testing | "test the site to make sure all features work / i was checking and delete doesnt work" | Test every feature on the live site | Done (step 9): all pass except Delete, which is refused by design and fails silently |
| 14j | Access | "Yes, leave it" | Confirmed: leave the site public, no key | Final. No gate built (step 8c) |
| 14i | Access | "actually is it not fine to leave as is, as there is no data" | Reconsider the key: leave the site as it is (public, no gate) | Leaning, confirmed in 14j (step 8b); no gate built |
| 14h | Access | "yes keep it up but lets just set a key to access the site" | Keep the production link up for the demo, but require a key to open it | Researched (step 8a); route not chosen yet |
| 14g | Cleanup | "Yes, revoke it" | Revoke the protection-bypass secret that `vercel curl` created | Done: 0 secrets left (step 7c) |
| 14f | Deploy | "Yes, deploy preview" | Run the deploy from staging | Built and live, but as the PRODUCTION deployment, publicly reachable at `imageweb-sooty.vercel.app` (step 7b) |
| 14e | Deploy type | "Preview deploy" | Prepare a preview deploy, not production | Staging re-synced, dry run clean; protection found ON (step 7a) |
| 14d | Settings | "Yes, set them" | Claude copies the two Supabase values from your `.env` into the Vercel project (Production and Preview), never printing them | Done (step 6b) |
| 14c | Upload | "Yes, leave them out" | Exclude `docs/`, `CONTEXT.md` and `backend/` from the upload with a staging `.vercelignore` | Dry run: 16 files, no `.env`, no docs (step 5d) |
| 14b | Framework | "Yes, one-line file" | Force Vite with `{ "framework": "vite" }` in staging, not a Vercel setting change | Dry run now shows Vite (step 5c) |
| 15 | Docs | "please make sure you are documenting all my desicions" | Every decision of yours is logged here | This table |

**Decisions still open** (nothing is decided until you answer): who creates the shareable link (you, or Claude in your Chrome if you ask), when to take the site down after the demo (G3), and Phase 2 (real tagging, needs a Vision key).
