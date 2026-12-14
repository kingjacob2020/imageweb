# Original decisions (before Claude worked on the project)

These are the choices in the first 9 commits (14 July to 26 August 2026, up to `20944da`), with the reason for each and the cost it carries.

## Round 1

| # | Decision | Reason | Known cost or limit |
|---|---|---|---|
| 1 | A test login saved a plain-text password in `backend/data/users.json` (first commit) | A throwaway test account (`123456`). Not a real password. | The file is still readable in the old commits on GitHub, along with the email address. Jacob decided not to rewrite history. |
| 2 | Start with an own Express backend, JSON files and signup/login | The simplest thing that works with no outside services, and a way to learn how a backend works | Plain-text passwords, no real security. It was only a learning step. |
| 3 | Drop the backend for Supabase (`c46a55e`), and drop the login with it | No server to run or deploy. A one-person gallery did not need accounts yet. | The app has no login, which causes the exposure in decision 5. |
| 4 | Bring Express back (`20944da`) | Planned home for the Google Vision call, so the key stays off the browser | The server is not deployed. The tag address is still `localhost`. |
| 5 | The browser talks to Supabase directly with the public key, no login | Fine for a one-person learning project. Supabase is built for it. Login to come later. | Anyone with the key can read, and (with the policies added later) insert and delete. See ADR 0002 and 0003. |
| 6 | Filter photos in the browser after loading all of them | The simplest search, no query per keystroke | Slow with thousands of photos. Change it when the list gets large. |
| 7 | Store the full public URL in each row | Simplest, no extra call to show a photo | Moving the storage bucket breaks old rows. |
| 8 | Name files `Date.now() + '-' + file.name` | The timestamp avoids name clashes | Odd characters in the original name pass through unchanged. Cleaning the name would be safer. |

## Round 2

| # | Decision | Reason | Known cost or limit |
|---|---|---|---|
| 9 | Tags are one comma-separated text column (see ADR 0001) | Simplest: no joins, easy to read and write | Cannot query by tag efficiently in the database. A tag containing a comma breaks it. |
| 10 | New photos are saved with the text `untagged` | Gives search something to match with no extra code | The word does double duty: a photo really tagged "untagged" looks the same as one with no tags. |
| 11 | No automated tests | Manual checks were enough for a learning project at this size | Later changes can break things silently. First tests to add: tag splitting and search. |
| 12 | React and Vite, plain JavaScript, one CSS file, no router or state library | Common and quick to start, readable while learning. Add extras when a real need appears. | None needed yet. |
| 13 | The gallery refreshes through a `refreshCount` number the parent bumps after an upload (`845a85f`) | The smallest change that made uploads appear | One extra request per upload. Move the list into shared state if more components need it. |

## Related
- [ADR 0001](adr/0001-tags-as-comma-separated-text.md) records decision 9.
- [ADR 0002](adr/0002-public-key-may-insert-for-demo.md) and [ADR 0003](adr/0003-public-key-may-delete-again.md) record the later consequences of decision 5.
