# Portfolio

Pixel art portfolio of Sina Chaos (Sina Gohar).

Live site: https://synthaxaio.github.io/portfolio/

## Add a project

You do not edit code. You only add one entry to `projects.json`.

Open `projects.json` on GitHub, press the pencil button, and copy this block inside the square brackets of `"projects": [ ... ]`:

```json
{
  "id": "my-project",
  "title": "MY PROJECT",
  "badge": "WEB APP",
  "genre": "Small description of the kind of app",
  "year": "2026",
  "shortDesc": "One or two sentences about what it does.",
  "tech": ["JavaScript", "CSS", "Node.js"],
  "repoUrl": "https://github.com/synthaxaio/my-project"
}
```

Then commit the change. GitHub Pages puts the new project on the site in about one minute.

### Fields

- `id`: a short name with no spaces. It must be different for each project.
- `title`: the name shown on the card.
- `badge`: the small label at the top right.
- `genre`: what kind of project it is.
- `year`: the year, as text.
- `shortDesc`: the text on the card.
- `tech`: a list of the tools you used.
- `repoUrl`: the link to the code. Optional.
- `demoUrl`: the link to a live demo. Optional. If it is there, a LAUNCH button also shows.

Put the newest project first. The order in the file is the order on the site.

## Files

- `index.html`: the page.
- `styles/`: the colours and the layout.
- `scripts/`: the code.
- `projects.json`: your project list. This is the only file you change often.
