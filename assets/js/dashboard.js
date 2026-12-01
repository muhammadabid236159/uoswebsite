/* University of Swat - Visual Studio & CMS Dashboard Logic */
(function () {
  'use strict';

  var CMS = window.UOS_CMS || {};
  var SECTIONS_KEY = CMS.SECTIONS_KEY || 'uos_cms_sections_v1';
  var THEME_KEY = CMS.THEME_KEY || 'uos_cms_theme_v1';
  var SAVED_THEMES_KEY = 'uos_cms_saved_themes_v1';
  var PAGES_KEY = CMS.PAGES_KEY || 'uos_cms_pages';

  var previewIframe = document.getElementById('previewIframe');
  var previewShell = document.getElementById('previewShell');
  var sectionsList = document.getElementById('sectionsList');
  var toastEl = document.getElementById('studioToast');

  var sections = [];
  var selectedTarget = null;
  var dragIdx = null;

  var DEFAULT_THEMES = [
    { name: 'UoS Classic Green', mode: 'light', primary: '#0F4D24', gold: '#FACC15', bg: '#FFFFFF', text: '#0F172A', font: 'Inter', fontSize: 16, lineHeight: 1.5 },
    { name: 'Midnight Emerald (Dark)', mode: 'dark', primary: '#16A34A', gold: '#FACC15', bg: '#0B110E', text: '#E5ECE8', font: 'Inter', fontSize: 16, lineHeight: 1.5 },
    { name: 'Royal Gold Academic', mode: 'light', primary: '#143D29', gold: '#D97706', bg: '#FAF8F3', text: '#1C241E', font: 'Cinzel', fontSize: 16, lineHeight: 1.55 },
    { name: 'Modern Slate', mode: 'light', primary: '#0F766E', gold: '#F59E0B', bg: '#F8FAFC', text: '#0F172A', font: 'Plus Jakarta Sans', fontSize: 16, lineHeight: 1.5 }
  ];

  var TEMPLATES = {
    hero: {
      label: 'Custom Hero Banner',
      html: '<section class="section" style="background:linear-gradient(135deg,#052e16,#0f4d24);color:#fff;padding:72px 0;"><div class="container"><span class="eyebrow" style="color:#facc15;">Featured Announcement</span><h2 class="display-5 fw-bold mb-3">Empowering Future Leaders in Swat</h2><p class="lead mb-4" style="max-width:620px;color:#dcebdd;">Discover quality higher education, modern research laboratories, and vibrant campus life.</p><a class="btn btn-gold" href="admissions.html">Apply for Fall 2026</a></div></section>'
    },
    gallery: {
      label: 'Custom Photo Gallery',
      html: '<section class="campus-gallery"><div class="wrap"><div class="section-heading"><div><p class="eyebrow">Gallery</p><h2>Campus Highlights</h2></div><p>Moments from University of Swat.</p></div><div class="campus-gallery-grid"><figure class="campus-photo campus-photo-main"><img src="assets/img/main-campus.jpg" alt="Main Campus"><figcaption><strong>Main Campus</strong><span>Charbagh, Swat</span></figcaption></figure><figure class="campus-photo"><img src="assets/img/block-a-drone-clean.jpg" alt="Block A"><figcaption><strong>Academic Block A</strong><span>DCST &amp; Sciences</span></figcaption></figure><figure class="campus-photo"><img src="assets/img/allied-health.jpg" alt="Walkways"><figcaption><strong>Green Campus</strong><span>Student Life</span></figcaption></figure></div></div></section>'
    },
    testimonials: {
      label: 'Testimonials Block',
      html: '<section class="section section-alt"><div class="container"><span class="eyebrow">Voices</span><h2 class="section-title mb-4">What Students Say</h2><div class="row g-4"><div class="col-md-4"><div class="card-soft p-4 h-100"><p>"DCST labs and faculty mentorship helped me build real-world AI projects."</p><strong>Muhammad Abid</strong><div class="text-secondary small">BS Computer Science</div></div></div><div class="col-md-4"><div class="card-soft p-4 h-100"><p>"Peaceful mountain environment with modern academic facilities."</p><strong>Aftab Ahmad</strong><div class="text-secondary small">BS Software Engineering</div></div></div><div class="col-md-4"><div class="card-soft p-4 h-100"><p>"Active research culture and supportive student community."</p><strong>Muhammad Bilal</strong><div class="text-secondary small">BS Artificial Intelligence</div></div></div></div></div></section>'
    },
    pricing: {
      label: 'Fee & Programs Block',
      html: '<section class="section"><div class="container"><span class="eyebrow">Programs</span><h2 class="section-title mb-4">Degree Programs Overview</h2><div class="row g-4"><div class="col-md-4"><div class="card-soft p-4 h-100"><h3>BS Programs</h3><p class="display-6 fw-bold" style="color:var(--g)">4 Years</p><p class="text-secondary">8 Semesters · Morning &amp; Self-Support</p><a class="btn btn-green btn-sm" href="admissions.html">View Details</a></div></div><div class="col-md-4"><div class="card-soft p-4 h-100"><h3>MS / MPhil</h3><p class="display-6 fw-bold" style="color:var(--g)">2 Years</p><p class="text-secondary">Coursework + Thesis Research</p><a class="btn btn-green btn-sm" href="admissions.html">View Details</a></div></div><div class="col-md-4"><div class="card-soft p-4 h-100"><h3>PhD Programs</h3><p class="display-6 fw-bold" style="color:var(--g)">3+ Years</p><p class="text-secondary">HEC Approved Supervisors</p><a class="btn btn-green btn-sm" href="research.html">Explore Research</a></div></div></div></div></section>'
    },
    cta: {
      label: 'Call to Action Banner',
      html: '<section class="band-maroon py-5"><div class="container d-flex flex-wrap justify-content-between align-items-center gap-3"><div><h2 class="h3 fw-bold text-white mb-1">Admissions Open for Fall 2026</h2><p class="mb-0" style="color:#fde68a;">Submit your online application before the closing date.</p></div><a class="btn btn-gold" href="admissions.html">Apply Now</a></div></section>'
    },
    video: {
      label: 'Embedded Video Section',
      html: '<section class="section section-alt"><div class="container"><span class="eyebrow">Campus Tour</span><h2 class="section-title mb-3">Watch University of Swat</h2><div class="ratio ratio-16x9 rounded-4 overflow-hidden shadow"><iframe src="https://www.youtube.com/embed/kiJp9k_xFp0?rel=0" title="Campus Video" allowfullscreen></iframe></div></div></section>'
    }
  };

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.style.display = 'none'; }, 2400);
  }

  function refreshPreview() {
    if (previewIframe && previewIframe.contentWindow) {
      previewIframe.contentWindow.location.reload();
    }
  }

  function applyOrderToPreviewInstant(movedId) {
    try {
      var doc = previewIframe.contentDocument;
      if (!doc) return false;
      var main = doc.getElementById('main');
      if (!main) return false;
      sections.forEach(function (cfg) {
        var el = main.querySelector('section[data-cms-id="' + cfg.id + '"]');
        if (el) {
          main.appendChild(el);
          el.style.display = cfg.visible === false ? 'none' : '';
          el.classList.toggle('cms-hide-desktop', !!cfg.hideDesktop);
          el.classList.toggle('cms-hide-tablet', !!cfg.hideTablet);
          el.classList.toggle('cms-hide-mobile', !!cfg.hideMobile);
        }
      });
      if (movedId) {
        var movedEl = main.querySelector('section[data-cms-id="' + movedId + '"]');
        if (movedEl) movedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function saveSections(instantMovedId) {
    localStorage.setItem(SECTIONS_KEY, JSON.stringify(sections));
    if (!instantMovedId || !applyOrderToPreviewInstant(instantMovedId)) {
      refreshPreview();
    }
  }

  // --- Tabs & Viewports ---
  document.querySelectorAll('.studio-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.studio-tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.studio-pane').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      var pane = document.getElementById('pane-' + tab.getAttribute('data-tab'));
      if (pane) pane.classList.add('active');
    });
  });

  document.querySelectorAll('.vp-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.vp-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var vp = btn.getAttribute('data-vp');
      previewShell.classList.remove('vp-tablet', 'vp-mobile');
      if (vp === 'tablet') previewShell.classList.add('vp-tablet');
      if (vp === 'mobile') previewShell.classList.add('vp-mobile');
    });
  });

  document.getElementById('btnRefreshPreview').addEventListener('click', refreshPreview);

  // --- Sections Discovery & Drag/Drop ---
  function syncSectionsFromIframe() {
    try {
      var doc = previewIframe.contentDocument;
      if (!doc) return;
      var main = doc.getElementById('main');
      if (!main) return;
      var domSecs = Array.prototype.slice.call(main.children).filter(function (el) {
        return el.tagName === 'SECTION';
      });
      var savedRaw = localStorage.getItem(SECTIONS_KEY);
      if (savedRaw) {
        sections = JSON.parse(savedRaw);
        // Ensure any new DOM sections are appended
        domSecs.forEach(function (el, idx) {
          var id = el.getAttribute('data-cms-id') || ('sec-' + idx);
          if (!sections.some(function (s) { return s.id === id; })) {
            sections.push({
              id: id,
              label: el.getAttribute('data-cms-label') || ('Section ' + (idx + 1)),
              visible: true,
              hideDesktop: false,
              hideTablet: false,
              hideMobile: false,
              animation: 'none',
              overrides: {}
            });
          }
        });
      } else {
        sections = domSecs.map(function (el, idx) {
          return {
            id: el.getAttribute('data-cms-id') || ('sec-' + idx),
            label: el.getAttribute('data-cms-label') || ('Section ' + (idx + 1)),
            visible: true,
            hideDesktop: false,
            hideTablet: false,
            hideMobile: false,
            animation: 'none',
            overrides: {}
          };
        });
        localStorage.setItem(SECTIONS_KEY, JSON.stringify(sections));
      }
      renderSectionsList();
    } catch (e) {}
  }

  previewIframe.addEventListener('load', function () {
    setTimeout(syncSectionsFromIframe, 150);
  });

  function renderSectionsList() {
    sectionsList.innerHTML = '';
    sections.forEach(function (sec, idx) {
      var item = document.createElement('div');
      item.className = 'section-item';
      item.dataset.idx = idx;

      item.innerHTML =
        '<div class="section-item-top">' +
          '<div class="d-flex align-items-center gap-2 min-w-0">' +
            '<span class="drag-handle" title="Drag to reorder">⋮⋮</span>' +
            '<span class="section-item-title">' + sec.label + '</span>' +
          '</div>' +
          '<div class="section-item-controls">' +
            '<button type="button" class="mini-btn" data-act="up" title="Move Up">↑</button>' +
            '<button type="button" class="mini-btn" data-act="down" title="Move Down">↓</button>' +
            '<button type="button" class="mini-btn ' + (sec.visible === false ? 'is-off' : '') + '" data-act="vis">' + (sec.visible === false ? 'Hidden' : 'Shown') + '</button>' +
            (sec.isCustom ? '<button type="button" class="mini-btn text-danger" data-act="del">✕</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="section-item-meta">' +
          '<div>' +
            '<button type="button" class="mini-btn ' + (sec.hideDesktop ? 'is-off' : '') + '" data-act="hd" title="Desktop visibility">D</button> ' +
            '<button type="button" class="mini-btn ' + (sec.hideTablet ? 'is-off' : '') + '" data-act="ht" title="Tablet visibility">T</button> ' +
            '<button type="button" class="mini-btn ' + (sec.hideMobile ? 'is-off' : '') + '" data-act="hm" title="Mobile visibility">M</button>' +
          '</div>' +
          '<select class="mini-btn" data-act="anim">' +
            '<option value="none"' + (sec.animation === 'none' ? ' selected' : '') + '>No Anim</option>' +
            '<option value="fade-up"' + (sec.animation === 'fade-up' ? ' selected' : '') + '>Fade Up</option>' +
            '<option value="fade-in"' + (sec.animation === 'fade-in' ? ' selected' : '') + '>Fade In</option>' +
            '<option value="slide-left"' + (sec.animation === 'slide-left' ? ' selected' : '') + '>Slide Left</option>' +
            '<option value="zoom-in"' + (sec.animation === 'zoom-in' ? ' selected' : '') + '>Zoom In</option>' +
          '</select>' +
        '</div>';

      // Smooth pointer-based drag & drop (works on mouse & touch, with live drop indicator)
      var handle = item.querySelector('.drag-handle');
      function startPointerDrag(e) {
        if (e.target.closest('button, select, input, a')) return;
        if (e.button && e.button !== 0) return;
        e.preventDefault();

        dragIdx = idx;
        var dropTargetIdx = idx;
        var dropBefore = true;
        item.classList.add('dragging');

        var ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = '⋮⋮ ' + sec.label;
        ghost.style.width = item.offsetWidth + 'px';
        ghost.style.left = (e.clientX - 24) + 'px';
        ghost.style.top = (e.clientY - 18) + 'px';
        document.body.appendChild(ghost);

        function clearIndicators() {
          sectionsList.querySelectorAll('.section-item').forEach(function (el) {
            el.classList.remove('drag-over-top', 'drag-over-bottom');
          });
        }

        function onMove(ev) {
          ghost.style.left = (ev.clientX - 24) + 'px';
          ghost.style.top = (ev.clientY - 18) + 'px';
          clearIndicators();

          var cards = Array.prototype.slice.call(sectionsList.querySelectorAll('.section-item'));
          for (var c = 0; c < cards.length; c++) {
            var rect = cards[c].getBoundingClientRect();
            if (ev.clientY >= rect.top - 6 && ev.clientY <= rect.bottom + 6) {
              dropTargetIdx = parseInt(cards[c].dataset.idx, 10);
              dropBefore = ev.clientY < (rect.top + rect.height / 2);
              if (dropTargetIdx !== dragIdx) {
                cards[c].classList.add(dropBefore ? 'drag-over-top' : 'drag-over-bottom');
              }
              break;
            }
          }
        }

        function onUp() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          item.classList.remove('dragging');
          clearIndicators();
          if (ghost.parentNode) ghost.parentNode.removeChild(ghost);

          if (dragIdx !== null && dropTargetIdx !== null && dropTargetIdx !== dragIdx) {
            var insertAt = dropBefore ? dropTargetIdx : dropTargetIdx + 1;
            if (dragIdx < insertAt) insertAt--;
            var moved = sections.splice(dragIdx, 1)[0];
            sections.splice(insertAt, 0, moved);
            renderSectionsList();
            saveSections(moved.id);
            showToast('Moved "' + moved.label + '"');
          }
          dragIdx = null;
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      }

      handle.addEventListener('pointerdown', startPointerDrag);
      item.querySelector('.section-item-title').addEventListener('pointerdown', startPointerDrag);

      item.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn || btn.tagName === 'SELECT') return;
        var act = btn.getAttribute('data-act');
        var instantId = null;
        if (act === 'up' && idx > 0) {
          var t = sections[idx - 1]; sections[idx - 1] = sections[idx]; sections[idx] = t;
          instantId = sec.id;
        } else if (act === 'down' && idx < sections.length - 1) {
          var t2 = sections[idx + 1]; sections[idx + 1] = sections[idx]; sections[idx] = t2;
          instantId = sec.id;
        } else if (act === 'vis') {
          sec.visible = sec.visible === false ? true : false;
          instantId = sec.id;
        } else if (act === 'hd') {
          sec.hideDesktop = !sec.hideDesktop;
          instantId = sec.id;
        } else if (act === 'ht') {
          sec.hideTablet = !sec.hideTablet;
          instantId = sec.id;
        } else if (act === 'hm') {
          sec.hideMobile = !sec.hideMobile;
          instantId = sec.id;
        } else if (act === 'del') {
          sections.splice(idx, 1);
        }
        renderSectionsList();
        saveSections(instantId);
      });

      var animSel = item.querySelector('select[data-act="anim"]');
      animSel.addEventListener('change', function () {
        sec.animation = animSel.value;
        saveSections();
        showToast('Animation updated');
      });

      sectionsList.appendChild(item);
    });
  }

  // Add Template Block
  document.querySelectorAll('.template-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-tpl');
      var tpl = TEMPLATES[key];
      if (!tpl) return;
      sections.push({
        id: 'custom-' + Date.now(),
        label: tpl.label,
        visible: true,
        hideDesktop: false,
        hideTablet: false,
        hideMobile: false,
        animation: 'fade-up',
        isCustom: true,
        customHtml: tpl.html,
        overrides: {}
      });
      renderSectionsList();
      saveSections();
      showToast(tpl.label + ' added!');
    });
  });

  // --- Visual Click-to-Edit Listener ---
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'UOS_CMS_SELECT') return;
    selectedTarget = e.data;

    // Switch to Editor tab
    document.querySelector('[data-tab="editor"]').click();
    document.getElementById('selectedElInfo').innerHTML =
      'Editing <strong>&lt;' + e.data.tag + '&gt;</strong> inside <em>' + e.data.sectionLabel + '</em>';
    document.getElementById('elementEditorForm').hidden = false;

    var richEl = document.getElementById('elRichEditor');
    var linkGroup = document.getElementById('elLinkGroup');
    var imgGroup = document.getElementById('elImageGroup');

    richEl.innerHTML = e.data.html || e.data.text || '';
    linkGroup.hidden = e.data.tag !== 'a';
    imgGroup.hidden = e.data.tag !== 'img';

    if (e.data.tag === 'a') {
      document.getElementById('elHrefInput').value = e.data.href || '';
    }
    if (e.data.tag === 'img') {
      document.getElementById('elSrcInput').value = e.data.src || '';
    }
  });

  // Rich Text Editor Commands
  document.querySelectorAll('[data-cmd]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.execCommand(btn.getAttribute('data-cmd'), false, btn.getAttribute('data-val') || null);
    });
  });

  document.getElementById('btnRteLink').addEventListener('click', function () {
    var url = prompt('Enter URL (e.g. https://... or admissions.html):');
    if (url) document.execCommand('createLink', false, url);
  });

  document.getElementById('btnRteVideo').addEventListener('click', function () {
    var url = prompt('Enter YouTube Video ID or Embed URL (e.g. kiJp9k_xFp0):');
    if (!url) return;
    var vidId = url.indexOf('http') !== -1 ? (url.split('v=')[1] || url.split('/').pop()).split('&')[0] : url;
    var embed = '<div class="ratio ratio-16x9 my-2"><iframe src="https://www.youtube.com/embed/' + vidId + '" allowfullscreen></iframe></div>';
    document.execCommand('insertHTML', false, embed);
  });

  document.getElementById('btnApplyElEdit').addEventListener('click', function () {
    if (!selectedTarget || !selectedTarget.elKey) return;
    var sec = sections.find(function (s) { return s.id === selectedTarget.sectionId; });
    if (!sec) return;
    sec.overrides = sec.overrides || {};
    var ov = sec.overrides[selectedTarget.elKey] || {};

    if (selectedTarget.tag === 'img') {
      ov.src = document.getElementById('elSrcInput').value.trim();
      if (selectedTarget._mediaId) ov.mediaId = selectedTarget._mediaId;
    } else {
      ov.html = document.getElementById('elRichEditor').innerHTML;
    }

    if (selectedTarget.tag === 'a') {
      ov.href = document.getElementById('elHrefInput').value.trim();
      ov.btnBg = document.getElementById('elBtnBg').value;
      ov.btnColor = document.getElementById('elBtnColor').value;
    }

    sec.overrides[selectedTarget.elKey] = ov;
    saveSections();
    showToast('Element updated!');
  });

  document.getElementById('btnPickFromMedia').addEventListener('click', function () {
    document.querySelector('[data-tab="media"]').click();
    showToast('Click "Use" on any image in Media Library');
  });

  document.getElementById('quickImgUpload').addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    compressImageFile(file, function (dataUrl, w, h, size) {
      var id = 'img-' + Date.now();
      CMS.saveMediaItem({ id: id, name: file.name, folder: 'General', dataUrl: dataUrl, width: w, height: h, size: size, createdAt: Date.now() }).then(function () {
        document.getElementById('elSrcInput').value = dataUrl;
        if (selectedTarget) selectedTarget._mediaId = id;
        renderMediaGrid();
        showToast('Image uploaded & compressed!');
      });
    });
  });

  // --- Custom Pages Manager ---
  document.querySelectorAll('[data-pcmd]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.execCommand(btn.getAttribute('data-pcmd'), false, btn.getAttribute('data-pval') || null);
    });
  });

  function renderPagesList() {
    var container = document.getElementById('customPagesList');
    var pages = [];
    try { pages = JSON.parse(localStorage.getItem(PAGES_KEY) || '[]'); } catch (e) {}
    if (!pages.length) {
      container.innerHTML = '<p style="font-size:0.78rem;color:var(--studio-muted);">No custom pages yet.</p>';
      return;
    }
    container.innerHTML = '';
    pages.forEach(function (p, i) {
      var div = document.createElement('div');
      div.className = 'section-item';
      div.innerHTML =
        '<div class="section-item-top">' +
          '<span class="section-item-title">' + p.title + ' <small style="color:var(--studio-muted)">/' + p.slug + '</small></span>' +
          '<div class="section-item-controls">' +
            '<a class="mini-btn text-decoration-none" href="page.html?slug=' + encodeURIComponent(p.slug) + '" target="_blank">Open</a>' +
            '<button type="button" class="mini-btn text-danger" data-delpage="' + i + '">✕</button>' +
          '</div>' +
        '</div>';
      div.querySelector('[data-delpage]').addEventListener('click', function () {
        pages.splice(i, 1);
        localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
        renderPagesList();
        showToast('Page deleted');
      });
      container.appendChild(div);
    });
  }

  document.getElementById('btnSaveNewPage').addEventListener('click', function () {
    var title = document.getElementById('newPageTitle').value.trim();
    var slug = document.getElementById('newPageSlug').value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    var desc = document.getElementById('newPageDesc').value.trim();
    var html = document.getElementById('newPageEditor').innerHTML;
    if (!title || !slug) {
      showToast('Enter both Page Title and URL Slug');
      return;
    }
    var pages = [];
    try { pages = JSON.parse(localStorage.getItem(PAGES_KEY) || '[]'); } catch (e) {}
    var existingIdx = pages.findIndex(function (p) { return p.slug === slug; });
    var pageObj = { id: 'page-' + Date.now(), title: title, slug: slug, description: desc, html: html, createdAt: Date.now() };
    if (existingIdx >= 0) pages[existingIdx] = pageObj;
    else pages.push(pageObj);
    localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
    renderPagesList();
    showToast('Page /' + slug + ' published! (Now searchable too)');
  });

  // --- Media Library (Auto-Compress + Crop + Folders) ---
  function compressImageFile(file, cb) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxW = 1400;
        var w = img.width;
        var h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        cb(dataUrl, w, h, Math.round((dataUrl.length * 3) / 4 / 1024));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  document.getElementById('mediaUploadInput').addEventListener('change', function (e) {
    var files = Array.prototype.slice.call(e.target.files || []);
    var folder = document.getElementById('mediaFolderSelect').value;
    files.forEach(function (file) {
      compressImageFile(file, function (dataUrl, w, h, sizeKb) {
        CMS.saveMediaItem({
          id: 'media-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          name: file.name,
          folder: folder,
          dataUrl: dataUrl,
          width: w,
          height: h,
          size: sizeKb,
          createdAt: Date.now()
        }).then(function () {
          renderMediaGrid();
          showToast(file.name + ' compressed (' + sizeKb + ' KB)');
        });
      });
    });
  });

  function renderMediaGrid() {
    var grid = document.getElementById('mediaGrid');
    var q = (document.getElementById('mediaSearchInput').value || '').toLowerCase();
    var folder = document.getElementById('mediaFilterFolder').value;

    CMS.getAllMedia().then(function (items) {
      var filtered = items.filter(function (it) {
        var matchQ = !q || (it.name || '').toLowerCase().indexOf(q) !== -1;
        var matchF = folder === 'all' || it.folder === folder;
        return matchQ && matchF;
      });
      if (!filtered.length) {
        grid.innerHTML = '<p class="text-muted small" style="grid-column:1/-1;">No images in library yet. Upload above!</p>';
        return;
      }
      grid.innerHTML = '';
      filtered.forEach(function (it) {
        var card = document.createElement('div');
        card.className = 'media-card';
        card.innerHTML =
          '<img src="' + it.dataUrl + '" alt="' + it.name + '">' +
          '<div class="media-card-info">' +
            '<div class="media-card-name">' + it.name + '</div>' +
            '<div style="color:var(--studio-muted);margin-bottom:4px;">' + it.folder + ' · ' + (it.size || '?') + ' KB</div>' +
            '<div class="d-flex gap-1">' +
              '<button type="button" class="mini-btn" data-use>Use</button>' +
              '<button type="button" class="mini-btn" data-crop>Crop</button>' +
              '<button type="button" class="mini-btn text-danger" data-del>✕</button>' +
            '</div>' +
          '</div>';
        card.querySelector('[data-use]').addEventListener('click', function () {
          if (selectedTarget && selectedTarget.tag === 'img') {
            document.getElementById('elSrcInput').value = it.dataUrl;
            selectedTarget._mediaId = it.id;
            document.querySelector('[data-tab="editor"]').click();
            showToast('Selected! Click "Apply Element Changes"');
          } else {
            navigator.clipboard && navigator.clipboard.writeText(it.dataUrl);
            showToast('Click an image in Preview first, then click Use');
          }
        });
        card.querySelector('[data-crop]').addEventListener('click', function () {
          openCropModal(it);
        });
        card.querySelector('[data-del]').addEventListener('click', function () {
          CMS.deleteMediaItem(it.id).then(renderMediaGrid);
        });
        grid.appendChild(card);
      });
    });
  }

  document.getElementById('mediaSearchInput').addEventListener('input', renderMediaGrid);
  document.getElementById('mediaFilterFolder').addEventListener('change', renderMediaGrid);

  // Interactive Canvas Cropper
  var cropModal = document.getElementById('cropModal');
  var cropCanvas = document.getElementById('cropCanvas');
  var cropCtx = cropCanvas.getContext('2d');
  var cropItem = null, cropImg = null, cropRect = null, isDraggingCrop = false, startX = 0, startY = 0;

  function openCropModal(item) {
    cropItem = item;
    cropImg = new Image();
    cropImg.onload = function () {
      cropCanvas.width = cropImg.width;
      cropCanvas.height = cropImg.height;
      cropRect = { x: 0, y: 0, w: cropImg.width, h: cropImg.height };
      drawCrop();
      cropModal.classList.add('open');
    };
    cropImg.src = item.dataUrl;
  }

  function drawCrop() {
    cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    cropCtx.drawImage(cropImg, 0, 0);
    if (cropRect) {
      cropCtx.strokeStyle = '#facc15';
      cropCtx.lineWidth = Math.max(3, cropCanvas.width / 180);
      cropCtx.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    }
  }

  cropCanvas.addEventListener('mousedown', function (e) {
    var rect = cropCanvas.getBoundingClientRect();
    var scaleX = cropCanvas.width / rect.width;
    var scaleY = cropCanvas.height / rect.height;
    startX = (e.clientX - rect.left) * scaleX;
    startY = (e.clientY - rect.top) * scaleY;
    isDraggingCrop = true;
  });

  cropCanvas.addEventListener('mousemove', function (e) {
    if (!isDraggingCrop) return;
    var rect = cropCanvas.getBoundingClientRect();
    var scaleX = cropCanvas.width / rect.width;
    var scaleY = cropCanvas.height / rect.height;
    var curX = (e.clientX - rect.left) * scaleX;
    var curY = (e.clientY - rect.top) * scaleY;
    cropRect = {
      x: Math.min(startX, curX),
      y: Math.min(startY, curY),
      w: Math.max(20, Math.abs(curX - startX)),
      h: Math.max(20, Math.abs(curY - startY))
    };
    drawCrop();
  });

  window.addEventListener('mouseup', function () { isDraggingCrop = false; });

  document.querySelectorAll('[data-aspect]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!cropImg) return;
      var asp = btn.getAttribute('data-aspect');
      var w = cropImg.width * 0.8;
      var h = cropImg.height * 0.8;
      if (asp === '16:9') h = w * 9 / 16;
      else if (asp === '4:3') h = w * 3 / 4;
      else if (asp === '1:1') h = w = Math.min(w, h);
      cropRect = { x: (cropImg.width - w) / 2, y: (cropImg.height - h) / 2, w: w, h: h };
      drawCrop();
    });
  });

  document.getElementById('btnSaveCrop').addEventListener('click', function () {
    if (!cropItem || !cropRect) return;
    var out = document.createElement('canvas');
    out.width = Math.round(cropRect.w);
    out.height = Math.round(cropRect.h);
    out.getContext('2d').drawImage(cropImg, cropRect.x, cropRect.y, cropRect.w, cropRect.h, 0, 0, out.width, out.height);
    cropItem.dataUrl = out.toDataURL('image/jpeg', 0.84);
    cropItem.width = out.width;
    cropItem.height = out.height;
    cropItem.size = Math.round((cropItem.dataUrl.length * 3) / 4 / 1024);
    CMS.saveMediaItem(cropItem).then(function () {
      cropModal.classList.remove('open');
      renderMediaGrid();
      refreshPreview();
      showToast('Cropped image saved!');
    });
  });

  document.getElementById('btnCloseCrop').addEventListener('click', function () {
    cropModal.classList.remove('open');
  });

  // --- Design & Themes ---
  function getCurrentThemeObj() {
    var cur = {};
    try { cur = JSON.parse(localStorage.getItem(THEME_KEY) || '{}'); } catch (e) {}
    return {
      mode: cur.mode || 'light',
      primary: document.getElementById('themePrimary').value,
      gold: document.getElementById('themeGold').value,
      bg: document.getElementById('themeBg').value,
      text: document.getElementById('themeText').value,
      font: document.getElementById('themeFont').value,
      fontSize: parseInt(document.getElementById('themeFontSize').value, 10),
      lineHeight: parseFloat(document.getElementById('themeLineHeight').value)
    };
  }

  function loadThemeInputs(t) {
    if (!t) return;
    if (t.primary) document.getElementById('themePrimary').value = t.primary;
    if (t.gold) document.getElementById('themeGold').value = t.gold;
    if (t.bg) document.getElementById('themeBg').value = t.bg;
    if (t.text) document.getElementById('themeText').value = t.text;
    if (t.font) document.getElementById('themeFont').value = t.font;
    if (t.fontSize) {
      document.getElementById('themeFontSize').value = t.fontSize;
      document.getElementById('fontSizeVal').textContent = t.fontSize + 'px';
    }
    if (t.lineHeight) {
      document.getElementById('themeLineHeight').value = t.lineHeight;
      document.getElementById('lineHeightVal').textContent = t.lineHeight;
    }
  }

  document.getElementById('themeFontSize').addEventListener('input', function (e) {
    document.getElementById('fontSizeVal').textContent = e.target.value + 'px';
  });
  document.getElementById('themeLineHeight').addEventListener('input', function (e) {
    document.getElementById('lineHeightVal').textContent = e.target.value;
  });

  document.getElementById('btnApplyTheme').addEventListener('click', function () {
    var t = getCurrentThemeObj();
    localStorage.setItem(THEME_KEY, JSON.stringify(t));
    refreshPreview();
    showToast('Theme applied!');
  });

  document.getElementById('btnToggleDark').addEventListener('click', function () {
    var t = getCurrentThemeObj();
    t.mode = t.mode === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, JSON.stringify(t));
    refreshPreview();
    showToast('Switched to ' + t.mode + ' mode');
  });

  function renderSavedThemes() {
    var list = document.getElementById('savedThemesList');
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(SAVED_THEMES_KEY) || 'null'); } catch (e) {}
    if (!Array.isArray(saved)) {
      saved = DEFAULT_THEMES.slice();
      localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(saved));
    }
    list.innerHTML = '';
    saved.forEach(function (th) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-btn';
      btn.textContent = th.name;
      btn.addEventListener('click', function () {
        loadThemeInputs(th);
        localStorage.setItem(THEME_KEY, JSON.stringify(th));
        refreshPreview();
        showToast('Applied theme: ' + th.name);
      });
      list.appendChild(btn);
    });
  }

  document.getElementById('btnSaveTheme').addEventListener('click', function () {
    var name = document.getElementById('newThemeName').value.trim();
    if (!name) return;
    var t = getCurrentThemeObj();
    t.name = name;
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(SAVED_THEMES_KEY) || '[]'); } catch (e) {}
    saved.push(t);
    localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(saved));
    document.getElementById('newThemeName').value = '';
    renderSavedThemes();
    showToast('Theme "' + name + '" saved!');
  });

  // --- Export / Import / Reset ---
  document.getElementById('btnExportHtml').addEventListener('click', function () {
    try {
      var doc = previewIframe.contentDocument;
      if (!doc) return;
      var clone = doc.documentElement.cloneNode(true);
      clone.classList.remove('uos-visual-edit-mode');
      clone.querySelectorAll('.uos-cms-selected').forEach(function (el) { el.classList.remove('uos-cms-selected'); });
      var html = '<!doctype html>\n' + clone.outerHTML;
      downloadFile('index.html', html, 'text/html');
      showToast('Exported updated index.html!');
    } catch (e) {
      showToast('Could not export HTML');
    }
  });

  document.getElementById('btnExportJson').addEventListener('click', function () {
    var backup = {
      sections: sections,
      theme: JSON.parse(localStorage.getItem(THEME_KEY) || '{}'),
      pages: JSON.parse(localStorage.getItem(PAGES_KEY) || '[]'),
      savedThemes: JSON.parse(localStorage.getItem(SAVED_THEMES_KEY) || '[]')
    };
    downloadFile('uos-cms-backup.json', JSON.stringify(backup, null, 2), 'application/json');
    showToast('Backup JSON downloaded!');
  });

  document.getElementById('importJsonInput').addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(r.result);
        if (data.sections) localStorage.setItem(SECTIONS_KEY, JSON.stringify(data.sections));
        if (data.theme) localStorage.setItem(THEME_KEY, JSON.stringify(data.theme));
        if (data.pages) localStorage.setItem(PAGES_KEY, JSON.stringify(data.pages));
        if (data.savedThemes) localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(data.savedThemes));
        window.location.reload();
      } catch (err) {
        showToast('Invalid backup JSON');
      }
    };
    r.readAsText(file);
  });

  document.getElementById('btnResetAll').addEventListener('click', function () {
    if (!confirm('Reset all visual edits, theme settings, and section order to default?')) return;
    localStorage.removeItem(SECTIONS_KEY);
    localStorage.removeItem(THEME_KEY);
    window.location.reload();
  });

  function downloadFile(name, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // Init
  try {
    var existingTheme = JSON.parse(localStorage.getItem(THEME_KEY) || 'null');
    if (existingTheme) loadThemeInputs(existingTheme);
  } catch (e) {}
  renderSavedThemes();
  renderPagesList();
  renderMediaGrid();
})();
