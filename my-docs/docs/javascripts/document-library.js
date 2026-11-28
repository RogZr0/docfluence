(() => {
  const root = document.querySelector("[data-doc-library]");
  if (!root) return;

  const status = root.querySelector("[data-library-status]");
  const searchInput = root.querySelector("[data-library-search]");
  const index = root.querySelector("[data-library-index]");
  const welcome = root.querySelector("[data-library-welcome]");
  const reader = root.querySelector("[data-library-reader]");
  const documentSection = root.querySelector("[data-library-document-section]");
  const documentTitle = root.querySelector("[data-library-document-title]");
  const documentContent = root.querySelector("[data-library-document-content]");
  const documentActions = root.querySelector("[data-library-document-actions]");
  const browseTab = root.querySelector('[data-library-tab="browse"]');
  const editorTab = root.querySelector('[data-library-tab="editor"]');
  const browsePanel = root.querySelector('[data-library-panel="browse"]');
  const editorPanel = root.querySelector('[data-library-panel="editor"]');
  const signInButton = root.querySelector("[data-library-sign-in]");
  const signOutButton = root.querySelector("[data-library-sign-out]");
  const signedInAs = root.querySelector("[data-library-user]");
  const publisherNotice = root.querySelector("[data-library-publisher-notice]");
  const form = root.querySelector("[data-library-form]");
  const formTitle = root.querySelector("[data-library-form-title]");
  const titleInput = root.querySelector("#document-title");
  const sectionInput = root.querySelector("#document-section");
  const slugInput = root.querySelector("#document-slug");
  const fileInput = root.querySelector("#document-file");
  const markdownInput = root.querySelector("#document-markdown");
  const saveButton = root.querySelector("[data-library-save]");
  const cancelButton = root.querySelector("[data-library-cancel]");
  const backButton = root.querySelector("[data-library-back]");
  const editButton = root.querySelector("[data-library-edit]");
  const deleteButton = root.querySelector("[data-library-delete]");

  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  let documents = [];
  let currentUser = null;
  let isPublisher = false;
  let editingSlug = null;
  let slugWasEdited = false;
  let db;
  let firestore;
  let markdown;
  let purifier;

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.dataset.error = String(isError);
  }

  function showPanel(panel) {
    const showEditor = panel === "editor" && isPublisher;
    browsePanel.hidden = showEditor;
    editorPanel.hidden = !showEditor;
    browseTab.setAttribute("aria-pressed", String(!showEditor));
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
    const needle = searchInput.value.trim().toLocaleLowerCase();
    const filtered = documents.filter((document) =>
      [document.title, document.section, document.markdown]
        .join("\n")
        .toLocaleLowerCase()
        .includes(needle)
    );

    if (filtered.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = documents.length
        ? "No documents match this search."
        : "No Firestore documents have been published yet.";
      index.append(empty);
      return;
    }

    const groups = new Map();
    for (const document of filtered) {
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
    const slug = currentSlug();
    const document = documents.find((page) => page.slug === slug);
    if (!document) {
      welcome.hidden = false;
      reader.hidden = true;
      if (slug) showStatus("That document was not found.", true);
      return;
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
      const [appSdk, authSdk, firestoreSdk, markedSdk, purifierSdk] =
        await Promise.all([
          import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
          import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`),
          import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-firestore.js`),
          import("https://cdn.jsdelivr.net/npm/marked@18.3.0/lib/marked.esm.js"),
          import("https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.es.mjs")
        ]);

      const app = appSdk.initializeApp(config);
      const auth = authSdk.getAuth(app);
      db = firestoreSdk.getFirestore(app);
      firestore = firestoreSdk;
      markdown = new markedSdk.Marked();
      purifier = purifierSdk.default;

      signInButton.addEventListener("click", async () => {
        signInButton.disabled = true;
        try {
          await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
        } catch (error) {
          console.error("Google sign-in failed", error);
          showStatus(`Google sign-in failed: ${error.message}`, true);
        } finally {
          signInButton.disabled = false;
        }
      });

      signOutButton.addEventListener("click", async () => {
        try {
          await authSdk.signOut(auth);
        } catch (error) {
          console.error("Sign-out failed", error);
          showStatus(`Sign-out failed: ${error.message}`, true);
        }
      });

      searchInput.addEventListener("input", renderIndex);
      browseTab.addEventListener("click", () => showPanel("browse"));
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

      authSdk.onAuthStateChanged(auth, (user) => {
        currentUser = user;
        isPublisher = Boolean(
          user &&
            config.publisherUid &&
            !config.publisherUid.startsWith("REPLACE_") &&
            user.uid === config.publisherUid
        );
        signInButton.hidden = Boolean(user);
        signOutButton.hidden = !user;
        editorTab.hidden = !isPublisher;
        signedInAs.textContent = user ? `Signed in as ${user.email}` : "";
        publisherNotice.hidden = !user || isPublisher;
        if (user && !isPublisher) {
          publisherNotice.textContent =
            `This account is read-only. Publisher UID: ${user.uid}. ` +
            "Add this UID to the Firebase config and Firestore rules to enable publishing.";
        }
        if (!isPublisher) showPanel("browse");
        renderCurrentDocument();
      });

      showStatus("Loading public documents…");
      await loadDocuments();
      showStatus(
        documents.length
          ? `${documents.length} public document${documents.length === 1 ? "" : "s"} loaded.`
          : "No public documents have been published yet."
      );
    } catch (error) {
      console.error("Could not initialize the document library", error);
      showStatus(`Could not load Firestore documents: ${error.message}`, true);
    }
  }

  start();
})();
