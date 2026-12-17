<div align="center">

<h1><a href="https://docs.indiacompliance.app/">India Compliance Docs</a></h1>

Welcome to the India Compliance App documentation! It includes tutorials, guides, and reference material for using the app.
<br><br><br>

</div>

## Folder Structure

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
        └── assets/*.png, *.webm
```

## Adding Documentation

1. Create the page in the section it belongs to:
   `pages/docs/<section>/<page>.md`.
2. Put its images and videos in that section's `assets/` folder.
3. Add it to the sidebar in `pages/.vitepress/config.mjs`:

   ```js
   { text: "Sales Transaction", link: "/docs/configuration/sales_transaction" },
   ```

4. Preview with `yarn docs:dev`, then run `yarn docs:build` and `yarn docs:lint`.

`pages/docs/blocks.md` shows the steps, callouts, tabs and other blocks you can type. It is left out of the published site: run `yarn docs:dev` and open `/docs/blocks` to see it.

For more help see the [VitePress documentation](https://vitepress.dev/).

## Writing for the Blog

[`pages/blog/README.md`](pages/blog/README.md) explains how to add a post, an author or a topic. Start a post from [`pages/blog/_template.md`](pages/blog/_template.md).

## License

The India Compliance Documentation is licensed under the [GNU General Public License v3.0](https://github.com/resilient-tech/india-compliance-docs/blob/main/LICENSE).
