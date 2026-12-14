# sentaya.ai: website v3 (light)

Static site: plain HTML, CSS and JavaScript. No build step. The only outside dependency is Google Fonts (Montserrat).

v3 is a copy of v2 with a light theme and shorter copy. v2 (`SentayaWebSite-v2`) keeps the dark navy theme.

## Design

The design follows the Apple-derived design file (`~/Downloads/DESIGN (1).md`), with Sentaya's lime kept as the accent:

- **Colours**: white `#FFFFFF` and silver `#F5F5F7` bands alternate down the page. Text `#1D1D1F`, secondary text `#37373A`, lines `#D2D2D7`, links in brand green `#4D6B00`.
  Lime `#9FC90A` is used as a fill (buttons, dots). Where lime would be text, it darkens to `#4D6B00` so it stays readable on white.
- **Logo**: `assets/img/SentayaLogoDeckPos.png`, the presentation decks' logo with the white wordmark turned dark for the white nav.
  The original white version is `SentayaLogoDeckNeg.png`.
- **Type**: Montserrat (400–700), with the system sans as fallback. Headlines 600, body 400. Body text 17 px;
  the hero headline is up to 80 px and section headlines up to 56 px. Headlines are centred.
- **Shape**: no rounded corners. As in the presentations (PowerPoint `snip2DiagRect`), cards, panels, media and buttons have
  their top-left and bottom-right corners cut at 45° (`--cut-sm` 6 px, `--cut` 14 px, `--cut-lg` 24 px, done with `clip-path`).
  Labels use the decks' marker: three slanted bars in #A0C90B, #6C921B and #517700. Flat fills, no shadows.
- **Hero**: the video fills the first screen behind the headline, with a dark scrim so the white text stays readable.
  Partner logos sit in a white strip right below it.
- **Nav**: sticky, frosted white (`backdrop-filter: saturate(180%) blur(20px)`).
- **Spacing**: the 8 px scale (`--space-1` to `--space-17`).

Every value lives in `assets/css/tokens.css`. The other stylesheets refer to token names, not raw values.

## Structure

```
index.html                Homepage
assets/css/tokens.css     Design tokens (colour, type, spacing, shape, motion, layout)
assets/css/chrome.css     Shared nav, buttons, labels and footer (sy-* classes), used by every page
assets/css/site.css       Homepage sections
assets/js/site.js         Nav on scroll, mobile menu, active section, reveal on scroll, hero video pause and play
assets/js/bench.js        Benchmark pages: plays muted clip videos while they are on screen
assets/video/             Hero background video (hero.mp4, hero-960.mp4 for phones, hero-poster.jpg)
assets/img/               Logos (Sentaya, ASTRA, Starburst)
favicon.png  404.html  robots.txt  sitemap.xml  CNAME
benchmarks/
  bench-theme.css         Puts the three benchmark pages on the tokens
  venice/                 Drone demo: Sentaya vs H.265, three drone scenes (Venice footage)
  drone/                  Missile demo: Sentaya vs H.264, 1920×1200 clip
  image-lab/              Satellite demo: image lab, four 2048×2048 scenes
```

All three benchmark pages are linked from the homepage and nav and are in the sitemap.

The benchmark pages were originally single self-contained HTML files (17–78 MB, with all media base64-encoded inside).
Each page now loads its videos and images from `media/` or `assets/` next to it, so the pages themselves are 30–560 KB
and video streams instead of downloading up front. Page content and numbers are unchanged. Each page loads
`tokens.css`, `chrome.css` and `bench-theme.css` after its own styles and shares the site nav.

## Preview locally

Use a local web server rather than opening the file directly. The Image Lab reads pixel data from its images,
which browsers block on `file://` pages.

```
cd SentayaWebSite-v3
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Upload the whole folder as the site root (`CNAME` is set to `sentaya.ai` for GitHub Pages).
Total size is about 90 MB, almost all of it benchmark media; the largest single file is about 6.5 MB.

## Content rules

- Public numbers are only the ones a visitor can check on the site: 48–58% vs x265 (Venice), 49% vs x264 (drone flight),
  5.4–8.0× vs 12-bit raw (satellite lab), and 2 codecs delivered to IAI. The decks' 2–5× range is not used until a public benchmark shows it.
- Copy follows the copywriting skill's rules: no stacked slogan fragments, no "not X but Y", no numbered eyebrows on every section,
  headlines that state a fact.
- No personal phone numbers. Contact goes through the evaluation form (`#evaluate`), which posts to FormSubmit and is
  emailed to daniel@sentaya.ai. The first submission sends an activation email to that inbox: click its link once.
  Investors pick "Investor: request the deck" in the same form.
- Third-party figures carry their source on the card where they appear.
- Not on the public site: pricing, revenue scenarios, fundraising, unsigned purchase orders, named competitors.
- v3 copy: one idea per sentence, no side notes. The frame-loss diagram and the after-pilot path cards were cut from the homepage.
  Honest caveats stay, shortened: the DCVC-RT reference and estimated bitrate on the Venice page.
- Removed from v1 because no current source backs them: <30 ms latency, 125 FPS, 20× sensor-data codec, FDA-approved application.

## Open decisions

- **Benchmark footnotes**: the Venice page says the SNTV column uses DCVC-RT reference measurements with estimated bitrate.
- **Footage rights**: confirm the Venice footage and the drone flight clip may be published.
- **Hero video (v3)**: `Sentaya_Hero_BG_15s.mp4` from the user (15 s defense montage: soldier, FPV pilot, drone, convoy,
  command room, Earth at night). 1920×1080, 3.3 MB; 960×540 for phones, 0.8 MB. Confirm the rights to every shot in it.
- **Benchmark video labels**: the Venice and drone comparison videos had "SNTV" and "x265"/"x264" burned in. New labels
  ("Sentaya", "H.265", "H.264") were drawn over them; the originals are kept outside the site.
- **IAI name and logo**: confirm written permission to name IAI as a paid-pilot customer.
- **Missing proof to add when available**: a packet-loss video for the frame-damage claim, Jetson speed and latency,
  team photos, a customer quote, and procurement facts (on-premises training, data handling, export status).
