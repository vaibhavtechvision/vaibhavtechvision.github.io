// Vaibhav Tech Vision - shared menu behaviour
// One "Menu" button reveals the whole menu; section buttons open their
// submenus. Escape closes, and leaving a menu with Tab closes it too.
(function () {
  var toggles = document.querySelectorAll('.menu-toggle, .submenu-toggle');
  toggles.forEach(function (toggle) {
    var submenu = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!submenu) return;

    function open() {
      submenu.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
    }
    function close() {
      submenu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    toggle.addEventListener('click', function () {
      if (isOpen()) { close(); } else { open(); }
    });

    toggle.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        close();
        toggle.focus();
      }
      if (event.key === 'ArrowDown' && !isOpen()) {
        event.preventDefault();
        open();
        var first = submenu.querySelector('a, button');
        if (first) first.focus();
      }
    });

    submenu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        close();
        toggle.focus();
      }
    });

    // Close when focus leaves the menu this button owns
    var wrapper = toggle.closest('li') || toggle.closest('nav');
    wrapper.addEventListener('focusout', function (event) {
      if (!wrapper.contains(event.relatedTarget)) close();
    });

    // Close when clicking anywhere else
    document.addEventListener('click', function (event) {
      if (isOpen() && !wrapper.contains(event.target)) close();
    });
  });
})();

// Tool page sections: every tool starts closed and opens from its heading
// button. Jump links to a section open it first.
(function () {
  var buttons = document.querySelectorAll('.tool-toggle');
  if (!buttons.length) return;
  buttons.forEach(function (button) {
    var body = document.getElementById(button.getAttribute('aria-controls'));
    if (!body) return;
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      body.hidden = open;
    });
  });
  function openForHash() {
    if (!location.hash) return;
    var target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    var section = target.closest('.tool-section');
    if (!section) return;
    var button = section.querySelector('.tool-toggle');
    if (button && button.getAttribute('aria-expanded') !== 'true') {
      button.setAttribute('aria-expanded', 'true');
      var body = document.getElementById(button.getAttribute('aria-controls'));
      if (body) body.hidden = false;
    }
  }
  window.addEventListener('hashchange', openForHash);
  openForHash();
})();

// All Tools page: a search box above the category tabs. Typing filters the
// tool cards by name and description, and works together with the tabs.
(function () {
  var tabsGroup = document.querySelector('.tool-tabs');
  var status = document.getElementById('tool-tab-status');
  var cards = document.querySelectorAll('.tool-card');
  if (!tabsGroup || !cards.length) return;

  var style = document.createElement('style');
  style.textContent =
    '.tool-search{margin:1em 0}' +
    '.tool-search label{display:block;font-weight:bold;margin-bottom:0.3em}' +
    '.tool-search input{font-size:1.1em;padding:0.6em 0.8em;width:100%;max-width:26em;border:2px solid #1a4f8a;border-radius:6px;color:#1a4f8a;background:#ffffff}' +
    '.tool-search input:focus-visible{outline:3px solid #ff9800;outline-offset:2px}' +
    '.tool-search button{font-size:1em;padding:0.6em 1.2em;margin-left:0.5em;border:2px solid #1a4f8a;background:#ffffff;color:#1a4f8a;border-radius:6px;cursor:pointer}' +
    '.tool-search button:focus-visible{outline:3px solid #ff9800;outline-offset:2px}';
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.className = 'tool-search';
  var label = document.createElement('label');
  label.setAttribute('for', 'tool-search');
  label.textContent = 'Search tools';
  var input = document.createElement('input');
  input.type = 'search';
  input.id = 'tool-search';
  input.placeholder = 'Type a tool name, for example PDF';
  input.autocomplete = 'off';
  input.spellcheck = false;
  var clearButton = document.createElement('button');
  clearButton.type = 'button';
  clearButton.id = 'tool-search-clear';
  clearButton.textContent = 'Clear search';
  wrap.appendChild(label);
  wrap.appendChild(input);
  wrap.appendChild(clearButton);
  tabsGroup.parentNode.insertBefore(wrap, tabsGroup);

  function activeCategory() {
    var pressed = tabsGroup.querySelector('.tool-tab[aria-pressed="true"]');
    return pressed ? pressed.getAttribute('data-cat') : 'all';
  }

  function applyFilter() {
    var query = input.value.trim().toLowerCase();
    var cat = activeCategory();
    var shown = 0;
    cards.forEach(function (card) {
      var okCat = (cat === 'all' || card.getAttribute('data-cat') === cat);
      var text = (card.textContent || '').toLowerCase();
      var okQuery = (!query || text.indexOf(query) !== -1);
      var ok = okCat && okQuery;
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (!status) return;
    if (query) {
      status.textContent = shown + ' of ' + cards.length + ' tools match "' + input.value.trim() + '".';
    } else {
      status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' tools.';
    }
  }

  // Re-apply the combined filter after a category tab does its own filtering.
  tabsGroup.addEventListener('click', function () {
    setTimeout(applyFilter, 0);
  });

  input.addEventListener('input', applyFilter);
  clearButton.addEventListener('click', function () {
    input.value = '';
    applyFilter();
    input.focus();
  });
})();
