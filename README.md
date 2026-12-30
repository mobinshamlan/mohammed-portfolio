# Mohammed Bin Shamlan — portfolio

Software engineer building AI products. This is the source of my portfolio site:

**https://mobinshamlan.vercel.app/**

The home page opens on one fast-changing picture between the two halves of my name. Then come six projects (tap one for its story), my skills as a stack of books, a London door, my certificates, what I listen to, and how to reach me. The CV is always at [`/cv.pdf`](https://mobinshamlan.vercel.app/cv.pdf).

## Projects on the site

| Project | What it is | My role |
|---|---|---|
| [Naqah](https://naqah.vercel.app) | Daily phone reports for camel ranchers | Team lead and main developer, team of five |
| [Gthrz](https://github.com/mobinshamlan/Gthrz) | Plan a gathering; decide who joins and when they get the address | Solo |
| [Amanah](https://amanahz.vercel.app) | A private lost-and-found desk for organisations | Led a team of three, then rebuilt it solo |
| [Kashta](https://kashtah.vercel.app) | Picks the best night and place to camp in Saudi Arabia, from the weather | Solo |
| [Tammeni](https://tammeni-demo.vercel.app/welcome) | School updates for parents by text or phone call | Team lead, team of four |
| [Nasser](https://nassercomp.com) | A composer's songs on one page, with a dashboard he edits himself | Solo, built for a friend |

## Open it as an app

The site installs on a phone like an app: full screen, with its own icon, and pages you've opened still work offline.

- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app.

The manifest is `src/app/manifest.ts`, the offline cache is `public/sw.js`, the icons in `public/app/` are rendered with `node scripts/make-icons.mjs`, and the link-preview cards with `npm run build && node scripts/make-app-images.mjs`.

## Built with

- Next.js 16 (static export) and React 19, in TypeScript
- Plain CSS, one file per area in `src/app/(home)/styles/`
- Anybody and Instrument Sans from Google Fonts (the experiment page uses its own)
- No backend

## Run it locally

```bash
npm install
npm run dev     # http://localhost:3000/
npm run lint
npm run build   # writes the static site to out/
```

Every push to `main` publishes the site on Vercel. Every pull request gets its own test copy there, kept out of search engines (`vercel.json`).

The first address, on GitHub Pages, only sends visitors to the same page here. Those small pages come from `scripts/make-old-address.mjs`, published by hand with the "Old address" workflow.

`/experiment/` shows pictures of both versions. After a change to the home page, take fresh ones: `npm run build && npm run capture:experiment`.

## Pages

- `/` — the portfolio. `/#naqah`, `/#kashta` and so on open that project.
- `/projects/gthrz/` — how Gthrz works. It links to a [public test version](https://gthrz-git-phone-release-fixes-mo-4c90.vercel.app) with made-up data; the other products link to their live apps.
- `/experiment/` — how this site was built: one brief, two prompts.
- `/version-a/` — the result of the short first prompt, kept as it was.
- `/version-b/…` — old links that forward to the current pages.

## Where things are

- Project stories, colours and links: `src/lib/projects.ts`
- Home page sections: `src/components/home/`
- The opening's pictures and words: `src/lib/opening.ts`, its rhythm in `src/components/home/use-reel.ts`
- The giant letters: `src/lib/stretch.ts`
- Pictures: small copies in `public/pictures/`, made by `node scripts/make-pictures.mjs <folder of originals>`
- The CV: `public/cv.pdf`. Replace the file and keep the name. Take the phone number out first.
- The Gthrz page: `src/app/(home)/projects/gthrz/`, with its iPhone in `src/components/home/app-tour.tsx` and the way on in `next-project.tsx`
- Project try-its, kept but not on any page now: `src/components/portfolio/proof/`, with their backdrops in `scenes/`
- Product logos and Gthrz app screens: `public/images/projects/`. The screens come from the app's test version: `node scripts/make-gthrz-screens.mjs <its address>`
- Version A content: `data/portfolio.ts`

<details>
<summary>The Version A prompt</summary>

```text
Build me a modern personal portfolio website that includes information about me.

My information:

Name: Mohammed Bin Shamlan
Title: Software Developer exploring AI Engineering
Location: Saudi Arabia

Education:
- BSc Computer Science (Hons)
- Queen Mary University of London
- Graduated in 2026

Current education:
- AI Bootcamp at Tuwaiq Academy

Technical skills:
- JavaScript
- TypeScript
- React Native
- Next.js
- Supabase
- PostgreSQL
- Git and GitHub

Projects:

1. Gthrz
A privacy-first mobile event planning application built using React Native, Expo, TypeScript, and Supabase.

2. AMANAH
An AI-assisted lost-and-found web application project using Next.js and TypeScript.

Interests:
- Software development
- Artificial intelligence
- Music
- Gaming
- Photography

Include information about me, my education, skills, projects, and a contact section.

Use Next.js, TypeScript, and Tailwind CSS.

The project directory is currently empty, so set up the application and implement the website.

Make sure the website runs successfully.

Save this initial portfolio at /version-a.

Keep the portfolio content in a separate data file so it can be reused for another version later.

Do not create Version B yet.
```

</details>
