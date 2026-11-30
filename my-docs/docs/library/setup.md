# Firestore document publishing setup

The Library reads public Markdown documents from the Firestore
`documents` collection. Each page's Markdown text is stored in a Firestore
record; Firestore does not store filesystem `.md` files. The site shell is
built once; adding or editing a Firestore document does not require rebuilding
or redeploying MkDocs.

!!! warning "Documents are public"
    Anyone can read documents in the Library. Do not publish private notes,
    credentials, or personal information there.

!!! warning "Check existing Firestore rules"
    Firestore rules apply to the whole database. If the project has other
    Firestore features, merge the Library rules into the existing rules before
    deployment.

## Enable publishing

1. In the Firebase console, confirm that **Cloud Firestore** exists and
   **Authentication → Sign-in method → Google** is enabled. Under
   **Authentication → Settings → Authorized domains**, allow the Hosting
   domain. Add `localhost` if you will test locally.
2. In **Authentication → Users**, copy the UID for your Google account. If
   the account is not listed yet, deploy the Library once, sign in with the
   Google button in the site header, then return to **Authentication → Users**
   to copy the UID.
3. Replace `REPLACE_WITH_FIREBASE_AUTH_UID` with that UID in both
   `my-docs/docs/javascripts/firebase-config.js` (`publisherUid`) and
   `my-docs/firestore.rules`.
4. From the repository root, deploy the Firestore rules:

   ```bash
   cd my-docs
   firebase deploy --only firestore:rules
   ```

5. Build and deploy the Library page once:

   ```bash
   uv run --no-sync mkdocs build --config-file my-docs/mkdocs.yml --strict
   cd my-docs
   firebase deploy --only hosting
   ```

   Run these commands from the repository root.

The rules allow public reads but restrict create, edit, and delete operations
to the configured publisher UID. They also retain the existing owner-only
rules for the old private notes collection. The `publisherUid` setting controls
the editor UI; Firestore rules are what enforce write access.

## Publish documents

Sign in with the Google button in the site header, open the Library, choose
**Add document**, fill in its title, section,
URL slug, and Markdown, or import an existing `.md` file, then publish.
Sections group pages in the browser-side index. A published page is available
immediately at a link such as `/library/#doc=getting-started`; it is rendered
from Firestore in the browser. MkDocs' built-in search continues to cover the
statically built pages.

Publishing or editing a Library document writes directly to Firestore, so it
does not require another MkDocs build or Hosting deployment.

The Firestore web configuration is public client configuration, not a
credential. Security is enforced by Firebase Authentication and
`my-docs/firestore.rules`.
