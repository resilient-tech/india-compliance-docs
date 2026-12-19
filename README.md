<div align="center">

<h1>India Compliance Web</h1>

The [India Compliance](https://github.com/resilient-tech/india-compliance) website and docs, in one repo.
<br><br>

</div>

## What is where

| Folder | What it is | Live at |
| --- | --- | --- |
| `website/` | The website, built with VitePress | [indiacompliance.app](https://indiacompliance.app/) |
| `pages/` | The docs and the blog, built with VitePress | [docs.indiacompliance.app](https://docs.indiacompliance.app/) |
| `capture/` | The kit that records the docs' screenshots and videos | |
| `scripts/` | Checks for pull requests, deploys and the scheduled workflows in `.github/workflows/` | |
| `search/` | The docs search setup in Algolia: [how it works](search/README.md) | |

## Run it on your computer

Docs:

```bash
yarn install
yarn docs:dev
```

Website:

```bash
yarn install
yarn website:dev
```

The website is built in multi-page mode, so the dev server is not quite what visitors get. To see the build as Cloudflare serves it, where `/legal/terms` answers with `legal/terms.html`:

```bash
yarn website:build
python3 scripts/serve_website.py
```

Then open http://localhost:8080.

## Deploys

Cloudflare Pages deploys both sites from `main`, each from its own project:

| Project | Builds | Domain |
| --- | --- | --- |
| `india-compliance-website` | `website/`, with `yarn website:build` | indiacompliance.app (`www` redirects to it) |
| `india-compliance-docs` | `pages/`, with `yarn docs:build` | docs.indiacompliance.app |

- A pull request gets a preview of each site it changes. A change in `website/` builds only the website; a change in `shared/`, `package.json` or `yarn.lock` builds both; a change anywhere else builds only the docs.
- Each project posts its own check and comment on the pull request, named after it: "Deploying india-compliance-website" has the website's preview link.
- Check a website deploy, preview or live:

  ```bash
  python3 scripts/check_website.py check https://indiacompliance.app
  ```

- `.nvmrc` sets the Node version for Cloudflare, CI and your computer.

## Add a docs page

The docs are under `pages/`:

```md
pages
├── .vitepress
│   ├── config.mjs        site settings and the sidebar
│   └── theme
├── blog
│   ├── authors.yml       blog authors
│   ├── topics.yml        blog topics
│   └── posts/*.md
└── docs
    └── <section>         e.g. configuration, gst-reports
        ├── *.md
        └── assets/*.webp, *.webm
```

1. Create the page in the section it belongs to:
   `pages/docs/<section>/<page>.md`.
2. Put its images and videos in that section's `assets/` folder.
   Stills are lossless WebP. The capture kit writes them; for a PNG made another way, run
   `node scripts/to_webp.mjs`, which converts it and points the page at the WebP.
3. Add it to the sidebar in `pages/.vitepress/config.mjs`:

   ```js
   { text: "Sales Transaction", link: "/docs/configuration/sales_transaction" },
   ```

4. Preview with `yarn docs:dev`, then run `yarn docs:build` and `yarn docs:lint`.

`pages/docs/blocks.md` shows the steps, callouts, tabs and other blocks you can type. It is left out of the published site: run `yarn docs:dev` and open `/docs/blocks` to see it.

For more help see the [VitePress documentation](https://vitepress.dev/).

## Write for the blog

[`pages/blog/README.md`](pages/blog/README.md) explains how to add a post, an author or a topic. Start a post from [`pages/blog/_template.md`](pages/blog/_template.md).

## License

India Compliance Web is licensed under the [GNU General Public License v3.0](https://github.com/resilient-tech/india-compliance-web/blob/main/LICENSE).
