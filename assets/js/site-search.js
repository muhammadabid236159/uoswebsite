/* University of Swat - Site-wide Smart Search Bar & Weighted Fuzzy Algorithm */
(function () {
  'use strict';

  var BASE_INDEX = [
    { title: 'Home', category: 'Page', url: 'index.html', desc: 'University of Swat homepage, hero video, quick links, campus gallery and news.', keywords: 'home main index university of swat uos' },
    { title: 'About University of Swat', category: 'Page', url: 'about.html', desc: 'History, vision, mission, Vice Chancellor message and campuses.', keywords: 'about history vision mission vc husnul amin' },
    { title: 'Main Campus (Charbagh) & Campuses', category: 'Campus', url: 'about.html#campuses', desc: 'Main Campus Charbagh, Women Campus, Hunerkada and Academic Blocks A, B, C.', keywords: 'campus charbagh women hunerkada gate location' },
    { title: 'Admissions Fall 2026 (Phase-II)', category: 'Admissions', url: 'admissions.html', desc: 'Undergraduate, MS/MPhil and PhD admissions, eligibility, fee structure and merit lists.', keywords: 'apply admission fall 2026 merit list fee scholarship bs ms phd' },
    { title: 'All Departments & Academic Blocks', category: 'Academics', url: 'departments.html', desc: 'Explore all teaching departments across Block A, Block B and Block C.', keywords: 'departments blocks geology chemistry botany zoology law education management' },
    { title: 'Department of Computer & Software Technology (DCST)', category: 'Department', url: 'dcst.html', desc: 'BS Computer Science, BS Software Engineering, BS AI, MS/PhD programs, faculty & labs.', keywords: 'dcst computer science software engineering artificial intelligence ai cs se block a' },
    { title: 'Research & Innovation (ORIC)', category: 'Research', url: 'research.html', desc: 'Research publications, funded projects, SUJRIS journal and research centers.', keywords: 'research oric publications papers sujris phd thesis innovation' },
    { title: 'News, Events & Announcements', category: 'News', url: 'news.html', desc: 'Latest notices, exam schedules, convocation, workshops and campus updates.', keywords: 'news events notice circular exam date sheet convocation' },
    { title: 'Downloads, Forms & Prospectus', category: 'Downloads', url: 'downloads.html', desc: 'Admission forms, prospectus, academic calendar, rules and scholarship forms.', keywords: 'download pdf form prospectus calendar rules challan' },
    { title: 'Contact & Administrative Offices', category: 'Contact', url: 'contact.html', desc: 'Registrar, Treasurer, Controller of Examinations, phone numbers and email.', keywords: 'contact phone email address registrar controller office hours' },
    { title: 'Administrative Offices Directory', category: 'Office', url: 'contact.html#offices', desc: 'Directory of university offices and working hours.', keywords: 'offices directory administration block' },
    { title: 'Developers & Competition Team', category: 'Page', url: 'developers.html', desc: 'DCST website redesign team and developers profile.', keywords: 'developers abid aftab bilal dcst team' },
    { title: 'Website Control Dashboard (CMS)', category: 'Dashboard', url: 'dashboard.html', desc: 'Visual page builder, drag-and-drop sections, media library, themes and search.', keywords: 'dashboard admin cms builder editor theme settings' },
    { title: 'CMS Student Portal (Online)', category: 'Portal', url: 'https://uswat.edu.pk/', desc: 'Official UoS CMS, SUJRIS, e-Office, Exam and M-Varsities portals.', keywords: 'cms portal sujris eoffice exam mvarsities login', external: true },
    { title: 'BS Computer Science / BS Artificial Intelligence', category: 'Program', url: 'dcst.html', desc: '4-year undergraduate computing programs offered in Academic Block A.', keywords: 'bs cs ai computing degree undergraduate block a' },
    { title: 'BS Software Engineering', category: 'Program', url: 'dcst.html', desc: '4-year undergraduate Software Engineering program at DCST.', keywords: 'bs se software engineering coding programming' },
    { title: 'Department of Law & Shariah', category: 'Department', url: 'departments.html', desc: 'LLB and Shariah studies in Academic Block B.', keywords: 'law shariah llb block b' },
    { title: 'Department of Management & Commerce', category: 'Department', url: 'departments.html', desc: 'BBA, MBA and Commerce programs in Academic Block B.', keywords: 'bba mba management commerce business block b' },
    { title: 'Department of Biotechnology & Microbiology', category: 'Department', url: 'departments.html', desc: 'Biotechnology, Genetics, Forensic and Microbiology in Academic Block C.', keywords: 'biotech genetics forensic microbiology biology block c' },
    { title: 'Campus Gallery & Facilities', category: 'Section', url: 'index.html#facilities', desc: 'Computing labs, serene natural campus, central library and student life.', keywords: 'gallery photos labs library facilities campus life' }
  ];

  function getSearchIndex() {
    var list = BASE_INDEX.slice();
    try {
      var customPages = JSON.parse(localStorage.getItem('uos_cms_pages') || '[]');
      if (Array.isArray(customPages)) {
        customPages.forEach(function (p) {
          if (p && p.title && p.slug) {
            list.push({
              title: p.title,
              category: 'Custom Page',
              url: 'page.html?slug=' + encodeURIComponent(p.slug),
              desc: p.description || ('Custom page: /' + p.slug),
              keywords: (p.slug + ' ' + (p.keywords || '') + ' ' + (p.title || '')).toLowerCase()
            });
          }
        });
      }
    } catch (e) {}

    // Also index visible section headings on current page
    var currentFile = (window.location.pathname.split('/').pop() || 'index.html') || 'index.html';
    document.querySelectorAll('main section[id], main section[aria-label], main section[aria-labelledby]').forEach(function (sec, idx) {
      if (sec.style.display === 'none') return;
      var h = sec.querySelector('h1, h2, h3');
      if (!h) return;
      var txt = h.textContent.trim();
      if (!txt) return;
      if (!sec.id) sec.id = 'section-' + idx;
      var exists = list.some(function (item) {
        return item.title.toLowerCase() === txt.toLowerCase();
      });
      if (!exists) {
        list.push({
          title: txt,
          category: 'On This Page',
          url: currentFile + '#' + sec.id,
          desc: 'Jump directly to "' + txt + '" section.',
          keywords: txt.toLowerCase()
        });
      }
    });
    return list;
  }

  // Fuzzy similarity helper (bounded Levenshtein / subsequence)
  function fuzzyMatchScore(needle, haystack) {
    if (!needle || !haystack) return 0;
    if (haystack === needle) return 100;
    if (haystack.indexOf(needle) === 0) return 75;
    if (haystack.indexOf(needle) !== -1) return 55;

    // Subsequence check (e.g. "dcst" or "adms")
    var ni = 0;
    for (var hi = 0; hi < haystack.length && ni < needle.length; hi++) {
      if (haystack[hi] === needle[ni]) ni++;
    }
    if (ni === needle.length && needle.length >= 3) {
      return Math.max(15, 38 - (haystack.length - needle.length) * 0.4);
    }

    // Typo tolerance on individual words (edit distance <= 2)
    var words = haystack.split(/\s+/);
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      if (Math.abs(word.length - needle.length) > 2) continue;
      if (levenshtein(needle, word) <= (needle.length >= 5 ? 2 : 1)) {
        return 30;
      }
    }
    return 0;
  }

  function levenshtein(a, b) {
    var m = a.length, n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    var dp = [];
    for (var i = 0; i <= m; i++) {
      dp[i] = [i];
      for (var j = 1; j <= n; j++) {
        dp[i][j] = i === 0 ? j : 0;
      }
    }
    for (var i2 = 1; i2 <= m; i2++) {
      for (var j2 = 1; j2 <= n; j2++) {
        var cost = a[i2 - 1] === b[j2 - 1] ? 0 : 1;
        dp[i2][j2] = Math.min(
          dp[i2 - 1][j2] + 1,
          dp[i2][j2 - 1] + 1,
          dp[i2 - 1][j2 - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  function searchItems(query) {
    var q = (query || '').trim().toLowerCase();
    var index = getSearchIndex();
    if (!q) return index.slice(0, 6);

    var tokens = q.split(/\s+/).filter(Boolean);
    var scored = [];

    index.forEach(function (item) {
      var titleL = item.title.toLowerCase();
      var descL = (item.desc || '').toLowerCase();
      var catL = (item.category || '').toLowerCase();
      var keyL = (item.keywords || '').toLowerCase();

      var score = 0;
      score += fuzzyMatchScore(q, titleL) * 1.6;
      score += fuzzyMatchScore(q, keyL) * 0.9;
      score += fuzzyMatchScore(q, catL) * 0.7;
      if (descL.indexOf(q) !== -1) score += 28;

      var allTokensMatched = true;
      tokens.forEach(function (tok) {
        var tScore = Math.max(
          fuzzyMatchScore(tok, titleL),
          fuzzyMatchScore(tok, keyL) * 0.85,
          descL.indexOf(tok) !== -1 ? 22 : 0,
          catL.indexOf(tok) !== -1 ? 18 : 0
        );
        if (tScore > 0) {
          score += tScore;
        } else {
          allTokensMatched = false;
        }
      });

      if (tokens.length > 1 && allTokensMatched) score += 35;

      if (score > 14) {
        scored.push({ item: item, score: score });
      }
    });

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    return scored.slice(0, 8).map(function (s) { return s.item; });
  }

  function highlightMatch(text, query) {
    var safe = text.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
    var q = (query || '').trim();
    if (!q) return safe;
    var tokens = q.split(/\s+/).filter(function (t) { return t.length >= 2; });
    if (!tokens.length) return safe;
    var escTokens = tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    var re = new RegExp('(' + escTokens.join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function initSearchBars() {
    var wraps = document.querySelectorAll('.uos-search-wrap');
    if (!wraps.length) return;

    wraps.forEach(function (wrap) {
      var input = wrap.querySelector('.uos-search-input');
      var dropdown = wrap.querySelector('.uos-search-dropdown');
      var clearBtn = wrap.querySelector('.uos-search-clear');
      if (!input || !dropdown) return;

      var activeIdx = -1;
      var currentResults = [];

      function renderResults(query) {
        currentResults = searchItems(query);
        activeIdx = -1;

        if (!currentResults.length) {
          dropdown.innerHTML = '<div class="uos-search-empty">No matching pages found for "<strong>' +
            query.replace(/</g, '&lt;') + '</strong>". Try keywords like <em>Admissions, DCST, Research, Downloads</em>.</div>';
          dropdown.hidden = false;
          return;
        }

        var headerText = query.trim() ? 'Search Results (' + currentResults.length + ')' : 'Quick Suggestions';
        var html = '<div class="uos-search-head">' + headerText + '</div>';
        currentResults.forEach(function (res, i) {
          var targetAttr = res.external ? ' target="_blank" rel="noopener"' : '';
          html += '<a class="uos-search-item" data-idx="' + i + '" href="' + res.url + '"' + targetAttr + '>' +
            '<div class="uos-search-item-top">' +
              '<span class="uos-search-title">' + highlightMatch(res.title, query) + '</span>' +
              '<span class="uos-search-cat">' + res.category + '</span>' +
            '</div>' +
            '<div class="uos-search-desc">' + highlightMatch(res.desc || '', query) + '</div>' +
          '</a>';
        });
        dropdown.innerHTML = html;
        dropdown.hidden = false;
      }

      input.addEventListener('focus', function () {
        renderResults(input.value);
      });

      input.addEventListener('input', function () {
        if (clearBtn) clearBtn.hidden = !input.value.length;
        renderResults(input.value);
      });

      input.addEventListener('keydown', function (e) {
        var items = dropdown.querySelectorAll('.uos-search-item');
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (dropdown.hidden) renderResults(input.value);
          activeIdx = Math.min(activeIdx + 1, items.length - 1);
          updateActive(items);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeIdx = Math.max(activeIdx - 1, 0);
          updateActive(items);
        } else if (e.key === 'Enter') {
          if (!dropdown.hidden && items.length) {
            e.preventDefault();
            var target = items[activeIdx >= 0 ? activeIdx : 0];
            if (target) target.click();
          }
        } else if (e.key === 'Escape') {
          dropdown.hidden = true;
          input.blur();
        }
      });

      function updateActive(items) {
        items.forEach(function (el, idx) {
          el.classList.toggle('is-active', idx === activeIdx);
          if (idx === activeIdx) el.scrollIntoView({ block: 'nearest' });
        });
      }

      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          input.value = '';
          clearBtn.hidden = true;
          renderResults('');
          input.focus();
        });
      }

      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) {
          dropdown.hidden = true;
        }
      });
    });

    // Press "/" anywhere (outside inputs) to focus search bar
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) {
        var firstInput = document.querySelector('.uos-search-input');
        if (firstInput) {
          e.preventDefault();
          firstInput.focus();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSearchBars);
  } else {
    initSearchBars();
  }

  window.UOS_SEARCH = { search: searchItems };
})();
