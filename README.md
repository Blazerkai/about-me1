# Amudhan Nagarajan: portfolio

A cinematic, scroll-driven portfolio. Live at **https://blazerkai.github.io/about-me1/**.

Built with React + TypeScript (Vite), GSAP + ScrollTrigger + SplitText, Lenis smooth scroll, and a hand-written Three.js scene that is lazy-loaded after first paint. The scene is drawn as ink over the page's colour chapters: a transparent canvas, no post chain.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/about-me1/
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173/about-me1/
npm run lint
```

Node 24 (see `.nvmrc`).

## Editing content

All content lives in `src/data/`. Components never hardcode profile facts, so you should not need to touch UI code to update the site.

| File | What it controls |
| --- | --- |
| `profile.ts` | Name, intro line, roles, the seven "More than code" facets, education, experience, certifications, activities |
| `projects.ts` | The Work showcase, in order. Screenshots live in `src/assets/projects/` |
| `achievements.ts` | The Milestones collectibles |
| `timeline.ts` | The year-by-year Experience chapters |
| `skills.ts` | The skills board. Each skill links to the projects where it was used; the project filter lights them up |
| `socials.ts` | Contact links. `primary: true` puts a link in the big list |
| `music.ts` | The Spotify track or playlist in the music player |

Rule for every entry: it has to be true and checkable (LinkedIn, the previous site, or the live project). If it isn't, leave it out.

### Still to fill in

LinkedIn blocks automated access, so nothing was copied from it. These are marked `TODO` in the data files:

- **School name and year** for the CBSE Grade 10 result (`profile.ts`)
- **Your exact title at Hustlance**, e.g. Founder (`profile.ts`, `projects.ts`)
- **Other experience, certifications, organizations** from LinkedIn (`profile.ts`). Empty lists are hidden automatically.
- **Competitions and awards**, e.g. FUTUREX'26 if it's on your LinkedIn (`achievements.ts`). A ready-to-copy template is in the file.
- **A public email**, if you want one on the site (`socials.ts`)
- **Confirm the Spotify profile link** carried over from the old site (`socials.ts`)

### Adding a project

1. Take two screenshots at 16:10 (1600px and 900px wide) and save them as WebP in `src/assets/projects/`.
2. Import them at the top of `projects.ts` and add an entry. The Work section, project index and skills map pick it up automatically.

### Changing the music

Open `src/data/music.ts`, paste a Spotify share link into `url` and the matching `spotify:<type>:<id>` into `uri`. Tracks, albums and playlists all work. It uses Spotify's official embed, so visitors don't need to log in; people not logged in to Spotify hear 30-second previews (Spotify's rule for embeds).

## Deploying to GitHub Pages

The site now has a build step, so Pages has to deploy the built `dist/` folder rather than the repo root. This is a one-time setting:

1. On GitHub, open **Blazerkai/about-me1 → Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` lints, builds and publishes.

Until that setting is changed, pushing this code would publish the raw source and the site would break, so change the setting before (or right after) the first push.

The base path `/about-me1/` is set in `vite.config.ts`. If the repo is ever renamed, update it there.

## How it's put together

```
src/
  data/        content (see above)
  sections/    Hero, About, Work, Experience, Milestones, Skills, Contact
  components/  Intro (opening film), Nav, Curtain (scene cuts), Frame (grid, scroll
               ruler), Annotation (section slates), Cursor, MusicPlayer
  scene/       the WebGL world: engine, shapes, shaders (the About facet formation)
  lib/         scroll (Lenis + GSAP), shared scene state, device detection, hooks,
               motion (every timing and ease), kinetic (declarative type reveals),
               typeField (cursor-reactive hero type)
  styles/      tokens, base styles
public/
  archive/     the previous portfolio, kept working at /about-me1/archive/
```

