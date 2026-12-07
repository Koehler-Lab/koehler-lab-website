# Koehler Lab website

Source for www.koehler-lab.org. It is a static site built with
[Eleventy](https://www.11ty.dev/) and published by GitHub Pages: every change
merged into `main` goes live automatically in about a minute.

## Where things are

| To change…                         | Edit this file                         |
|------------------------------------|----------------------------------------|
| People (current, admin, alumni)    | `src/_data/people.yaml`                |
| Publications, bolded lab authors   | `src/_data/publications.yaml`          |
| News posts (one file per post)     | `src/news/YYYY-MM-DD-title.md`         |
| Menu, address, affiliations, funders | `src/_data/site.yaml`                |
| Home page text                     | `src/index.njk`                        |
| Research pages                     | `src/research.njk`, `src/research/*.md`|
| Resources, Contact, Join Us        | `src/resources.njk`, `src/contact.njk`, `src/join-us.njk` |
| Colors, fonts, layout              | `src/assets/style.css`                 |
| Photos                             | `src/images/…`                         |

Page addresses match the old Squarespace ones (`/team`, `/publications-1`,
`/research-1`, …) so existing links keep working.

## How edits happen

1. Ask Claude for the change (for example "add our new postdoc, photo attached").
2. Claude opens a pull request; the **Check build** job confirms the site still builds.
3. Look over the PR and merge it. **Deploy site** publishes it.

## Images

`src/_data/images.yaml` lists where each page image came from on Squarespace;
news posts still point at Squarespace URLs directly.
Run the **Import images from Squarespace** workflow once (Actions tab → Run
workflow) to copy every image and video into the repo and repoint the pages at the copies. Until then, the site loads them
from Squarespace's servers.

## Working locally (optional)

```
npm install
npm start        # preview at http://localhost:8080
```
