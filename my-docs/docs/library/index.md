# Documentation Library

Browse public Markdown documents stored in Firestore. Pages added here are
available as soon as they are published; they do not require a MkDocs rebuild.

<div class="doc-library" data-doc-library>
  <p data-library-status role="status" aria-live="polite">Loading documents…</p>
  <div class="doc-library__toolbar">
    <button type="button" data-library-sign-in hidden>Sign in to publish</button>
    <span data-library-user></span>
    <button type="button" data-library-sign-out hidden>Sign out</button>
  </div>
  <p data-library-publisher-notice hidden></p>

  <div class="doc-library__tabs" role="group" aria-label="Library sections">
    <button type="button" data-library-tab="browse" aria-pressed="true">Browse documents</button>
    <button type="button" data-library-tab="editor" aria-pressed="false" hidden>Add document</button>
  </div>

  <section class="doc-library__panel" data-library-panel="browse">
    <div class="doc-library__toolbar">
      <input type="search" data-library-search aria-label="Search documents" placeholder="Search documents">
    </div>
    <div class="doc-library__layout">
      <nav aria-label="Published documents">
        <h2>Browse by section</h2>
        <ul class="doc-library__index" data-library-index></ul>
      </nav>
      <section class="doc-library__welcome" data-library-welcome>
        <h2>Choose a document</h2>
        <p>Select a page from the section list to read it.</p>
      </section>
      <article class="doc-library__reader" data-library-reader hidden>
        <button type="button" data-library-back>All documents</button>
        <p class="doc-library__section" data-library-document-section></p>
        <h2 data-library-document-title></h2>
        <div class="doc-library__content" data-library-document-content></div>
        <div class="doc-library__toolbar" data-library-document-actions hidden>
          <button type="button" data-library-edit>Edit</button>
          <button type="button" data-library-delete>Delete</button>
        </div>
      </article>
    </div>
  </section>

  <section class="doc-library__panel doc-library__editor-panel" data-library-panel="editor" hidden>
    <h2 data-library-form-title>Add a document</h2>
    <p>Publish Markdown to the public documentation library.</p>
    <form class="doc-library__form" data-library-form>
      <label for="document-title">Title</label>
      <input id="document-title" name="title" maxlength="120" required>
      <label for="document-section">Section</label>
      <input id="document-section" name="section" maxlength="80" value="General" required>
      <label for="document-slug">URL slug</label>
      <input id="document-slug" name="slug" maxlength="80" pattern="[a-z0-9]+(-[a-z0-9]+)*" required>
      <label for="document-file">Import a Markdown file (optional)</label>
      <input id="document-file" type="file" accept=".md,.markdown,text/markdown">
      <label for="document-markdown">Markdown</label>
      <textarea id="document-markdown" name="markdown" rows="16" maxlength="100000" required></textarea>
      <div class="doc-library__toolbar">
        <button type="submit" data-library-save>Publish document</button>
        <button type="button" data-library-cancel>Cancel</button>
      </div>
    </form>
  </section>
</div>
