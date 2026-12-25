    /* Safe storage helpers */
    function safeStorageGet(key, def) {
      try { return localStorage.getItem(key) || def; } catch (e) { return def; }
    }
    function safeStorageSet(key, val) {
      try { localStorage.setItem(key, val); } catch (e) {}
    }

    /* Localized teaching content; no external dependencies. */
