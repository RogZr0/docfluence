# MkDocs configuration

MkDocs reads this site's settings from `my-docs/mkdocs.yml`. The file controls
site metadata, the theme, and the navigation. The official
[configuration reference](https://www.mkdocs.org/user-guide/configuration/)
describes every available option.

## Site metadata

`site_name` is the required title shown by the theme. `site_description` adds a
description to the generated pages. Keep these values accurate as the site's
purpose evolves.

## Theme

This site uses [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/)
with Slate as the default dark palette. Material provides site navigation in
the left sidebar, the current page's table of contents on the right, and a
built-in top-bar control for switching between dark and light palettes. The
stylesheet in `my-docs/docs/stylesheets/extra.css` gives the site a
monospaced, editorial look inspired by the previous theme.

## Navigation

The `nav` setting defines the page names and order shown in the site's
navigation. Each path is relative to `my-docs/docs/`. When a page is added or
removed, update `nav` to match.

## Validate configuration and links

MkDocs checks navigation and links while building. This site enables warnings
for pages omitted from navigation, missing local links, and missing heading
anchors. Build in strict mode to make warnings fail the build:

```bash
uv run --no-sync mkdocs build --config-file my-docs/mkdocs.yml --strict
```

If a new page triggers a warning, check that its path and any links to it are
correct before deployment.
