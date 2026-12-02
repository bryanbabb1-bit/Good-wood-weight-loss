# Good Wood Weight Loss Challenge

Mobile-first web app (installable to the home screen) for the group weight challenge starting **Nov 30, 2026**.

- **Me:** weigh in as often as you like (every weigh-in updates your progress), your % and lbs change, rank, weight chart, history, change PIN
- **Board:** weekly and overall leaderboards, separate Lose and Gain tracks, ranked by % change
- **Group:** total lbs, average %, who still needs to weigh in, group trend chart
- **Shouts:** automatic weekly highlights (biggest loser, top gainer, milestones, perfect attendance) plus kudos with reactions
- **Sit-ups:** daily 100 sit-up check-off. Back-date any day since the start (no future days), streaks, its own leaderboard (days completed, then streak) and a group total (check-offs x 100)
- **Commissioner:** passcode-gated admin to add people, set tracks, reset PINs, fix any weigh-in, delete shouts, export/import backups

Raw weights are only visible to the person and the commissioner; everyone else sees % and lbs changed.

## How weigh-ins count
- The start-day weigh-in (Nov 30) is the baseline. Saving again on the start day corrects it.
- After that, every weigh-in is kept and your latest one is your current progress.
- Week N covers the 7 days ending on its weigh-in day (Week 1 = Dec 1 to Dec 7). Your latest weigh-in in that window is your weekly result, compared with where you stood before the week.
- Moving away from your goal (gaining on Lose, losing on Gain) is shown honestly and counts in every stat; the copy stays supportive.

## Settings
Edit `config.js` (start date, number of weeks, milestones).

## Run locally
`python3 -m http.server` then open http://localhost:8000. Add `?today=2026-12-21` to the URL to preview a later week.

## Shared database (Supabase)
1. Create a free project at supabase.com.
2. SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
3. Settings → API: copy the Project URL and the anon/publishable key into `config.js`, and set `backend: "supabase"`.
4. Open the app, tap **Commissioner**, set the passcode, and add everyone with a PIN.

Tables are locked (row-level security, no direct access). The app only calls Postgres functions that check the person's PIN or the commissioner passcode. PINs and the passcode are stored hashed.

With `backend: "local"` data stays in one browser, which is handy for trying things out (Commissioner → Load demo data).
