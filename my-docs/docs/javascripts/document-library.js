(() => {
  const root = document.querySelector("[data-doc-library]");
  const isLibraryPage = Boolean(root);
  if (isLibraryPage) document.body.classList.add("doc-library-route");

  const headerLogo = document.querySelector(
    '.md-header__button.md-logo[data-md-component="logo"]'
  );
  if (headerLogo) {
    const homeUrl = new URL(headerLogo.getAttribute("href"), location.href);
    const normalizePath = (path) =>
      path.replace(/index\.html$/i, "").replace(/\/+$/, "");
    const isHomePage =
      normalizePath(location.pathname) === normalizePath(homeUrl.pathname);

    if (isLibraryPage || isHomePage) {
      const goesHome = isLibraryPage;
      headerLogo.href = goesHome
        ? homeUrl.href
        : new URL("library/", homeUrl).href;
      headerLogo.setAttribute(
        "aria-label",
        goesHome ? "Go to home" : "Open library"
      );
      headerLogo.title = goesHome ? "Go to home" : "Open library";
      headerLogo.innerHTML = goesHome
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h13c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2m0 18H6V4h13v16M8 6h9v2H8zm0 4h9v2H8zm0 4h6v2H8z"/></svg>';
    }
  }

  const status = root?.querySelector("[data-library-status]");
  const index = root?.querySelector("[data-library-index]");
  const welcome = root?.querySelector("[data-library-welcome]");
  const reader = root?.querySelector("[data-library-reader]");
  const documentSection = root?.querySelector("[data-library-document-section]");
  const documentTitle = root?.querySelector("[data-library-document-title]");
  const documentContent = root?.querySelector("[data-library-document-content]");
  const documentActions = root?.querySelector("[data-library-document-actions]");
  const editorTab = root?.querySelector('[data-library-tab="editor"]');
  const publisherControls = root?.querySelector(
    "[data-library-publisher-controls]"
  );
  const browsePanel = root?.querySelector('[data-library-panel="browse"]');
  const editorPanel = root?.querySelector('[data-library-panel="editor"]');
  const accountToolbar = root?.querySelector(
    "[data-library-account-toolbar]"
  );
  const accountToolbarHome = accountToolbar
    ? document.createComment("publisher-actions")
    : null;
  accountToolbar?.before(accountToolbarHome);
  const secondarySidebar = document.querySelector(
    ".md-sidebar--secondary .md-sidebar__inner"
  );
  const desktopSidebar = window.matchMedia("(min-width: 76.25em)");
  const signOutButton = root?.querySelector("[data-library-sign-out]");
  const publisherNotice = root?.querySelector("[data-library-publisher-notice]");
  const form = root?.querySelector("[data-library-form]");
  const formTitle = root?.querySelector("[data-library-form-title]");
  const titleInput = root?.querySelector("#document-title");
  const sectionInput = root?.querySelector("#document-section");
  const slugInput = root?.querySelector("#document-slug");
  const fileInput = root?.querySelector("#document-file");
  const markdownInput = root?.querySelector("#document-markdown");
  const saveButton = root?.querySelector("[data-library-save]");
  const cancelButton = root?.querySelector("[data-library-cancel]");
  const backButton = root?.querySelector("[data-library-back]");
  const editButton = root?.querySelector("[data-library-edit]");
  const deleteButton = root?.querySelector("[data-library-delete]");

  const headerSignInButton = document.createElement("button");
  headerSignInButton.type = "button";
  headerSignInButton.className =
    "md-header__button md-icon doc-library__google-sign-in";
  headerSignInButton.setAttribute("aria-label", "Sign in with Google");
  headerSignInButton.title = "Sign in with Google";
  headerSignInButton.disabled = true;
  headerSignInButton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.42-.18-2.1H12v3.97h5.38a4.6 4.6 0 0 1-2 3.02v2.58h3.24c1.9-1.75 2.98-4.33 2.98-7.47Z"/>
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.3l-3.24-2.58c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.66A10 10 0 0 0 12 22Z"/>
      <path fill="#FBBC05" d="M6.41 13.96a6 6 0 0 1 0-3.92V7.38H3.06a10 10 0 0 0 0 9.24l3.35-2.66Z"/>
      <path fill="#EA4335" d="M12 5.92c1.47 0 2.79.5 3.83 1.5l2.87-2.88C16.97 2.98 14.7 2 12 2a10 10 0 0 0-8.94 5.38l3.35 2.66C7.2 7.68 9.4 5.92 12 5.92Z"/>
    </svg>`;
  const paletteToggle = document.querySelector(
    '.md-header__option[data-md-component="palette"]'
  );
  if (paletteToggle) {
    paletteToggle.insertAdjacentElement("afterend", headerSignInButton);
  } else {
    document.querySelector(".md-header__inner")?.append(headerSignInButton);
  }

  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  let documents = [];
  let documentsLoaded = false;
  let currentUser = null;
  let isPublisher = false;
  let editingSlug = null;
  let slugWasEdited = false;
  let db;
  let firestore;
  let markdown;
  let purifier;

  function placeAccountToolbar() {
    if (!accountToolbar || !accountToolbarHome) return;
    if (secondarySidebar && desktopSidebar.matches) {
      secondarySidebar.prepend(accountToolbar);
      accountToolbar.classList.add("doc-library__account-toolbar--sidebar");
    } else {
      accountToolbarHome.after(accountToolbar);
      accountToolbar.classList.remove("doc-library__account-toolbar--sidebar");
    }
  }

  placeAccountToolbar();
  desktopSidebar.addEventListener("change", placeAccountToolbar);

  function showStatus(message, isError = false) {
    if (!status) return;
    status.textContent = message;
    status.hidden = !message;
    status.dataset.error = String(isError);
  }

  function showPanel(panel) {
    const showEditor = panel === "editor" && isPublisher;
    browsePanel.hidden = showEditor;
    editorPanel.hidden = !showEditor;
    editorTab.setAttribute("aria-pressed", String(showEditor));
  }

  function slugify(value) {
    return value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80)
      .replace(/-$/g, "");
  }

  function currentSlug() {
    return new URLSearchParams(location.hash.slice(1)).get("doc");
  }

  function renderIndex() {
    index.replaceChildren();
    if (documents.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No Firestore documents have been published yet.";
      index.append(empty);
      return;
    }

    const groups = new Map();
    for (const document of documents) {
      const section = document.section || "General";
      if (!groups.has(section)) groups.set(section, []);
      groups.get(section).push(document);
    }

    for (const [section, pages] of groups) {
      const group = document.createElement("li");
      const heading = document.createElement("h3");
      heading.className = "doc-library__section-heading";
      heading.textContent = section;
      group.append(heading);

      const pageList = document.createElement("ul");
      pageList.className = "doc-library__section-list";
      for (const page of pages) {
        const pageItem = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#doc=${encodeURIComponent(page.slug)}`;
        link.textContent = page.title;
        pageItem.append(link);
        pageList.append(pageItem);
      }
      group.append(pageList);
      index.append(group);
    }
  }

  function renderCurrentDocument() {
    if (!documentsLoaded) return;

    const slug = currentSlug();
    const document = documents.find((page) => page.slug === slug);
    if (!document) {
      welcome.hidden = false;
      reader.hidden = true;
      if (slug) showStatus("That document was not found.", true);
      else if (status?.textContent === "That document was not found.") {
        showStatus("");
      }
      return;
    }

    if (status?.textContent === "That document was not found.") {
      showStatus("");
    }
    welcome.hidden = true;
    reader.hidden = false;
    documentSection.textContent = document.section;
    documentTitle.textContent = document.title;
    documentContent.innerHTML = purifier.sanitize(
      markdown.parse(document.markdown)
    );
    documentActions.hidden = !isPublisher;
  }

  async function loadDocuments() {
    const snapshot = await firestore.getDocs(
      firestore.collection(db, "documents")
    );
    documents = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter(
        (page) =>
          typeof page.slug === "string" &&
          page.slug === page.id &&
          typeof page.title === "string" &&
          typeof page.section === "string" &&
          typeof page.markdown === "string"
      )
      .sort(
        (left, right) =>
          left.section.localeCompare(right.section) ||
          left.title.localeCompare(right.title)
      );
    documentsLoaded = true;
    renderIndex();
    renderCurrentDocument();
  }

  function resetEditor(returnToBrowse = true) {
    editingSlug = null;
    slugWasEdited = false;
    form.reset();
    slugInput.disabled = false;
    formTitle.textContent = "Add a document";
    saveButton.textContent = "Publish document";
    if (returnToBrowse) showPanel("browse");
  }

  function openNewDocument() {
    resetEditor(false);
    sectionInput.value = "General";
    showPanel("editor");
    titleInput.focus();
  }

  function openEditorFor(document) {
    editingSlug = document.slug;
    slugWasEdited = true;
    titleInput.value = document.title;
    sectionInput.value = document.section;
    slugInput.value = document.slug;
    slugInput.disabled = true;
    markdownInput.value = document.markdown;
    formTitle.textContent = "Edit document";
    saveButton.textContent = "Save changes";
    showPanel("editor");
    titleInput.focus();
  }

  async function saveDocument(event) {
    event.preventDefault();
    if (!isPublisher || !currentUser) return;

    const title = titleInput.value.trim();
    const section = sectionInput.value.trim();
    const slug = slugInput.value.trim();
    const body = markdownInput.value;
    if (!slugPattern.test(slug)) {
      showStatus(
        "Use a URL slug with lowercase letters, numbers, and single hyphens.",
        true
      );
      slugInput.focus();
      return;
    }
    if (!title || !section || !body.trim()) {
      showStatus("Enter a title, section, and Markdown content.", true);
      return;
    }
    if (
      !editingSlug &&
      documents.some((document) => document.slug === slug)
    ) {
      showStatus("That URL slug is already in use.", true);
      slugInput.focus();
      return;
    }

    saveButton.disabled = true;
    try {
      const pageRef = firestore.doc(db, "documents", slug);
      if (editingSlug) {
        await firestore.updateDoc(pageRef, {
          title,
          section,
          markdown: body,
          updatedAt: firestore.serverTimestamp()
        });
      } else {
        await firestore.setDoc(pageRef, {
          title,
          slug,
          section,
          markdown: body,
          createdAt: firestore.serverTimestamp(),
          updatedAt: firestore.serverTimestamp()
        });
      }
      resetEditor(false);
      await loadDocuments();
      location.hash = `doc=${encodeURIComponent(slug)}`;
      showPanel("browse");
      showStatus("Document published. It is now available to readers.");
    } catch (error) {
      console.error("Could not publish the document", error);
      showStatus(`Could not publish the document: ${error.message}`, true);
    } finally {
      saveButton.disabled = false;
    }
  }

  async function deleteCurrentDocument() {
    const slug = currentSlug();
    const document = documents.find((page) => page.slug === slug);
    if (!isPublisher || !document) return;
    if (!window.confirm(`Delete "${document.title}"?`)) return;

    deleteButton.disabled = true;
    try {
      await firestore.deleteDoc(firestore.doc(db, "documents", slug));
      await loadDocuments();
      location.hash = "";
      showStatus("Document deleted.");
    } catch (error) {
      console.error("Could not delete the document", error);
      showStatus(`Could not delete the document: ${error.message}`, true);
    } finally {
      deleteButton.disabled = false;
    }
  }

  async function start() {
    const config = window.DOCFLUENCE_FIREBASE_CONFIG;
    const requiredConfig = ["apiKey", "authDomain", "projectId", "appId"];
    if (
      !config ||
      requiredConfig.some(
        (key) => !config[key] || config[key].startsWith("REPLACE_")
      )
    ) {
      showStatus("The Firebase web app configuration is incomplete.", true);
      return;
    }

    try {
      const sdkVersion = "13.4.0";
      const [appSdk, authSdk] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`)
      ]);

      const app = appSdk.initializeApp(config);
      const auth = authSdk.getAuth(app);

      headerSignInButton.addEventListener("click", async () => {
        headerSignInButton.disabled = true;
        try {
          await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
        } catch (error) {
          console.error("Google sign-in failed", error);
          showStatus(`Google sign-in failed: ${error.message}`, true);
        } finally {
          headerSignInButton.disabled = false;
        }
      });

      authSdk.onAuthStateChanged(auth, (user) => {
        currentUser = user;
        isPublisher = Boolean(
          user &&
            config.publisherUid &&
            !config.publisherUid.startsWith("REPLACE_") &&
            user.uid === config.publisherUid
        );
        headerSignInButton.hidden = Boolean(user);
        if (accountToolbar) accountToolbar.hidden = !user;
        if (signOutButton) signOutButton.hidden = !user;
        if (publisherNotice) {
          publisherNotice.hidden = !user || isPublisher;
          if (user && !isPublisher) {
            publisherNotice.textContent =
              `This account is read-only. Publisher UID: ${user.uid}. ` +
              "Add this UID to the Firebase config and Firestore rules to enable publishing.";
          }
        }
        if (editorTab) editorTab.hidden = !isPublisher;
        if (publisherControls) publisherControls.hidden = !isPublisher;
        if (!isPublisher && root) showPanel("browse");
        if (root && documentsLoaded) renderCurrentDocument();
      });

      headerSignInButton.disabled = false;
      if (!root) return;

      const [firestoreSdk, markedSdk, purifierSdk] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-firestore.js`),
        import("https://cdn.jsdelivr.net/npm/marked@18.3.0/lib/marked.esm.js"),
        import("https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.es.mjs")
      ]);
      db = firestoreSdk.getFirestore(app);
      firestore = firestoreSdk;
      markdown = new markedSdk.Marked();
      purifier = purifierSdk.default;

      signOutButton.addEventListener("click", async () => {
        try {
          await authSdk.signOut(auth);
        } catch (error) {
          console.error("Sign-out failed", error);
          showStatus(`Sign-out failed: ${error.message}`, true);
        }
      });

      editorTab.addEventListener("click", () => {
        if (editorPanel.hidden) openNewDocument();
        else showPanel("editor");
      });
      cancelButton.addEventListener("click", () => resetEditor());
      backButton.addEventListener("click", () => {
        location.hash = "";
      });
      editButton.addEventListener("click", () => {
        const document = documents.find(
          (page) => page.slug === currentSlug()
        );
        if (document && isPublisher) openEditorFor(document);
      });
      deleteButton.addEventListener("click", deleteCurrentDocument);
      form.addEventListener("submit", saveDocument);
      titleInput.addEventListener("input", () => {
        if (!slugWasEdited && !editingSlug) {
          slugInput.value = slugify(titleInput.value);
        }
      });
      slugInput.addEventListener("input", () => {
        slugWasEdited = true;
      });
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        if (file.size > 100000) {
          showStatus("Markdown files must be smaller than 100 KB.", true);
          fileInput.value = "";
          return;
        }

        try {
          markdownInput.value = await file.text();
          const baseName = file.name.replace(/\.(md|markdown)$/i, "");
          if (!titleInput.value.trim()) {
            titleInput.value = baseName.replace(/[-_]/g, " ");
          }
          if (!slugWasEdited && !editingSlug) {
            slugInput.value = slugify(baseName);
          }
          showStatus(`${file.name} loaded. Publish it to make it public.`);
        } catch (error) {
          console.error("Could not read the Markdown file", error);
          showStatus(`Could not read the Markdown file: ${error.message}`, true);
        }
      });
      window.addEventListener("hashchange", renderCurrentDocument);

      await loadDocuments();
    } catch (error) {
      console.error("Could not initialize the document library", error);
      showStatus(`Could not load Firestore documents: ${error.message}`, true);
    }
  }

  start();
})();
