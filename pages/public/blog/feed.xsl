<?xml version="1.0" encoding="utf-8"?>
<!-- Shows /blog/feed.xml as a page to a person who opens it; a feed reader ignores this file. -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" encoding="utf-8" doctype-system="about:legacy-compat"/>
  <xsl:template match="/atom:feed">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
        <title>RSS feed: <xsl:value-of select="atom:title"/></title>
        <style>
          /* The site's theme values (VitePress, India Compliance green), copied because this page loads no site CSS. */
          :root {
            --vp-c-bg: #ffffff;
            --vp-c-bg-soft: #f6f6f7;
            --vp-c-text-1: #3c3c43;
            --vp-c-text-2: #67676c;
            --vp-c-divider: #e2e2e3;
            --vp-c-brand-1: #18794e;
            color-scheme: light dark;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --vp-c-bg: hsl(206.25deg 42.11% 7.45%);
              --vp-c-bg-soft: hsl(204deg 23.81% 12.35%);
              --vp-c-text-1: #dfdfd6;
              --vp-c-text-2: #98989f;
              --vp-c-divider: #2e2e32;
              --vp-c-brand-1: #3dd68c;
            }
          }
          body {
            max-width: 42rem;
            margin: 0 auto;
            padding: 48px 24px;
            font: 16px/1.6 Inter, ui-sans-serif, system-ui, sans-serif;
            color: var(--vp-c-text-1);
            background: var(--vp-c-bg);
          }
          a { color: var(--vp-c-brand-1); text-underline-offset: 2px; }
          a:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; border-radius: 4px; }
          h1 { margin: 0 0 8px; font-size: 28px; line-height: 36px; }
          h2 { margin: 40px 0 8px; font-size: 16px; }
          p { margin: 8px 0; }
          .muted { color: var(--vp-c-text-2); }
          .url {
            display: block;
            margin: 12px 0;
            padding: 12px 16px;
            border-radius: 8px;
            font: 14px/1.5 ui-monospace, Menlo, monospace;
            overflow-wrap: anywhere;
            background: var(--vp-c-bg-soft);
            user-select: all;
          }
          ol { margin: 0; padding: 0; list-style: none; }
          li { padding: 14px 0; border-top: 1px solid var(--vp-c-divider); }
          li a { font-weight: 600; text-decoration: none; }
          li a:hover { text-decoration: underline; }
          li p { margin: 4px 0 0; font-size: 14px; line-height: 22px; }
          time { font-size: 13px; font-variant-numeric: tabular-nums; }
        </style>
      </head>
      <body>
        <p><a href="/blog/">Back to the blog</a></p>
        <h1>RSS feed of the <xsl:value-of select="atom:title"/></h1>
        <p class="muted">A feed tells a feed reader when a new post comes out. Copy this address into your feed reader, such as Feedly, Inoreader or the Outlook RSS folder.</p>
        <code class="url"><xsl:value-of select="atom:link[@rel='self']/@href"/></code>
        <h2>Posts in the feed</h2>
        <ol>
          <xsl:for-each select="atom:entry">
            <li>
              <a href="{atom:link/@href}"><xsl:value-of select="atom:title"/></a>
              <p class="muted"><time><xsl:value-of select="substring(atom:published, 1, 10)"/></time> · <xsl:value-of select="atom:summary"/></p>
            </li>
          </xsl:for-each>
        </ol>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
