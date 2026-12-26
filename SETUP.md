# Today's Workout: setup on iPhone (free, offline, data stays on your phone)

Same steps as Today's Food.

## 1. Put it online (5 minutes, once)
1. Tap the zip in the Files app to unzip it.
2. Open github.com in Safari and sign in.
3. Tap + > New repository. Name: `todays-workout`. Public. Tick "Add a README file". Create.
4. Tap Add file > Upload files. Choose all 10 files from the folder, then Commit changes:
   index.html, app.js, plan.js, clips.js, stamina.js, watch.js, sw.js, manifest.json, icon-180.png, icon-512.png
5. Settings > Pages: Deploy from a branch, `main`, `/ (root)`, Save.
6. After 1 to 2 minutes it is at `https://YOUR-GITHUB-NAME.github.io/todays-workout/`

The files hold only the plan and the demo videos. Your age, weight, heart rate and logs are never uploaded.

The repository is public, so anyone who finds it can read those files. stamina.js holds the general stamina and control advice, with nothing about you in it. If you would rather not have it there, leave that one file out: the rest of the app works the same without it.

## 2. Put it on your home screen
1. Open that address in Safari.
2. Share > Add to Home Screen > Add.
3. Open it once from the icon while online. After that it works in the gym with no signal.

Always use the icon: your saved data belongs to it, not to Safari.

## 3. Link Apple Health (6 minutes, once)
Web apps cannot read Apple Health directly, so the free Shortcuts app carries the numbers. The Health tab in the app shows the same steps.

**Health to app.** In Shortcuts tap + and name it `Health to Workout`.
1. Find Health Samples: Resting Heart Rate, sort by Start Date, latest first, limit 1.
2. Get Details of Health Samples: Value.
3. Repeat 1 and 2 for Weight.
4. Text: `rhr=` then the first Value, a space, `kg=` then the second Value.
5. Copy to Clipboard.
Run it, allow access, then tap Paste in the app's Health tab.

**App to Health.** Make one named exactly `Log strength`.
1. Get Numbers from Input (Shortcut Input).
2. Log Workout: Traditional Strength Training, Duration = Numbers in minutes, Distance = 0.
Duplicate it as `Log cardio` with type Indoor Cycle or Indoor Walk.
After a session, tap Send to Health in the app.

Action names can differ a little between iOS versions.

## 4. Apple Watch (optional)
Health tab > tick "I have an Apple Watch".
1. On Today tap Send to my watch, then Save to Files.
2. Open the file in the Files app and tap Add to Workouts.
3. On the watch: Workout > Traditional Strength Training (or your cardio machine) > the small menu > pick your session.
4. After each set, double-tap the watch screen. It counts your rest and taps your wrist.
5. Tick your sets in the app as usual. Skip "App to Health", or the session is counted twice.

The weights change as you get stronger, so send a fresh file for each session and delete old ones from the watch.
This was checked against files made by Apple's software, but not on a real watch. If a file does not open, the Health tab shows how to build the session on the watch by hand.

## 5. Keep your log safe
Health tab > Save backup, now and then, to Files or iCloud Drive. Deleting the icon deletes its data. Load backup brings it back. The backup includes your stamina log. The spreadsheet leaves it out.

## 6. Updating later
Upload the changed files plus sw.js, then open the app twice while online.
