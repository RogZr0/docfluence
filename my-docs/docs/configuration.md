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

This site uses the third-party
[Material for MkDocs](https://squidfunk.github.io/mkdocs-material/) theme with
its dark `slate` palette. The configured theme features make navigation easier
to scan and add search suggestions, highlighted results, and copy buttons for
code blocks.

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
