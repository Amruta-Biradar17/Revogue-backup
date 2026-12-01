/* ==========================================================================
   Revogue Application Bootstrap
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});

  function init() {
    window.addEventListener('hashchange', () => {
      Revogue.Router.renderCurrent();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Revogue.UI.closeModal();
      }
    });

    Revogue.Router.renderCurrent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
