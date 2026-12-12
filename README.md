# అడుగు · ADUGU

A white-and-red, Telugu-first story collection about courage, thoughtful decisions, friendship and cooperation. Ramesh and Suresh are the only named fictional characters. Stories do not assign caste, religion or regional identities to people.

## Run locally

Requires Node.js 22 or newer. No packages, database, API keys or installation required.

```sh
npm run build
npm run check
npm start
```

Open http://127.0.0.1:4173/Stories/ . Generated HTML can also be opened directly, though browser storage features work best over HTTP.

## Add a story

1. Add a story object to `content/stories.json`, with a unique `id`, permanent `slug`, Telugu text, sections with unique anchor IDs, reflection and historical source.
2. Run `npm run build` and `npm run check`.
3. Review the generated homepage and chapter. Commit the JSON and generated HTML together.

All published stories appear automatically in the ordered homepage collection. Previous/next links use story names, and the reader shows the current story number separately from its section number. The section list collapses on phones; a sequel can include an expandable recap. The homepage can offer a continue-reading link based only on the current browser's saved reading state. Sitemap and metadata are generated. The first story remains the introduction. Do not change an existing story slug after publishing; it is a permanent link.

## Publishing

The repository includes a GitHub Pages Actions workflow. In GitHub, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. Push to `main` or run the workflow manually. The expected URL is https://taskmasterpro999.github.io/Stories/ . A successful Pages deployment must be confirmed before sharing that URL as live.

Later, add the custom domain in GitHub Pages settings, configure its DNS and enable HTTPS. Update the canonical base URL in `scripts/build.mjs` and rebuild the HTML/sitemap. Relative asset URLs already support both the repository URL and a custom domain.

## Editorial approach

The project's editorial direction is saved in [AGENDA.md](AGENDA.md): alliances, ambition, helping people who need support, thoughtful competition and moving beyond comfortable routines. Each story should have a goal, meaningful opposition, a consequential decision and a twist, while showing the cost of success and mistakes. The original four storytelling principles remain the structure for writing and reviewing stories.

- The opening story is original historical-inspired fiction, loosely inspired by Shivaji's documented escape from detention at Agra in 1666. Its carpenters, events, dialogue and escape route are invented.
- A fiction notice appears before the story. An expandable historical note names the inspiration and links to Maharashtra State Gazetteers separately.
- No claim is made that invented dialogue or escape details are historical fact. Source accounts differ on the historical escape method.
- Story 02, **రెండు దారులు… ఒక కిరీటం**, is an entirely fictional continuation spanning six years. Its ruler selection, granary incident and two-seat reveal are invented, with no claim of a historical source. Set `kind` to `fictional-sequel`, `source` to `null`, and include a clear editorial explanation for such stories.
- New stories should show decisions and consequences, cooperation and practical courage. Avoid equating courage with reckless risk, glorifying domination, or portraying a community as an enemy.

## Design and privacy

Montserrat for Latin display labels, Lexend Deca for Latin interface details, Noto Sans Telugu for Telugu (Montserrat and Lexend Deca do not provide Telugu glyphs). Google Fonts loads these fonts; system fallbacks remain readable if unavailable. The illustration is an original local SVG.

Reader features include text size controls, focus mode, a section contents list, progress indicator, sharing, saved stories, completion marking and a continue-reading link. Storage is local to the current browser and can be cleared by its settings. Nothing is synced or sent to a server. Visitor analytics has not been configured; there are no fabricated visitor counts.

## Small chapter illustrations

Each of the first two stories includes six compact pencil-style fictional illustrations. Story 01 uses `assets/stage-sketches.jpg` (about 263 KiB); Story 02 uses `assets/story-02-sketches.jpg` (about 234 KiB). Each story's six scenes share a single downloaded image. Drawings are 288px wide on desktop and 240px on phones, with responsive sizing and descriptive Telugu alt text. The homepage uses small previews in its ordered story list.

`artwork` on a story defines the image filename, pixel width/height and grid columns/rows. Each section's optional `illustration` defines its zero-based cell, Telugu alt text and caption. Cells run left to right, then top to bottom. New stories without artwork remain text-only. Keep the notice that the drawings are fictional.
