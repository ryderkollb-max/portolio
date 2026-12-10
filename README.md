# Cinematography portfolio

Static site: no build step, no dependencies. All text and projects live in `content/`.

## Edit your content
- `content/site.json`: name, email, bio, links, reel.
- `content/projects.json`: one block per project. Copy a block to add one; order in the file is the order on the site. Delete a block to remove it.
- `images/`: put stills here and point to them by path. Use JPG, about 2400px wide, under 500 KB each (export at quality 80).

## Where your video links go
| What | Field | What to paste |
|---|---|---|
| Opening reel (silent loop behind your name) | `reel.loop` in site.json | Direct link to a short MP4 (15 to 30 s, 1080p, under 15 MB, no audio needed). Best: upload to Cloudflare R2 (free tier) with public access and paste the file URL. YouTube links also work. Vimeo links only loop silently on a paid Vimeo plan. |
| Full reel (opens with sound when visitors click "Watch reel with sound") | `reel.full` | Any Vimeo or YouTube link. Leave empty to hide the button. |
| Poster image shown while the loop loads, and on slow connections | `reel.poster` | Path to a still, e.g. `images/reel-poster.jpg` |
| Each project film | `video` in projects.json | Vimeo or YouTube link, e.g. `https://vimeo.com/123456789` or an unlisted `https://vimeo.com/123456789/abcdef1234` |

Leave any `video` empty and that project simply shows stills only.
Vimeo tip: in the video's Privacy settings, set embedding to allow your site domain, or "Anywhere" for unlisted videos.

## Preview locally
```
python3 -m http.server 8000
```
Open http://localhost:8000. (Opening index.html directly won't work because the site loads JSON files.)

## Put it on GitHub
1. Create a free account at github.com, then New repository, name it `portfolio`, Public, Create.
2. Easiest: on the empty repo page choose "uploading an existing file", drag in everything from this folder (index.html, style.css, app.js, README.md, the `content` and `images` folders), and Commit.
3. Or from a terminal inside this folder:
```
git init && git add . && git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/YOURNAME/portfolio.git
git push -u origin main
```

## Launch on Cloudflare Pages
1. Sign up free at dash.cloudflare.com.
2. Workers & Pages, then Create, then the Pages tab, then Connect to Git. Authorize GitHub and select your repo.
3. Build settings: Framework preset `None`, Build command empty, Build output directory `/` (or leave blank). Save and Deploy.
4. In about a minute you get `yourproject.pages.dev`. Every time you commit a change on GitHub, the site redeploys automatically.
5. Custom domain: in the project, Custom domains, Set up a domain.
