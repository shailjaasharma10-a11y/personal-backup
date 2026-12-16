# Portfolio · Product Designer

**Live site:** https://shailja-sharma-portfolio.vercel.app

## Site map

| Path | Page |
|---|---|
| `/` | Home: hero, clarity switch, the three case studies, how I work, about teaser, contact |
| `/about/` | About: bio, experience, tool stack, selected work, contact |
| `/case-studies/pre-enrolment/` | Pre-Enrolment Portal (built from `source/v125` in the local project) |
| `/case-studies/utilisation/` | My Plans & Benefits Summary |
| [Framer](https://favorable-fairy-391137.framer.app/) | AI-driven Diabetes Care (external for now) |
| `/404.html` | Not found |

## Structure

Static site, no build step: open `index.html` in a browser.

- `assets/site.css`: shared tokens, base styles, nav, about, experience, process, contact
- `assets/site.js`: shared behaviour, plus **your details** (email, LinkedIn, résumé) at the top
- `assets/favicon.svg`: the four-pixel mark
- `index.html`: home-only styles and scripts (pinscreen, clarity board, stacked cards)
- `about/index.html`: the About page
- `case-studies/*/`: self-contained case study pages
- `img/`: homepage card images
