# Deploy to Firebase Hosting

MkDocs produces a static site, so Firebase Hosting can serve the generated
files without a running application server. See the Firebase
[Hosting documentation](https://firebase.google.com/docs/hosting) for hosting
setup, custom domains, and current usage limits.

## Before deploying

- Install the [Firebase CLI](https://firebase.google.com/docs/cli) and sign in
  with an account that can deploy to this Firebase project.
- Confirm that the Firebase project selected for this repository is the
  intended target.

The Firebase project configuration is in `my-docs/.firebaserc`. The hosting
configuration in `my-docs/firebase.json` publishes the `site/` directory.

## Build and deploy

From the repository root, build and validate the site:

```bash
uv run --no-sync mkdocs build --config-file my-docs/mkdocs.yml --strict
```

Then deploy the generated files from the Firebase configuration directory:

```bash
cd my-docs
firebase deploy --only hosting
```

The deploy command publishes the existing build; rebuild after editing the
documentation so the hosted site includes your latest changes.

## Firebase Spark plan

This site currently consists of static files and does not require Firebase
Functions or another server-side runtime. Check Firebase's
[pricing and plan details](https://firebase.google.com/pricing) for current
Spark plan quotas and limits before relying on them for a production site.
