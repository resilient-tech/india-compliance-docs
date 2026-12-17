# Write for the blog

The blog is for accountants who use ERPNext. Each post explains one GST task or rule, and links to the docs page that does it in India Compliance.

## Add a post

1. Copy `_template.md` to `posts/`. The file name is the URL of the post, such as `posts/record-gst-on-a-sales-return.md`.
2. Fill in the fields at the top. The template says what each field takes.
3. Write the post below the fields. Start with the first paragraph, not a title.
4. Put the images in `assets/`. Write a caption as the image title: `![alt text](../assets/image.png "Caption")`.
5. Run `yarn blog:cards` to make the share image of the post. Commit the new PNG in `pages/public/blog/cards/`.
6. Run `yarn docs:dev` and open `/blog/` to see the post.
7. Run `yarn docs:build`. It stops with a message if a field is wrong or missing.

Change the title, topics or authors of a post? Run `yarn blog:cards` again.

Change the content of an old post? Set `updated` to the day of the change.

Rename or delete a post? Add a line to `pages/public/_redirects`, so old links still work.

## Add an author

1. Add a key to `authors.yml`, such as `jane-doe:`. Posts use this key.
2. Add the `name`. Add a `role` and a one-line `bio` if you want them.
3. Put a square photo in `authors/assets/`, at least 144 by 144 pixels, and add its path as `avatar`.
4. Add your links under `links`: a username for `github`, `linkedin` and `x`, and an https URL for `website`.

The author page `/blog/authors/<key>` shows up when the author has a post.

## Add a topic

Use a topic in `topics.yml` when one fits. To add one, give it a key, a `label` and a one-line `description`. Keep the list under 10 topics.
