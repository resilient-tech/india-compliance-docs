---
# Copy this file to posts/<url-of-the-post>.md. The file name is the URL: lower case, words joined by hyphens.
# The build checks these fields and stops with a message when one is wrong.

# Required. Sentence case, no full stop, no em dash.
title: Record GST on a sales return
# Required. One or two sentences, up to 180 characters. A summary, not a copy of the first paragraph.
description: How a credit note reverses output GST, and where the return shows in GSTR-1.
# Required. The day the post goes live.
date: 2026-11-07
# Required. Keys from authors.yml. Add yourself there first.
authors: [smit-vora]
# Required. 1 or 2 keys from topics.yml. The first one shows on the title card.
topics: [returns]
# Recommended. Docs pages that do the task in India Compliance, with or without a #heading. The build shows their titles.
related_docs:
  - /docs/configuration/sales_transaction

# Optional. The docs page that replaces this post. When the post is a year old, its age note links here.
# current_docs: /docs/gst-reports/gstr1
# Optional. Set it by hand when you change what the post says, not for a typo.
# updated: 2026-12-01
# Optional. The versions the post is true for.
# applies_to: Version 15 onwards
# Optional. The day you last checked the post against the GST rules.
# law_as_of: 2026-11-01
# Optional. When the post is wrong now: why, and where to read the current steps.
# outdated:
#   reason: The GST portal changed this table in April 2027.
#   link: /docs/gst-reports/gstr1
# Optional. A share image in pages/public/. Leave it out to use the title card.
# The title card is pages/public/blog/cards/<url-of-the-post>.png. Run `yarn blog:cards` after you add a post
# or change its title, first topic, authors or date, and commit the PNG and cards.json. The build stops if a card is missing or out of date.
# image: /blog/cards/record-gst-on-a-sales-return.png
---

Start with the first paragraph. The theme shows the title, date, author and description above it, so do not repeat them.

## A heading in sentence case

Put the images in `pages/blog/assets/`. Write the caption as the image title:

![The credit note with its GST rows](../assets/your-image.webp "The credit note reverses the output GST of the invoice")
