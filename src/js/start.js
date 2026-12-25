    /* Automatic Language Detection & Initialization */
    window.addEventListener('DOMContentLoaded', () => {
      let preferredLang = safeStorageGet('pref_lang', null);
      if (!preferredLang) {
        const navLang = (navigator.language || navigator.userLanguage || 'ca').toLowerCase();
        if (navLang.startsWith('es')) preferredLang = 'es';
        else if (navLang.startsWith('en')) preferredLang = 'en';
        else preferredLang = 'ca';
      }

      setupInteractions();
      setLanguage(preferredLang);
      resizeCanvases();
      renderSimulation();
    });
