# Setup guide

For Ahsan Ullah and Ikram Raza. Follow it from top to bottom. Each part says which file to open.

## 1. Run the site on your computer

You need Node.js 22.15 or newer.

1. `npm install` (first time only)
2. `npm run dev`, then open http://localhost:3000
3. For the fast version, the way visitors get it: `npm run build`, then `npm run start`

To see it on your phone, use the same Wi-Fi and open `http://<your computer's address>:3000` after `npm run build` and `npm run start`.

`npm run check:launch` lists everything that is still missing.

## 2. Business details

Open `src/content/site.ts`.

| Field | Example | What changes on the site |
| --- | --- | --- |
| `phones` | `["+92 300 1234567"]` | WhatsApp and call links everywhere. The first number is behind the green button |
| `bookingUrl` | a Google Calendar or Cal.com link | "Ask for a call" becomes "Pick a time" |
| `legal` | name, owners, country, days, law | The facts on the legal pages. Change `updated` when you change one |
| `social` | full addresses | Icons in the footer become links |

## 3. Messages from the form

Every message is written to `.data/leads.jsonl` on the server first. Then it goes to email and the Google Sheet. If one of them fails, the message is still kept. **Vercel has no such folder**, so there the Google Sheet is the copy that keeps everything.

**Keep the server copy safe.** On hosting, set `LEADS_DIR` to a full path outside the app, for example `/home/<user>/lynorm-leads`. A folder inside the app can be deleted by the next deployment. Never use a folder inside `public_html` or any other web folder, because anyone could then download it.

**Look at it once a week**, and send yourself a test message each month. If the email password stops working, new messages are only in this file. In a flood, email notices stop at 5 a day from one address, 40 an hour and 100 a day in total. Once a day you get an email saying that notices are paused. The file and the Sheet still keep every message. Without either of them the form asks visitors to use WhatsApp until the notices start again.

**Deleting messages.** When someone asks, or when a message is older than the time on the privacy page, delete it everywhere: every inbox in `LEADS_TO` and `NOTIFY`, WhatsApp on both phones, the Sheet and every `leads*.jsonl` file (a file over 50 MB is put aside with its date in the name). The privacy page promises 6 months, so do this on the first day of each month.

### Email with Gmail

1. In the Google account, turn on 2-Step Verification.
2. Search the account settings for "App passwords" and create one named "LYNORM website".
3. Copy `.env.example` to `.env.local` and fill in:
   - `SMTP_USER` = the Gmail address
   - `SMTP_PASS` = the 16 letter app password
   - `LEADS_TO` = where messages should arrive. Several addresses can be separated by commas
4. Run `npm run check:mail`. It sends one test message through the same code as the contact form and says for email and the Sheet if it arrived. It also adds a line named "LYNORM test" to the leads file and the Sheet, which you can delete.
5. Restart the site.

Never paste the app password into a chat, a document or the code.

### Google Sheet copy

1. Create an empty Google Sheet. Keep it private, because it holds names, emails and phone numbers.
2. Open Extensions, then Apps Script. Replace everything with the content of [`form-sheet.gs`](form-sheet.gs) and save.
3. In Project Settings, under Script Properties, add `SECRET` with a long random value of your own. For an email after each message, also add `NOTIFY` with your address. Remove `NOTIFY` when email from the website itself works, or you get two.
4. Choose the function `setup` above the editor and press Run. Google asks for two permissions: this spreadsheet, and sending email as you. If it asks for more, stop and compare the script with the file. It also warns that the app is not verified, which is normal for a script you made yourself: Advanced, then Go to the project.
5. Deploy, New deployment, Web app. Execute as: Me. Who has access: Anyone. Without the secret nobody can write to the Sheet, and the script never shows what is in it.
6. Set `SHEET_WEBHOOK_URL` to the web app address (it ends in `/exec`) and `SHEET_WEBHOOK_SECRET` to the same random value: in `.env.local` on your computer, or in Vercel under Settings, Environment Variables, followed by a new deployment.

After a change in the script, use Deploy, Manage deployments, Edit, New version. The address stays the same.

The limits for notices in a flood count for `NOTIFY` too. The "paused" email comes from the Sheet only when Google's own daily limit is used up, so look into the Sheet itself once a week. If Google answers slowly, a visitor can send the same message twice. Deleted rows stay in the version history of the Sheet: to remove them for good, copy the remaining rows to a new Sheet now and then and delete the old one.

## 4. Replace the sample projects

Open `src/content/projects.ts`. Each project is one block.

