# Writing documentation

MkDocs turns Markdown files in the documentation directory into web pages.
For this site, write source pages in `my-docs/docs/` and configure their
navigation in `my-docs/mkdocs.yml`.

The official MkDocs guide has more detail on
[writing your docs](https://www.mkdocs.org/user-guide/writing-your-docs/).

## Add a page

1. Create a Markdown file under `my-docs/docs/`, for example
   `my-docs/docs/guides/commands.md`.
2. Give it a clear page heading and organize longer material with sections.
3. Add it to the `nav` list in `my-docs/mkdocs.yml`. Navigation paths are
   relative to the docs directory:

   ```yaml
   nav:
     - Home: index.md
     - Guide:
         - Getting started: getting-started.md
         - Commands: guides/commands.md
   ```

4. Preview the page with
   `uv run --no-sync mkdocs serve --config-file my-docs/mkdocs.yml`.

Files not listed in `nav` can still be included in the generated site, but
visitors won't find them in the navigation. Keep the navigation in sync with
the pages you want readers to discover.

## Link between pages

Use relative links to the Markdown source files. MkDocs converts them to links
that work in the built site:

```markdown
Read the [getting started guide](../getting-started.md).
```

For external references, use the full URL:

```markdown
See the [MkDocs User Guide](https://www.mkdocs.org/user-guide/).
```

## Keep pages readable

- Use one descriptive level-one heading for the page title.
- Break long topics into sections with meaningful headings.
- Use fenced code blocks with a language name for commands and examples.
- Prefer short paragraphs, lists, and tables where they make steps easier to scan.
- Preview internal links and run a strict build before deploying.
