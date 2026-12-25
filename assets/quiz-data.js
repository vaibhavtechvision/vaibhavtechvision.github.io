// Vaibhav Tech Vision - Knowledge Quiz data loader
// Loads every question bank part file one by one and builds the banks.
// Add a new part file quiz-part-2.js or quiz-part-2-hi.js and it is picked up automatically.
(function () {
  var base = '';
  var script = document.currentScript;
  if (script && script.src) {
    var pieces = script.src.split('/');
    pieces.pop();
    base = pieces.join('/') + '/';
  }

  window.QUIZ_BANK_PARTS = [];
  window.QUIZ_BANK_PARTS_HI = [];
  var stores = { en: window.QUIZ_BANK_PARTS, hi: window.QUIZ_BANK_PARTS_HI };
  var pending = 2;

  function collect(store) {
    var all = [];
    for (var i = 0; i < store.length; i++) {
      all = all.concat(store[i]);
    }
    return all;
  }

  function done() {
    pending--;
    if (pending) return;
    window.QUIZ_BANKS = { en: collect(stores.en), hi: collect(stores.hi) };
    if (typeof window.onQuizBanksReady === 'function') {
      window.onQuizBanksReady();
    }
  }

  function loadChain(suffix, store) {
    var index = 1;
    function next() {
      var tag = document.createElement('script');
      tag.src = base + 'quiz-part-' + index + suffix + '.js?v=1';
      tag.onload = function () { index++; next(); };
      tag.onerror = done;
      document.head.appendChild(tag);
    }
    next();
  }

  loadChain('', stores.en);
  loadChain('-hi', stores.hi);
})();