1. Put pictures in `public/work/`. WebP or JPG, about 1,600 pixels wide. Write their real width and height in `w` and `h`.
2. Change the words, tools, people and `live` link.
3. Change `sample: true` to `sample: false`. The "Sample project" tag and the search engine block disappear. For a design that nobody ordered, fill in `concept` with one sentence that says so. The page shows it and stays out of search results. `state` says how far the work is, such as "In trial".
4. For a video, put an MP4 (H.264, under about 8 MB) in `public/video/` with a first-frame picture, and fill in `video`.

Real projects stand first in the list. The home page picks five by their `slug` in `src/app/page.tsx`.

Show a client's work, logo or review only with their permission.

**Headline of the home page:** `hero.lines` in `src/content/site.ts`, one item per line.

**Websites in the web section:** `liveSites` in the same file holds the name, one line and the address of each site. `key` is the slug of the project. A site without phone pictures shows only its desktop ones.

**Company logos under the reviews:** `clients` in `src/content/about.ts`, files in `public/clients/`, made for a light ground. Set the height of a new logo in `src/styles/reviews.css`.

**How we write:** short sentences and everyday words, so people with little English understand. Say what the visitor gets. Use "app", "computer" and "in writing" instead of "tool", "desktop" and "scope". Keep client reviews word for word.

The pictures of those sites are in `public/live/`. `scripts/art/live-sites.mjs` takes them again after a client site changes. Look at the new pictures before you publish them.

The Video Editing page uses our own coffee clip and the home page an example AI workflow as demonstrations. They are in `src/components/demos/`. To use a real edited clip, replace `public/video/cup.mp4`, its first frame `public/video/cup.webp` and its sound `public/video/cup.wav` with files of the same names. Browsers keep any sound off until the visitor's first click, tap or key press.

**Pictures in "Our services":** they are in `public/service-art/`, two for each service. The home page and the Services page both use them.

**Demos on the service pages:** the examples are in `src/components/demos/` (`MarketDemo`, `WeekDemo`, `SheetDemo`, `LookDemo`). They use sample businesses and say so. The text of each service page is in `src/content/services.ts`.

**"Start with the problem" on the Services page:** the seven lines are at the end of `src/content/services.ts`.

| File | Size | Seen on |
| --- | --- | --- |
| `<service>.webp` | 1280 by 1600 pixels | Computers and tablets |
| `<service>-wide.webp` | 1500 by 1050 pixels | Phones |

Replace both files, then change the file names (and the two paths in `src/components/home/ServiceList.tsx`) or clear `.next/cache/images`. Otherwise the old picture can stay for a few hours. Keep the important part near the middle.

