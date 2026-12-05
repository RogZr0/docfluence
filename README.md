# Docfluence

Docfluence is a static documentation site and knowledge library published at
[196a7.web.app](https://196a7.web.app). It includes guides for contributing to
the site, a document library, and Wi-Fi security assessment documentation.

The site is written in Markdown and built with
[MkDocs](https://www.mkdocs.org/) and
[Material for MkDocs](https://squidfunk.github.io/mkdocs-material/). Firebase
Hosting serves the generated static site.

## Work on the docs

Requirements: Python 3.11 or later and [uv](https://docs.astral.sh/uv/).

Install dependencies from the repository root:

```bash
uv sync --no-install-project
```

Start the live preview:

```bash
uv run --no-sync mkdocs serve --config-file my-docs/mkdocs.yml
```

Build and validate the site:

```bash
uv run --no-sync mkdocs build --config-file my-docs/mkdocs.yml --strict
```

Edit Markdown pages under `my-docs/docs/` and site settings in
`my-docs/mkdocs.yml`. The build output is `my-docs/site/`; it is generated and
should not be edited by hand. See the [getting started guide](my-docs/docs/getting-started.md)
for more details.

## Repository layout

| Path | Purpose |
| --- | --- |
| `my-docs/docs/` | Markdown content for the guides, library, and security documentation |
| `my-docs/mkdocs.yml` | Site metadata, theme, extensions, and navigation |
| `my-docs/firebase.json` | Firebase Hosting configuration |
| `pyproject.toml` and `uv.lock` | Python dependency definitions and lockfile |
| `.github/workflows/pr-analyser.yml` | Pull request change summary workflow |

## Pull request analysis

The PR analyser runs when a pull request is opened, updated, reopened, or marked
ready for review. It posts or updates a single comment on the pull request and
adds the same report to the workflow summary. The report includes changed-file
counts, additions and deletions, and path-based review hints for documentation,
dependencies, Firebase configuration and rules, workflow changes, and removed
files.

The hints use file paths and GitHub change statistics; they are not an AI
review or a semantic or security analysis.
