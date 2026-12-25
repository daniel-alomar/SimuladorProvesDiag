    function getHandbookHtml(lang) {
      return (HANDBOOK[lang] || HANDBOOK.ca).replace(/<!--prev:(\w+)-->/g, (_,key) => String(PRESETS[key].prev));
    }


    function initAuthorship() {
      const metaAuth = document.getElementById('metaAuthor');
      if (metaAuth) metaAuth.content = PROJECT_CONFIG.authorName + "; " + PROJECT_CONFIG.coAuthors;

      const t = I18N[state.lang] || I18N.ca;
      const authorLine = document.getElementById('lblAuthorLine');
      if (authorLine) {
        authorLine.innerHTML = `${t.authorPrefix} <a href="${PROJECT_CONFIG.authorUrl}" target="_blank" rel="noopener" style="color: var(--accent-primary); font-weight: 700; text-decoration: underline;">${PROJECT_CONFIG.authorName}</a>`;
      }

      const collabCredit = document.getElementById('lblCollabCredit');
      if (collabCredit) {
        collabCredit.textContent = `${t.collabPrefix} ${PROJECT_CONFIG.coAuthors}`;
      }

      const issuesBtn = document.getElementById('btnFooterIssues');
      if (issuesBtn) issuesBtn.href = PROJECT_CONFIG.githubIssuesUrl;
    }

    /* Language Switcher */
    function setLanguage(lang) {
      if (!I18N[lang]) lang = 'ca';
      state.lang = lang;
      document.documentElement.lang = lang;
      safeStorageSet('pref_lang', lang);

      document.querySelectorAll('.lang-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-lang') === lang);
        b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
      });

      const t = I18N[lang];
      document.querySelectorAll('[data-abbrev]').forEach(el => { el.textContent = lang === 'en' ? ({VP:'TP', VN:'TN'}[el.dataset.abbrev] || el.dataset.abbrev) : el.dataset.abbrev; });
      document.querySelector('.nav-tabs').setAttribute('aria-label', t.tabListLabel);
      document.querySelector('.chapter-nav').setAttribute('aria-label', t.handbookNavLabel);
      document.querySelector('.lang-switcher').setAttribute('aria-label', t.languageLabel);
      document.querySelector('.auc-mini-table').setAttribute('aria-label', t.lblAucTableTitle);
      document.querySelectorAll('[data-label]').forEach(el => {el.textContent=t[el.dataset.label]});
      document.querySelectorAll('[id]').forEach(el => {
        const key = el.id;
        if (t[key] && typeof t[key] === 'string') {
          el.textContent = t[key].replace('{count}', String(QUIZ_BANK.length));
        }
      });

      // Translate scenario dropdown options
      const presetSelect = document.getElementById('presetSelect');
      if (presetSelect && t.presetOptions) {
        Array.from(presetSelect.options).forEach(opt => {
          if (t.presetOptions[opt.value]) {
            opt.textContent = t.presetOptions[opt.value];
          }
        });
      }

      document.querySelectorAll('.filter-pill').forEach(pill => pill.setAttribute('aria-pressed', String(pill.dataset.category === state.activeFilter)));
      initAuthorship();

      const handbookEl = document.getElementById('handbookBody');
      const expanded=[...handbookEl.querySelectorAll('details')].map(d=>d.open);
      handbookEl.innerHTML=getHandbookHtml(lang);
      handbookEl.querySelectorAll('details').forEach((d,i)=>{if(i<expanded.length)d.open=expanded[i]});
      const picker=byId('focusPicker');
      picker.replaceChildren(...[...document.querySelectorAll('.views button')].map(btn=>new Option(t[btn.id],btn.dataset.focus)));
      picker.value=ui.focus;
      renderReturn();
      trackChapter();

      renderQuizList();
      renderSample();
      if (state.tab === 'sim') resizeCanvases();
      renderSimulation();
    }

