# Academic portfolio

A fast, static portfolio site with an admin UI. No database and no server:
content is stored as small files in `src/data`, edited through
[Pages CMS](https://pagescms.org), and the site rebuilds itself after every save.

## Pages

| Address        | Sub-sections                                               |
| -------------- | ---------------------------------------------------------- |
| `/`            | Introduction, then blocks you choose (publications, projects, posts) |
| `/about/`      | Biography, research interests, at a glance, extra sections, gallery |
| `/experience/` | Academic, non-academic, skills (timeline and list)         |
| `/education/`  | University, school and college, certifications, awards     |
| `/research/`   | Research areas, research projects, publications, other projects |
| `/blog/`       | Articles, notes (each post has its own address)            |
| `/contact/`    | Email, profiles, CV download                               |
| `/admin/`      | Hidden owner sign-in page (the address can be changed)     |
| any other      | Extra pages you create in the admin                        |

Visitors can switch between Light, Dark and Auto (follow the device) themes.

## Run it on your computer

Requires Node 22.23.4 or newer.

```bash
npm install
npm run set-password   # once, to protect the owner sign-in page
npm run dev            # http://localhost:4321
npm run build          # writes the finished site to dist/
```

## The hidden owner sign-in page

No menu or button leads to it. There are two ways in:

- click the **©** sign at the start of the footer, which looks like plain text
- type the address directly: `/admin/`

Set the password with `npm run set-password`. It asks twice, shows stars while
you type, and needs 10 characters or more.

### How it is protected

1. **Encrypted with your password.** The owner panel (the link to the editor)
   is encrypted with AES-256-GCM. The key is made from your password with
   PBKDF2-SHA256, 600,000 rounds and a random salt. Only the encrypted result
   is saved (`admin.passwordCode` in `src/data/site.json`); the password is
   never stored. Without the password the page contains nothing readable, so
   there is no check that could be skipped by editing the page.
2. **Guessing is slowed down.** After five wrong passwords the page makes the
   visitor wait 30 seconds, then 1, 2, 4 minutes, up to 15.
3. **It locks itself.** After 10 minutes without activity, and whenever the
   page is closed or reloaded.
4. **It stays out of sight.** Search engines are told not to index it, it
   sends no referrer, and nothing on the site names it.
5. **You can move it.** Change the address under **Site settings > Owner
   sign-in page**, for example to `/my-desk/`, and switch off the © door so
   the page can only be reached by typing its address.
6. **Editing needs GitHub as well.** The editor only lets the owner of the
   site's GitHub repository sign in and save. This is the lock that protects
   your content, and it works even if someone learns the page password.

### What you should do

- Use a long password that you use nowhere else: four random words or 14 or
  more characters.
- Turn on two-factor authentication for your GitHub account.
- Keep the GitHub repository private.

### What it cannot do

This is a site without a server, so the wait after wrong guesses runs in the
visitor's browser. Someone determined could copy the encrypted code and try
passwords on their own computer. A long password makes that hopeless; a short
one does not. That is why the password length matters more than anything else.

### Changing the password

- On your computer: run `npm run set-password` again.
- Online: unlock the sign-in page, open **Change the password**, create a
  code, and paste it into **Site settings > Owner sign-in page > Password code**.

## Everything is editable

| Admin section                   | What it changes                              | File                         |
| ------------------------------- | -------------------------------------------- | ---------------------------- |
| Site settings                   | Name, photo, CV, links, theme, menu, sign-in page | `src/data/site.json`    |
| Home page                       | Buttons, and the blocks under the introduction | `src/data/home.json`       |
| About page                      | Biography, interests, facts, sections, gallery | `src/data/about.json`      |
| Experience > Positions          | Academic and non-academic roles              | `src/data/experience/*.md`   |
| Experience > Skills timeline    | Skills, groups, years, levels                | `src/data/skills.json`       |
| Education > Degrees and courses | Degrees, school, certifications              | `src/data/education/*.md`    |
| Education > Honours and awards  | Awards                                       | `src/data/awards.json`       |
| Research > Projects             | Research and other projects                  | `src/data/projects/*.md`     |
| Research > Publications         | Publications                                 | `src/data/publications.json` |
| Blog and notes                  | Articles and notes                           | `src/data/blog/*.md`         |
| Headings and labels             | Every heading, button and small label        | `src/data/labels.json`       |
| Extra pages                     | Pages you add yourself                       | `src/data/pages/*.md`        |
| Media                           | Uploaded photos and PDFs                     | `public/uploads/`            |

Entries marked **Draft** stay hidden from the site.

## Images

Every image is optional. Keep photos under 1 MB so pages load fast.

| Where                        | Field                          |
| ---------------------------- | ------------------------------ |
| Home and About               | Site settings > Profile photo  |
| About                        | Image per extra section, photo gallery |
| Experience                   | Logo and photo per position    |
| Education                    | Logo and certificate or photo per entry |
| Honours and awards           | Certificate or photo           |
| Research projects            | Image per project              |
| Publications                 | Figure beside the citation     |
| Blog posts and extra pages   | Cover image, and images inside the text |

To add an image by hand, put the file in `public/uploads` and write its path
in the content file, for example `"photo": "/uploads/me.jpg"`.

## Extra pages

Under **Extra pages** in the admin you can add any page you like, for example
Teaching, Talks or Gallery. The address comes from the title, the page appears
in the menu just before Contact, and each "Heading 2" in the text becomes a
sub-section in the "On this page" list.

## Put it online (free)

1. **GitHub.** Create a new private repository and upload everything in this
   folder (not `node_modules` or `dist`).
2. **Hosting.** Create a free static site on Render, Vercel, Netlify or
   Cloudflare Pages and connect the repository.
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Node version: 22 or newer (already set in `.node-version`)
3. **Admin.** Go to <https://app.pagescms.org>, sign in with GitHub, install
   the Pages CMS GitHub App on this repository, and open it. The forms come
   from `.pages.yml`.
4. In the admin, open **Site settings** and set **Site address** to the
   address your host gave you.

Every save in the admin commits to GitHub, and the host redeploys the site in
about a minute.

GitHub Pages also works. If the site lives in a sub-folder
(`https://username.github.io/portfolio/`), set the environment variable
`BASE_PATH=/portfolio` for the build.

## Where things are

- `src/pages/` one file per page address
- `src/components/` header, theme switch, skills timeline, entries, sign-in page
- `src/styles/global.css` colours, type and layout
- `src/lib/content.js` reads and sorts everything in `src/data`
- `scripts/set-password.mjs` the password command
- `.pages.yml` the admin forms
