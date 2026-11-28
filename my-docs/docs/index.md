Docfluence is a static documentation site. Its pages are written in Markdown,
built with [MkDocs](https://www.mkdocs.org/) and
[Material for MkDocs](https://squidfunk.github.io/mkdocs-material/), and
served as static files by Firebase Hosting.

## How the site is built

```text
Markdown pages  ->  MkDocs build  ->  my-docs/site  ->  Firebase Hosting
```

The Markdown sources and MkDocs configuration are kept separate from the
generated site. Edit files under `my-docs/docs/` and `my-docs/mkdocs.yml`;
`my-docs/site/` is build output.

## Get started

From the repository root, install the project dependencies and start the live
preview:

```bash
uv sync --no-install-project
uv run --no-sync mkdocs serve --config-file my-docs/mkdocs.yml
```

Open the local address printed by MkDocs. The server rebuilds the preview as
you edit the documentation.

## Explore the guide

- [Getting started](getting-started.md) covers setup, previewing, and building.
- [Writing documentation](writing-docs.md) explains how to add and link pages.
- [MkDocs configuration](configuration.md) describes the site's configuration.
- [Deployment](deploy.md) explains how the static build is published to Firebase.

For the full MkDocs reference, see the official
[MkDocs documentation](https://www.mkdocs.org/user-guide/).
