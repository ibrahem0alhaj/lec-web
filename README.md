# إشراقة فهم

An Arabic-language website for selling access to recorded university lectures. The instructor collects payments in person, generates a numeric login for each student and assigns access by subject. The app uses Node.js 24 and SQLite and has no external package dependencies.

## Features

- **Student library** — Arabic right-to-left interface, assigned subjects, private video streaming, lecture attachments, and optional remembered sign-in.
- **Continue Watching** — Resume from the last saved position. Lectures are marked watched when they finish, and students can change the marker manually.
- **Playback preferences** — The player remembers speed, volume, and mute in the current browser. Devices that use hardware volume controls still manage volume at the device level.
- **Next Lecture** — When a video ends, a button opens the next lecture in the same subject, in publication order. Playback advances when the student selects it.
- **Instructor tools** — Upload lectures and attachments, manage subjects and prices, generate student credentials, and manage subscriptions and browser access.
- **Owner dashboard** — View storage and traffic, review enrollment and lecture totals, and manage instructor accounts.

## Start the site

Install FFmpeg on the host for automatic lecture preview images. The Docker image includes it.

From this directory, run:

```sh
npm ci
read -r -p "Instructor username: " ADMIN_USERNAME
read -r -s -p "Instructor password: " ADMIN_PASSWORD
printf '\n'
ADMIN_USERNAME="$ADMIN_USERNAME" ADMIN_PASSWORD="$ADMIN_PASSWORD" npm start
```

Use a unique instructor password of at least 12 characters. The bootstrap credentials create the first instructor account in the database. Subsequent launches can run `npm start` using the same data directory. For an upgraded instructor account, the old email prefix is used as the username when it is a valid and available username.

- Open `/admin` to add subjects, assign each lecture to a subject, and manage subscriptions by student ID. Enter a student name and select their subjects to generate an 8-digit ID and a 12-character password. Copy the credentials when they appear and share them privately. The student list supports filtering by subject and Riyadh join date. Each subscription lasts until the instructor removes it. Hiding a subject removes it and its lectures from student libraries. Showing it again restores access for students still assigned to it. Deleting an empty subject also removes its student assignments. Move any lectures to another subject before deleting it.
- Existing student accounts receive an 8-digit ID on upgrade. Look up their IDs in **الطلاب** and share them with the students. Their existing passwords, subject assignments, and browser links carry over. Use **تغيير كلمة المرور** to replace a student password without changing their ID.
- From **المواد**, set the first midterm, second midterm, and final prices in Saudi riyals. **سعر الاشتراك** at `/prices` is public and lists visible subjects once all three prices are saved. Set prices on existing subjects with **تعديل الأسعار**.
- Open `/student` for student sign-in. Students see only subjects assigned to their account and can play lectures only in those subjects.
- On upgrade, existing lectures are grouped by their saved subject names. Lectures without a name go into «محاضرات غير مصنفة» and can be moved from the instructor dashboard. Existing accounts need explicit subject assignments before they can see any lectures.
- Upload a browser-compatible MP4 or WebM file. MP4 encoded with H.264 video and AAC audio is a good default for students using phones. Files stream with byte-range requests so students can seek. Playback starts in the browser without uploading a separate copy to YouTube.

Run `npm test` for the access-control and playback smoke test.

## Host it for students

[Deploy with Docker Compose and Caddy](DEPLOY.md) for HTTPS, private persistent video storage, and backups.

Set `DATA_DIR` to a private persistent volume and include the database and videos in backups. Set `PUBLIC_ORIGIN` to the exact public HTTPS origin and terminate HTTPS at the hosting platform or reverse proxy. Configure any reverse proxy to allow uploads up to 600 MiB, allow up to 30 minutes for slower uploads, allow request lines up to 64 KiB for lecture metadata, and avoid caching authenticated media. Set `PORT` if your host needs a value other than 3000.

A student's first successful sign-in links their account to a random identifier stored in that browser's site cookie. The link survives sign-out, browser restarts, and network changes. Private windows, other browser profiles, and cleared site data can require a reset. The app checks the session, browser identifier, and subject access on every video request. After an upgrade from IP-based sessions, students sign in again to register their browser.

A correct password from a different browser triggers a student warning and adds to the blocked attempt count. The instructor dashboard shows the student name, ID, count, and latest attempt starting at the fourth attempt. Instructors can reset the registered browser under **الطلاب** and let the student sign in again. Resetting also ends the active session and clears its alert.

For deployments behind a reverse proxy, configure it to overwrite `X-Real-IP` with the verified client address and list its direct peer IP addresses in `TRUSTED_PROXY_IPS`. The app uses that address for sign-in rate limits. Videos live outside the public asset directory. A signed-in viewer can still record or copy what they can play.

[YouTube visibility settings](https://support.google.com/youtube/answer/157177) do not match the website's access rules. Unlisted links can be forwarded, and private videos require separate access through Google accounts. This build uses the private volume. The estimated library is about 10 GB, and 50 students watching it once could transfer about 500 GB. Check the host's bandwidth allowance. A future private object storage integration could use [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/) behind the same session checks.