Five come from Unsplash, free for commercial use under the [Unsplash License](https://unsplash.com/license). No credit is required.

| Service | Maker | Page |
| --- | --- | --- |
| Video Editing | @jakobowens1 | unsplash.com/photos/8-iudQ2otb8 |
| Digital Marketing | @growtika | unsplash.com/photos/70L6WwrvSC0 |
| Social Media Management | @manas_rb | unsplash.com/photos/D5FEtPXHpPs |
| Software Development | @growtika | unsplash.com/photos/FQ3lFA4Zi58 |
| Graphic Design | @balazsketyi | unsplash.com/photos/FeuEg-8XlA8 |

`scripts/art/service-photos.mjs` cuts these five. Web Development and AI Automation were drawn for this site by `scripts/art/service-art.mjs`.

### Videos, showreel and designs

- **Our videos:** the list is `src/content/films.ts`. Easiest way: upload the video to YouTube (Unlisted is fine) and put the id, the part after `v=`, in `youtube`. The picture then gets a Watch button. A new video also needs a picture in `public/films/<slug>.webp` and its width and height in `src/content/films.json`. Until there is an id only the picture shows. `home: 1` and `home: 2` come first on the home page. With the first YouTube video, add YouTube to the Privacy page. The other way is files: put the originals in `scripts/art/raw/videos` (never pushed) and run `node scripts/art/films.mjs`.
- **Showreel behind the home page words:** `showreel.mp4`, `showreel-phone.mp4` and `showreel.webp` in `public/video` are a stand-in cut from free Mixkit clips and our own footage. Give the new files new names and change them in `showreel` in `src/content/site.ts`, because browsers keep the old ones. No sound, about 18 seconds, under 2 MB.
- **Designs and ads:** the list is `src/content/designs.ts`, the pictures are in `public/design`. `service` says which service page shows it. All of them are on Work, and `home: true` puts one on the home page. Without `client` the page says "our own sample". Never add work that somebody else made.

## 5. Reviews and photos

Open `src/content/about.ts`.

- `reviews`: one review for each client, in the client's exact words, spelling included. Give the name, the country, the stars (`rating`) and the `flag`, a file in `public/flags/`. `photo` is a square WebP in `public/reviews/`, about 144 pixels. Leave it out and the card shows the first letter of the name. Every review gets the same card.
- `clients`: the logos that run past under the reviews. They must be dark or colored, for a light ground. The files are in `public/clients/`. Never write a review for a client. When one sends their own words, add them to `reviews`.
- `founders`: `cut` is the person without a background for the cards on About. `scripts/art/cutouts.mjs` makes it from the original, and a new photo needs a new outline there. For the other two card designs put photos in `public/team/` and write the path in `photo`, for example `"/team/ahsan-ullah-office.webp"`. WebP or JPG, portrait shape, about 900 by 1,125 pixels. The large originals are in `scripts/art/raw/team/`, because everything in `public/` can be opened by anyone.
- `record` and `level`: check the numbers and the seller level against the Fiverr profile. Its address is in `profile`.

## 6. The assistant

Norm answers from `src/content/answers.ts`. Service answers come from `src/content/services.ts`, so they always match the pages.

To add an answer, copy a block in the list and change:

- `q`: the question as a visitor would say it
- `k`: other words people use, including Roman Urdu
- `a`: the answer
- `next`: ids of two or three good follow-up questions
- `reach: true`: shows your numbers and email with the WhatsApp, Form and Email buttons. They also appear when Norm does not know an answer

The questions shown when he opens are in `firstQuestions`, at the end of the file.

Then run `npm test`. It checks that every question finds its own answer.

A live AI can be added later. The place for it is a server route that calls the model, with today's answers as its approved content and as the fallback. Update the privacy page before switching it on.

## 7. Analytics

Set `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` and `NEXT_PUBLIC_GOOGLE_VERIFICATION`. The cookie question appears by itself once an ID is set, and nothing loads until the visitor accepts. These values are read while building, so build again after changing them. In Meta's Events Manager keep "Automatic Advanced Matching" off, because the privacy page promises that Meta never receives what people type in the form. In Google Analytics keep the collection of user-provided data off and turn on the redaction of email addresses in page addresses. Never put a person's name, email or phone in a campaign link: both tools see the full page address.

## 8. Going live

### On Vercel

Vercel builds the site again after every push to `main`. In the project, open Settings, then Environment Variables:

1. Add the two `SHEET_WEBHOOK` values first (section 3). The server on Vercel has no folder that lasts, so the Sheet is the only place that keeps every message. Leave `LEADS_DIR` empty.
2. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `LEADS_TO` to get an email for each message. Email alone also works, but it stops at 5 messages a day from one address, 40 an hour and 100 a day in total, and after that the form refuses messages. **With neither, the contact form cannot keep a message.** It then tells the visitor to use WhatsApp.
3. When the domain is connected, set `NEXT_PUBLIC_SITE_URL` to the exact address, for example `https://lynorm.com`.
4. Leave `TRUST_PROXY` empty, and keep "Automatically expose System Environment Variables" on, so visitors are counted one by one. If Cloudflare is ever put in front of Vercel, this needs another look.
5. The message limits live in the memory of one server, and Vercel can run several at once. Add a rate limit rule for `POST /api/contact` in the project's Firewall, for example 10 requests in 10 minutes from one address.
6. Deploy again, because the site reads these values while it is built. Then do steps 6 and 7 of the list below. In step 6 the sixth message can get through now and then, because of the limits per server. With email alone, that device is then refused for a day.

### On Hostinger

1. Use a plan that runs Node.js apps, with Node 22.15 or newer.
2. Build command `npm run build`, start command `npm run start`.
3. Add the values from `.env.example` in the hosting panel. Also set `TRUST_PROXY=1` (use `2` only if Cloudflare or another CDN stands in front and the server accepts web traffic from that CDN alone, otherwise a visitor can fake their address) and `LEADS_DIR`.
4. On a VPS, start with `npx next start -H 127.0.0.1` behind the web server, so nobody can reach the app directly. Run one copy of the app. The message limits are kept in its memory.
5. Connect the domain and check that `https` works.
6. Send a test message from the live site. If it is refused, check that `NEXT_PUBLIC_SITE_URL` is the exact live address. Then send six in a row from one device: the sixth should be refused, and a phone on mobile data should still be able to send. After this test, that device gets no more email notices for a day, which is normal. Then add the site to Google Search Console and submit `/sitemap.xml`.
7. Ask someone qualified to read the privacy and terms pages.

## 9. Where things are

| What | Where |
| --- | --- |
| Words, services, questions | `src/content/` |
| Colors, type, spacing | `src/styles/tokens.css` |
| 3D world | `src/three/world.ts` |
| Norm | `src/three/norm.ts`, `src/components/assistant/` |
| Block signs at the top of pages | `src/three/signs.ts` |
| Lines on About about remote work, values, record | `src/content/about.ts` |
| Form checks and limits | `src/lib/lead.ts`, `src/lib/limit.ts`, `src/app/api/contact/route.ts` |
| Design decisions | `DESIGN.md` |
