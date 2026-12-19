# Write for the blog

The blog is for accountants who use ERPNext. Each post explains one GST task or rule, and links to the docs page that does it in India Compliance.

## Add a post

1. Copy `_template.md` to `posts/`. The file name is the URL of the post, such as `posts/record-gst-on-a-sales-return.md`.
2. Fill in the fields at the top. The template says what each field takes.
3. Write the post below the fields. Start with the first paragraph, not a title.
4. Put the images in `assets/`. Write a caption as the image title: `![alt text](../assets/image.webp "Caption")`. The capture kit writes WebP; for a PNG made another way, run `node scripts/to_webp.mjs`.
5. Run `yarn blog:cards` to make the share image of the post. Commit the new PNG and `cards.json` in `pages/public/blog/cards/`. The script draws the card in Playwright's headless Chromium. The first time, run `npx playwright-core install chromium` to download it.
6. Run `yarn docs:dev` and open `/blog/` to see the post.
7. Run `yarn docs:build`. It stops with a message if a field is wrong or missing, or if a card is out of date.

Change the title, first topic, authors or date of a post? Run `yarn blog:cards` again. The build stops until you do.

A post more than a year old, by its `updated` date or else its `date`, shows a note that asks the reader to check the current docs. Set `current_docs` to the docs page that replaces the post, and the note links to it.

Change the content of an old post? Set `updated` to the day of the change.

Rename or delete a post? Add a line to `pages/public/_redirects`, so old links still work.

## Add an author

1. Add a key to `authors.yml`, such as `jane-doe:`. Posts use this key.
2. Add the `name`. Add a `role` and a one-line `bio` if you want them.
3. Put a square photo in `authors/assets/`, at least 144 by 144 pixels, and add its path as `avatar`.
4. Add your links under `links`: a username for `github`, `linkedin` and `x`, and an https URL for `website`.

The author page `/blog/authors/<key>` shows up when the author has a post.

## Add a topic

Use a topic in `topics.yml` when one fits. To add one, give it a key, a `label` and a one-line `description`. Add `docs` when one docs page covers the whole topic. Keep the list to about 5 topics. A topic shows in the topic links on the blog when it has 2 posts or more.

Rename or merge a topic? Add a line to `pages/public/_redirects` for its old page.
