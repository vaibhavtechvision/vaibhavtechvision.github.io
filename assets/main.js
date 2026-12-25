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

// Language selector: a "Language" menu at the top of every page, next to the
// Menu button. Picking a language translates the whole page through Google
// Translate, and "Original English" switches back. The choice is remembered
// with a cookie, so every page opens in the chosen language.
(function () {
  var nav = document.querySelector('header .main-nav');
  if (!nav) return;

  var LANGUAGES = [
    ['en', 'Original English'],
    ['hi', 'हिन्दी (Hindi)'],
    ['as', 'অসমীয়া (Assamese)'],
    ['bn', 'বাংলা (Bengali)'],
    ['bho', 'भोजपुरी (Bhojpuri)'],
    ['doi', 'डोगरी (Dogri)'],
    ['gu', 'ગુજરાતી (Gujarati)'],
    ['kn', 'ಕನ್ನಡ (Kannada)'],
    ['ks', 'کٲشُر (Kashmiri)'],
    ['gom', 'कोंकणी (Konkani)'],
    ['mai', 'मैथिली (Maithili)'],
    ['ml', 'മലയാളം (Malayalam)'],
    ['mni-Mtei', 'ꯃꯤꯇꯩꯂꯣꯟ (Meiteilon)'],
    ['mr', 'मराठी (Marathi)'],
    ['ne', 'नेपाली (Nepali)'],
    ['or', 'ଓଡ଼ିଆ (Odia)'],
    ['pa', 'ਪੰਜਾਬੀ (Punjabi)'],
    ['sa', 'संस्कृतम् (Sanskrit)'],
    ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ (Santali)'],
    ['sd', 'سنڌي (Sindhi)'],
    ['ta', 'தமிழ் (Tamil)'],
    ['te', 'తెలుగు (Telugu)'],
    ['ur', 'اردو (Urdu)'],
    ['af', 'Afrikaans'],
    ['sq', 'Albanian'],
    ['am', 'Amharic'],
    ['ar', 'Arabic'],
    ['hy', 'Armenian'],
    ['az', 'Azerbaijani'],
    ['eu', 'Basque'],
    ['be', 'Belarusian'],
    ['bs', 'Bosnian'],
    ['bg', 'Bulgarian'],
    ['ca', 'Catalan'],
    ['ceb', 'Cebuano'],
    ['ny', 'Chichewa'],
    ['zh-CN', 'Chinese (Simplified)'],
    ['zh-TW', 'Chinese (Traditional)'],
    ['co', 'Corsican'],
    ['hr', 'Croatian'],
    ['cs', 'Czech'],
    ['da', 'Danish'],
    ['nl', 'Dutch'],
    ['eo', 'Esperanto'],
    ['et', 'Estonian'],
    ['tl', 'Filipino'],
    ['fi', 'Finnish'],
    ['fr', 'French'],
    ['fy', 'Frisian'],
    ['gl', 'Galician'],
    ['ka', 'Georgian'],
    ['de', 'German'],
    ['el', 'Greek'],
    ['ht', 'Haitian Creole'],
    ['ha', 'Hausa'],
    ['haw', 'Hawaiian'],
    ['iw', 'Hebrew'],
    ['hmn', 'Hmong'],
    ['hu', 'Hungarian'],
    ['is', 'Icelandic'],
    ['ig', 'Igbo'],
    ['id', 'Indonesian'],
    ['ga', 'Irish'],
    ['it', 'Italian'],
    ['ja', 'Japanese'],
    ['jw', 'Javanese'],
    ['kk', 'Kazakh'],
    ['km', 'Khmer'],
    ['rw', 'Kinyarwanda'],
    ['ko', 'Korean'],
    ['ku', 'Kurdish'],
    ['ky', 'Kyrgyz'],
    ['lo', 'Lao'],
    ['la', 'Latin'],
    ['lv', 'Latvian'],
    ['lt', 'Lithuanian'],
    ['lb', 'Luxembourgish'],
    ['mk', 'Macedonian'],
    ['mg', 'Malagasy'],
    ['ms', 'Malay'],
    ['mt', 'Maltese'],
    ['mi', 'Maori'],
    ['mn', 'Mongolian'],
    ['my', 'Myanmar'],
    ['no', 'Norwegian'],
    ['ps', 'Pashto'],
    ['fa', 'Persian'],
    ['pl', 'Polish'],
    ['pt', 'Portuguese'],
    ['ro', 'Romanian'],
    ['ru', 'Russian'],
    ['sm', 'Samoan'],
    ['gd', 'Scots Gaelic'],
    ['sr', 'Serbian'],
    ['st', 'Sesotho'],
    ['sn', 'Shona'],
    ['si', 'Sinhala'],
    ['sk', 'Slovak'],
    ['sl', 'Slovenian'],
    ['so', 'Somali'],
    ['es', 'Spanish'],
    ['su', 'Sundanese'],
    ['sw', 'Swahili'],
    ['sv', 'Swedish'],
    ['tg', 'Tajik'],
    ['tt', 'Tatar'],
    ['th', 'Thai'],
    ['tr', 'Turkish'],
    ['tk', 'Turkmen'],
    ['uk', 'Ukrainian'],
    ['ug', 'Uyghur'],
    ['uz', 'Uzbek'],
    ['vi', 'Vietnamese'],
    ['cy', 'Welsh'],
    ['xh', 'Xhosa'],
    ['yi', 'Yiddish'],
    ['yo', 'Yoruba'],
    ['zu', 'Zulu']
  ];

  function currentLanguage() {
    var match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([^;]+)/);
    return match ? match[1] : 'en';
  }

  function applyLanguage(code) {
    if (code === 'en') {
      document.cookie = 'googtrans=; path=/; max-age=0';
    } else {
      document.cookie = 'googtrans=/en/' + code + '; path=/; max-age=31536000';
    }
    window.location.reload();
  }

  var style = document.createElement('style');
  style.textContent =
    '.language-picker{display:inline-block;margin:0.5em 0 0.5em 0.75em;vertical-align:middle}' +
    '.language-picker label{position:absolute;left:-9999px}' +
    '.language-picker select{font-size:1em;padding:0.45em 0.6em;border:2px solid #1a4f8a;background:#ffffff;color:#1a4f8a;border-radius:6px;max-width:13em}' +
    '.language-picker select:focus-visible{outline:3px solid #ff9800;outline-offset:2px}';
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.className = 'language-picker';
  var label = document.createElement('label');
  label.setAttribute('for', 'site-language');
  label.textContent = 'Language';
  var select = document.createElement('select');
  select.id = 'site-language';
  select.setAttribute('aria-label', 'Select website language');
  LANGUAGES.forEach(function (lang) {
    var option = document.createElement('option');
    option.value = lang[0];
    option.textContent = lang[1];
    select.appendChild(option);
  });
  select.value = currentLanguage();
  select.addEventListener('change', function () {
    applyLanguage(select.value);
  });
  wrap.appendChild(label);
  wrap.appendChild(select);

  var menuToggle = nav.querySelector('.menu-toggle');
  if (menuToggle) {
    nav.insertBefore(wrap, menuToggle.nextSibling);
  } else {
    nav.insertBefore(wrap, nav.firstChild);
  }

  if (currentLanguage() !== 'en') {
    window.vtvGoogleTranslateReady = function () {
      new google.translate.TranslateElement({
        pageLanguage: 'en',
        autoDisplay: false,
        layout: google.translate.TranslateElement.InlineLayout.SIMPLE
      }, 'google-translate-holder');
    };
    var holder = document.createElement('div');
    holder.id = 'google-translate-holder';
    holder.style.display = 'none';
    document.body.appendChild(holder);
    var gt = document.createElement('script');
    gt.src = 'https://translate.google.com/translate_a/element.js?cb=vtvGoogleTranslateReady';
    gt.async = true;
    document.head.appendChild(gt);
  }
})();


// Stories and Quiz links in the Contents menu, on every page.
(function () {
  function addContentLinks() {
    var menu = document.getElementById('contents-menu');
    if (!menu) return;
    if (menu.querySelector('a[href="stories.html"]')) return;
    function item(href, label) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      li.appendChild(a);
      return li;
    }
    var stories = item('stories.html', 'Stories');
    var quiz = item('quiz.html', 'Quiz');
    var blogLink = menu.querySelector('a[href="contents/blog.html"]');
    var blogItem = blogLink ? blogLink.closest('li') : null;
    if (blogItem && blogItem.parentNode === menu) {
      menu.insertBefore(quiz, blogItem.nextSibling);
      menu.insertBefore(stories, quiz);
    } else {
      menu.appendChild(stories);
      menu.appendChild(quiz);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addContentLinks);
  } else {
    addContentLinks();
  }
})();