- **The opening is a single shot, and never a toll.** The title font is preloaded from the HTML head, the page below the hero mounts and measures itself once while a tiny loading card is up (at most 1.2s), and only then does the film start, so it plays on a quiet main thread. Fast machines load the 3D world straight away and open over it; phones, mid-range machines and slow connections load it right after the opening instead, because evaluating three.js is ~0.7s of uninterruptible work that would otherwise freeze the film mid-shot. If the fonts are not in time, the short version plays rather than risk the title jumping. Then the camera pushes in from deep space while the formation gathers, the first name flies in character by character out of depth, and the whole name travels into the exact pixels of the hero title (a FLIP to the measured rect), where the real title takes over on the same frame. Repeat visits in a session and low-power devices get a short curtain instead; any key, wheel, tap or click fast-forwards the film, and a failsafe reveals the page after 6s whatever happens.
- **The ending answers the opening.** After the contact links, the opening's loading card returns as an "End of reel" counter that fills with the last stretch of scroll, the 3D core collapses to a spark while the particle ring opens out past the frame (the reverse of the opening push), and the hero title rises one last time.
- **Architecture on screen.** On desktop a faint six-column grid sits on the content container, a ruler on the right edge marks where each scene starts, and a readout shows the 3D camera's depth as you scroll. Each section head carries a slate (scene number and facts computed from `src/data`, never typed by hand) that decodes in when it arrives.
- **Skills is a short pinned scene on desktop.** Scroll draws the graph (skills branching out of their clusters, then evidence lines into the projects), then walks a spotlight through each cluster while the panel narrates. Pointing at or focusing the map hands control back instantly.
- **The landing page is a portrait, not a render.** A cut-out black and white portrait stands in front of the giant name, framed by an angular Lichen Green plate with a Summit Stone plate offset behind it; a glass "Now building" card and a glass strip of four stats (all computed from `src/data`) sit below. Photos live in `src/assets/photos/`: cut out on-device with Apple Vision, graded to monochrome, saved as transparent WebP. To swap one, export a PNG cut-out and convert it the same way.
- **Skills is a board.** Each cluster is a glass card in a bento grid; choosing a project (Hustlance, Study Assistant, PhishLens) lights up exactly the skills it used, with the count announced for screen readers.
- **One motion language.** `src/lib/motion.ts` holds every major duration and ease (expo for arrivals, expo in-out for handoffs, nothing elastic), so the whole site can be re-timed in one file.
- **Kinetic type is declared in markup.** Add `data-kinetic="chars|lines|words|approach|recede"` to an element in a section that calls `useKinetic(ref)` and it animates on scroll; `data-speed` adds parallax. See `src/lib/kinetic.ts`.
- **Scenes cut instead of whipping past.** Nav jumps longer than ~1.6 screens go through a curtain that names the destination scene, so the camera never flies through every pinned sequence on the way. The nav shows the current scene and a page-progress hairline.
- **Shapes morph between states.** The first project frame opens out of a circle into a hard rectangle, later ones stretch open from a hairline, and the mobile menu grows out of its button as a circle.
- **One WebGL canvas, used sparingly.** It draws a single particle formation that morphs through the seven "More than code" facets (circuit, neural net, stack, padlock, growth, football, blocks) and appears only while those facets are on screen. Everywhere else the page is photography and type.
- **The brand is a four-colour system told in chapters.** Alpine Ice `#EBECEE` leads (hero, About), Volcanic Slag `#3D3D3D` carries Work and Skills, Summit Stone `#8A8C8F` carries Experience and Milestones, and Lichen Green `#C4E326` closes the page and finishes every accent. Each section declares `data-tone`; tokens in `src/styles/tokens.css` re-colour components per chapter (all text pairs pass WCAG AA). Stone is too mid-tone for body text, so stone chapters set text on frosted ice glass. To re-assign a section's colour, edit `SECTION_TONE` in `src/lib/world.ts`.
- **The world is ink, not light.** The WebGL canvas is transparent and sits between the chapter grounds and the content. Particles and lines re-ink themselves for each chapter (graphite on ice and stone, ice on slag), so the same world reads on every colour.
- **Icons are inline SVG** (`src/components/icons.ts`, paths from Phosphor, MIT) rather than the full icon library, which made the dev server ship a 6.5 MB bundle on every load.
- **If the scripts fail to load**, the static boot card says so after 8s and offers a reload and the previous portfolio, instead of leaving a blank page.
- **The scene idles.** Once nothing is moving, the ambient drift renders at half rate; with reduced motion the last frame stays on screen and the GPU does no work at all until something changes.
- **The chain is adaptive:** particle counts and resolution scale with the device; the resolution steps down if frames run slow; software renderers are detected and run at the low budget rather than crawling; and machines without GPU acceleration simply get the colour chapters without the 3D world.
- **Reduced motion:** with `prefers-reduced-motion`, pinning, scroll-scrubbed animation are all switched off, and the page becomes a calm, fully readable document.
- **Phones** get their own layouts: no pinned sequences, a vertical timeline, swipeable milestones, tappable skill chips and fewer particles.
- Old links like `/#projects` and `/#connect` still work.
- `?forcegl` in the URL forces WebGL on software renderers (useful for headless screenshots).
- `?quality=high|mid|low` in the URL pins the quality tier, so you can check a specific budget on any machine. `low` uses the smallest particle budget.
