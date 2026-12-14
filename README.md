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
│   ├── authors/*.md
│   └── posts/*.md
└── docs
    └── <section>         e.g. configuration, gst-reports
        ├── *.md
        └── assets/*.png, *.gif
```

## Adding Documentation

1. Create the page in the section it belongs to:
   `pages/docs/<section>/<page>.md`.
2. Put its images and GIFs in that section's `assets/` folder.
3. Add it to the sidebar in `pages/.vitepress/config.mjs`:

   ```js
   { text: "Sales Transaction", link: "/docs/configuration/sales_transaction" },
   ```

4. Preview with `yarn docs:dev`, and check the build with `yarn docs:build`.

For more help see the [VitePress documentation](https://vitepress.dev/).

## Creating Blog Posts

To create a blog post, create a new Markdown file in the appropriate directory:

```sh
pages/blog/posts/*.md
```

Include blog information at the beginning of the file using the following format:

```
---
date: 2023-03-31
title: Blog Title
category: Tutorial
author: Author Name
description: Short Description of blog.
tags:
- Tag 1
- Tag 2
---

Start your blog here
```

The post's date, title, category, author, and description should be replaced with the appropriate values. You can also include tags to help organize and find the post.

## Creating Author for Blog Posts

To create a author post, create a new Markdown file in the appropriate directory:

```sh
pages/blog/authors/*.md
```

Include author information at the beginning of the file using the following format:

```md
---
author: {
  name: Author Name,
  avatar: https://example.com/avatar.png,
}
---

<AuthorDetail>
  
  ## Author Name
  
  Description of author and their expertise.
  
  [Github Link](https://github.com/example)
  
</AuthorDetail>

```

## License

The India Compliance Documentation is licensed under the [GNU General Public License v3.0](https://github.com/resilient-tech/india-compliance-docs/blob/main/LICENSE).
