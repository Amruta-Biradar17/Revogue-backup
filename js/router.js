/* ==========================================================================
   Revogue Hash Router & Role-Based Access Guards
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});

  function getHomeRouteForRole(role) {
    if (role === 'DONOR') return '#/donor/dashboard';
    if (role === 'RECIPIENT') return '#/recipient/marketplace';
    if (role === 'ADMIN') return '#/admin/dashboard';
    return '#/';
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      renderCurrent();
    } else {
      window.location.hash = hash;
    }
  }

  /* Verify the active session matches the required role; redirect otherwise */
  function guardRole(session, requiredRole) {
    if (!session) {
      Revogue.UI.showToast('Please log in to access your Revogue workspace.', 'warn');
      navigate('#/login');
      return false;
    }
    if (session.role !== requiredRole) {
      const msg = requiredRole === 'ADMIN' ? 'Admin access required.' : 'Redirected to your active role workspace.';
      Revogue.UI.showToast(msg, requiredRole === 'ADMIN' ? 'error' : 'warn');
      navigate(getHomeRouteForRole(session.role));
      return false;
    }
    return true;
  }

  async function renderCurrent() {
    const rawHash = window.location.hash || '#/';
    const route = rawHash.split('?')[0];
    const session = Revogue.API.auth.getSession();
    const app = document.getElementById('app');
    if (!app) return;

    // Reset open modals, scroll listeners, and scroll position before rendering
    Revogue.UI.closeModal();
    Revogue.UI.cleanupScrollAnimations();
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (route === '#/nodejs') {
      window.location.href = 'nodejs/';
      return;
    }

    if (route === '#/github') {
      window.location.href = 'https://github.com/okayarush/CS-PROJECT';
      return;
    }

    if (route === '#/helpmepls') {
      window.location.href = 'helpmepls/';
      return;
    }

    if (route === '#/' || route === '' || route === '#') {
      await Revogue.Views.Landing.render(app, session);
      return;
    }

    if (route === '#/login' || route === '#/register') {
      if (session) {
        navigate(getHomeRouteForRole(session.role));
        return;
      }
      Revogue.Views.Auth.render(app, route === '#/register' ? 'register' : 'login');
      return;
    }

    if (route.startsWith('#/donor/') && guardRole(session, 'DONOR')) {
      await Revogue.Views.Donor.render(app, session, route);
      return;
    }

    if (route.startsWith('#/recipient/') && guardRole(session, 'RECIPIENT')) {
      await Revogue.Views.Recipient.render(app, session, route);
      return;
    }

    if (route.startsWith('#/admin/') && guardRole(session, 'ADMIN')) {
      await Revogue.Views.Admin.render(app, session, route);
      return;
    }

    if (route.startsWith('#/donor/') || route.startsWith('#/recipient/') || route.startsWith('#/admin/')) {
      return; // guardRole already redirected
    }

    navigate('#/');
  }

  Revogue.Router = {
    navigate,
    renderCurrent,
    getHomeRouteForRole
  };
})(window);
