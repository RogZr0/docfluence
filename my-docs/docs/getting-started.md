# Getting started

This guide covers the local workflow for editing the Docfluence documentation.
For MkDocs' general introduction, see its
[Getting Started tutorial](https://www.mkdocs.org/getting-started/).

## Requirements

- Python 3.11 or later
- [uv](https://docs.astral.sh/uv/)

The project dependencies include MkDocs and Material for MkDocs. Firebase CLI
is only needed when you are ready to deploy.

## Install dependencies

Run this from the repository root, where `pyproject.toml` is located:

```bash
uv sync --no-install-project
```

The project metadata currently has no Python package to install, so this
installs the declared documentation dependencies without trying to install the
project itself.

## Preview changes

Start the live-reloading server from the repository root:

```bash
uv run --no-sync mkdocs serve --config-file my-docs/mkdocs.yml
```

Open the local URL printed in the terminal. Keep the command running while you
edit files in `my-docs/docs/`; MkDocs will rebuild and refresh the preview.

## Build the site

To check that the documentation builds successfully:

```bash
uv run --no-sync mkdocs build --config-file my-docs/mkdocs.yml --strict
```

The build output goes to `my-docs/site/`. This folder is generated; make
changes in the Markdown sources or configuration instead of editing its files.

## Project layout

| Path | Purpose |
| --- | --- |
| `pyproject.toml` | Python project dependencies, including MkDocs and Material |
| `my-docs/mkdocs.yml` | Site metadata, theme, and navigation |
| `my-docs/docs/` | Markdown source pages |
| `my-docs/firebase.json` | Firebase Hosting configuration |
| `my-docs/site/` | Generated static site; do not edit by hand |

