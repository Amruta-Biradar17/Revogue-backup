/* ==========================================================================
   Revogue Recipient Marketplace, Request Flow & Tracking Views
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});
  Revogue.Views = Revogue.Views || {};

  function buildRequestTimeline(req) {
    const { UI } = Revogue;
    const steps = [
      {
        title: 'Request Submitted',
        meta: `${UI.formatDate(req.request_date)} · Preference: ${req.distribution_preference}`,
        state: 'done'
      }
    ];

    if (req.status === 'PENDING') {
      steps.push(
        { title: 'Admin Review', meta: 'Awaiting administrator approval', state: 'current' },
        { title: 'Distribution & Handover', meta: 'Scheduled once request is approved', state: 'upcoming' }
      );
      return steps;
    }

    if (req.status === 'REJECTED' || req.status === 'CANCELLED') {
      steps.push({
        title: req.status === 'REJECTED' ? 'Request Rejected' : 'Request Cancelled',
        meta: req.review_remarks || 'Closed',
        state: 'rejected'
      });
      return steps;
    }

    steps.push({
      title: 'Request Approved',
      meta: `${UI.formatDate(req.reviewed_at)} — ${req.review_remarks || 'Approved by admin'}`,
      state: 'done'
    });

    const dist = req.distribution;
    if (!dist) {
      steps.push(
        { title: 'Scheduling Distribution', meta: 'Admin is arranging pickup or delivery', state: 'current' },
        { title: 'Handover Completed', meta: 'Pending delivery/pickup', state: 'upcoming' }
      );
    } else if (dist.status === 'COMPLETED') {
      steps.push(
        {
          title: `Distribution ${dist.delivery_mode}`,
          meta: `Scheduled for ${UI.formatDate(dist.distribution_date)} (${dist.dist_id})`,
          state: 'done'
        },
        {
          title: 'Handover Completed',
          meta: `${UI.formatDate(dist.completed_at || dist.distribution_date)} — ${dist.remarks || 'Completed'}`,
          state: 'done'
        }
      );
    } else if (dist.status === 'FAILED' || dist.status === 'CANCELLED') {
      steps.push({
        title: `Distribution ${dist.status}`,
        meta: dist.remarks || 'Handover could not be completed',
        state: 'rejected'
      });
    } else {
      steps.push(
        {
          title: `Distribution ${dist.status === 'IN_PROGRESS' ? 'In Progress' : 'Scheduled'}`,
          meta: `${dist.delivery_mode} on ${UI.formatDate(dist.distribution_date)} · ${dist.remarks}`,
          state: 'current'
        },
        { title: 'Handover Completed', meta: 'Pending final confirmation', state: 'upcoming' }
      );
    }

    return steps;
  }

  function openMarketplaceItemDrawer(item, existingActiveRequest, onSubmitted) {
    const { UI, Icons, API, Config } = Revogue;

    UI.openDrawer({
      title: item.title,
      subtitle: `${item.category} · Size ${item.size} · ${item.fit || 'Unisex'}`,
      bodyHtml: `
        <div class="drawer-photo">
          <img src="${UI.escapeHtml(item.image_url)}" alt="${UI.escapeHtml(item.title)}" />
        </div>

        <div class="drawer-badges">
          ${UI.statusPill(item.availability_status)}
          <span class="free-tag">Free (Donated · ₹0)</span>
          <span class="status-pill status-pill--approved">Condition: ${UI.escapeHtml(item.condition)}</span>
        </div>

        ${UI.renderPublicItemMeta(item)}

        <p class="drawer-desc">${UI.escapeHtml(item.description)}</p>

        <div class="notice-banner" style="margin-bottom:1.25rem;">
          ${Icons.icon('shield')}
          <span>Verified by Revogue administrators. Donor identity &amp; contact details are kept private.</span>
        </div>

        ${
          existingActiveRequest
            ? `
              <div class="notice-banner notice-banner--warn">
                ${Icons.icon('clock')}
                <div>
                  <strong>Active Request Exists (${UI.escapeHtml(existingActiveRequest.request_id)})</strong>
                  <div>You already have a ${UI.escapeHtml(existingActiveRequest.status.toLowerCase())} request for this garment. Track it in My Requests.</div>
                </div>
              </div>
            `
            : `
              <form id="request-item-form" class="form-grid">
                <div class="form-field form-field--full">
                  <label class="form-label" for="req-mode">Distribution Preference <span class="form-label__req">*</span></label>
                  <select class="form-select" id="req-mode" name="distribution_preference" required>
                    ${Config.DELIVERY_MODES.map((m) => `<option value="${m.value}">${UI.escapeHtml(m.label)}</option>`).join('')}
                  </select>
                </div>

                <div class="form-field form-field--full">
                  <label class="form-label" for="req-message">Note / Explanation of Need (Optional)</label>
                  <textarea class="form-textarea" id="req-message" name="message" placeholder="Share any sizing, timing, or community need context..."></textarea>
                </div>

                <div class="form-field form-field--full">
                  <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Submit Clothing Request</button>
                </div>
              </form>
            `
        }
      `,
      onMount: (panel) => {
        const form = panel.querySelector('#request-item-form');
        if (!form) return;
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          try {
            await API.requests.create({
              cloth_id: item.cloth_id,
              distribution_preference: fd.get('distribution_preference'),
              message: fd.get('message')
            });
            UI.triggerLeafBurst(form.querySelector('button[type="submit"]'));
            UI.closeModal();
            UI.showToast('Request submitted! Track status in My Requests.', 'success');
            if (typeof onSubmitted === 'function') onSubmitted();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
      }
    });
  }

  function renderRequestsSection(myRequests) {
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">My Requests</h1>
          <p class="dash-header__sub">Track admin approval, scheduled pickup or delivery, and completed handovers.</p>
        </div>
        <button type="button" class="btn btn-primary" data-nav="#/recipient/marketplace">Browse Marketplace</button>
      </header>

      <div class="chip-row" id="recipient-req-filters">
        <button type="button" class="filter-chip is-active" data-req-status="ALL">All (${myRequests.length})</button>
        <button type="button" class="filter-chip" data-req-status="PENDING">Pending (${myRequests.filter((r) => r.status === 'PENDING').length})</button>
        <button type="button" class="filter-chip" data-req-status="APPROVED">Approved (${myRequests.filter((r) => r.status === 'APPROVED').length})</button>
        <button type="button" class="filter-chip" data-req-status="FULFILLED">Fulfilled (${myRequests.filter((r) => r.status === 'FULFILLED').length})</button>
        <button type="button" class="filter-chip" data-req-status="CLOSED">Rejected / Cancelled</button>
      </div>

      <div id="recipient-requests-list" class="record-list"></div>
    `;
  }

  function renderSavedSection(marketplace, savedIds) {
    const { Icons, UI } = Revogue;
    const savedItems = marketplace.filter((item) => savedIds.includes(item.cloth_id));
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Saved Items</h1>
          <p class="dash-header__sub">Available garments you shortlisted for quick access.</p>
        </div>
        <button type="button" class="btn btn-secondary" data-nav="#/recipient/marketplace">Back to Marketplace</button>
      </header>

      ${
        savedItems.length
          ? `
            <div class="cards-grid">
              ${savedItems
                .map((item) =>
                  UI.renderGarmentCard(item, {
                    savedIds,
                    showDesc: true,
                    footerHtml: `
                      <span class="free-tag">Free · Good</span>
                      <button type="button" class="btn btn-primary btn-sm" data-open-item="${UI.escapeHtml(item.cloth_id)}">Request</button>
                    `
                  })
                )
                .join('')}
            </div>
          `
          : `
            <div class="empty-state">
              <span class="empty-state__icon">${Icons.icon('heart')}</span>
              <h3>No saved garments</h3>
              <p>Tap the heart icon on any clothing card in the marketplace to save it here.</p>
              <button type="button" class="btn btn-primary" data-nav="#/recipient/marketplace">Browse Clothing</button>
            </div>
          `
      }
    `;
  }

  function renderProfileSection(user) {
    const { UI } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Recipient Profile</h1>
          <p class="dash-header__sub">Keep your delivery address and organization status up to date.</p>
        </div>
      </header>

      <section class="panel" style="max-width:660px;">
        <form id="recipient-profile-form" class="form-grid">
          <div class="form-field form-field--full">
            <label class="form-label" for="rec-name">Full Name or Organization</label>
            <input class="form-input" id="rec-name" name="name" value="${UI.escapeHtml(user.name)}" required />
          </div>
          <div class="form-field">
            <label class="form-label" for="rec-type">Recipient Type</label>
            <select class="form-select" id="rec-type" name="recipient_type">
              <option value="INDIVIDUAL" ${user.recipient_type !== 'ORGANIZATION' ? 'selected' : ''}>Individual</option>
              <option value="ORGANIZATION" ${user.recipient_type === 'ORGANIZATION' ? 'selected' : ''}>Organization / NGO</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="rec-phone">Phone</label>
            <input class="form-input" id="rec-phone" name="phone" value="${UI.escapeHtml(user.phone)}" required />
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="rec-address">Delivery / Pickup Address</label>
            <input class="form-input" id="rec-address" name="address" value="${UI.escapeHtml(user.address)}" required />
          </div>
          <div class="form-field form-field--full" style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Save Profile</button>
          </div>
        </form>
      </section>
    `;
  }

  function renderMarketplaceSection(myRequests) {
    const { Icons, UI, Config } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Find what you need</h1>
          <p class="dash-header__sub">Browse through approved and available good-condition clothing.</p>
        </div>
        <button type="button" class="btn btn-secondary" data-nav="#/recipient/requests">
          ${Icons.icon('box')}
          <span>My Requests (${myRequests.length})</span>
        </button>
      </header>

      <section class="panel filter-bar">
        <div style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
          <div class="search-wrap">
            ${Icons.icon('search')}
            <input type="search" id="market-search" class="search-input" placeholder="Search clothing by title, fabric, or category..." aria-label="Search clothing" />
          </div>
          <select id="market-size" class="form-select" style="width:auto; min-width:130px; border-radius:var(--radius-pill);" aria-label="Filter by size">
            <option value="ALL">All Sizes</option>
            ${Config.SIZES.map((s) => `<option value="${UI.escapeHtml(s)}">Size ${UI.escapeHtml(s)}</option>`).join('')}
          </select>
          <select id="market-sort" class="form-select" style="width:auto; min-width:145px; border-radius:var(--radius-pill);" aria-label="Sort clothing">
            <option value="NEWEST">Newest First</option>
            <option value="TITLE">Title A–Z</option>
            <option value="CATEGORY">Category</option>
          </select>
        </div>

        <div class="chip-row" id="market-category-chips">
          <button type="button" class="filter-chip is-active" data-cat="ALL">All</button>
          ${Config.CATEGORIES.map(
            (cat) => `<button type="button" class="filter-chip" data-cat="${UI.escapeHtml(cat)}">${UI.escapeHtml(cat)}</button>`
          ).join('')}
        </div>
      </section>

      <div id="market-count" class="form-hint"></div>
      <div id="market-grid" class="cards-grid"></div>
    `;
  }

  function updateSidebarSavedBadge(app, count) {
    const savedNavBtn = app.querySelector('[data-nav="#/recipient/saved"]');
    if (!savedNavBtn) return;
    let countEl = savedNavBtn.querySelector('.dash-nav__count');
    if (count > 0) {
      if (!countEl) {
        countEl = document.createElement('span');
        countEl.className = 'dash-nav__count tnum';
        savedNavBtn.appendChild(countEl);
      }
      countEl.textContent = String(count);
    } else if (countEl) {
      countEl.remove();
    }
  }

  function bindCardInteractions(app, route, marketplace, myRequests, getSavedIds, setSavedIds) {
    const { UI, API, Router } = Revogue;

    app.querySelectorAll('[data-open-item]').forEach((el) => {
      el.addEventListener('click', () => {
        const clothId = el.getAttribute('data-open-item');
        const item = marketplace.find((c) => c.cloth_id === clothId);
        if (!item) return;
        const activeReq = myRequests.find(
          (r) => r.cloth_id === clothId && ['PENDING', 'APPROVED'].includes(r.status)
        );
        openMarketplaceItemDrawer(item, activeReq, () => Router.navigate('#/recipient/requests'));
      });
    });

    app.querySelectorAll('[data-toggle-save]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const saved = API.clothing.toggleSaved(btn.getAttribute('data-toggle-save'));
        const nextIds = API.clothing.getSavedIds();
        setSavedIds(nextIds);
        btn.classList.toggle('is-saved', saved);
        updateSidebarSavedBadge(app, nextIds.length);
        UI.showToast(saved ? 'Saved to your shortlist.' : 'Removed from saved items.');
        if (route === '#/recipient/saved' && !saved) {
          Router.renderCurrent();
        }
      });
    });
  }

  function bindMarketplaceFilters(app, route, marketplace, myRequests, getSavedIds, setSavedIds) {
    const { Icons, UI } = Revogue;
    const grid = app.querySelector('#market-grid');
    const countEl = app.querySelector('#market-count');
    const searchInput = app.querySelector('#market-search');
    const sizeSelect = app.querySelector('#market-size');
    const sortSelect = app.querySelector('#market-sort');
    let selectedCat = 'ALL';

    const applyFilters = () => {
      const q = String(searchInput.value || '').trim().toLowerCase();
      const size = sizeSelect.value;
      const sortBy = sortSelect ? sortSelect.value : 'NEWEST';

      const filtered = marketplace
        .filter((item) => {
          const matchCat = selectedCat === 'ALL' || item.category === selectedCat;
          const matchSize = size === 'ALL' || item.size === size;
          const matchQ =
            !q ||
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q);
          return matchCat && matchSize && matchQ;
        })
        .sort((a, b) => {
          if (sortBy === 'TITLE') return a.title.localeCompare(b.title);
          if (sortBy === 'CATEGORY') return a.category.localeCompare(b.category);
          return new Date(b.created_at) - new Date(a.created_at);
        });

      countEl.textContent = `Showing ${filtered.length} free, approved ${filtered.length === 1 ? 'garment' : 'garments'}`;

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <span class="empty-state__icon">${Icons.icon('search')}</span>
            <h3>No matching clothing found</h3>
            <p>Try clearing your search or selecting another category or size.</p>
            <button type="button" class="btn btn-secondary btn-sm" id="clear-market-filters">Clear All Filters</button>
          </div>
        `;
        grid.querySelector('#clear-market-filters').addEventListener('click', () => {
          searchInput.value = '';
          sizeSelect.value = 'ALL';
          if (sortSelect) sortSelect.value = 'NEWEST';
          selectedCat = 'ALL';
          app.querySelectorAll('#market-category-chips .filter-chip').forEach((c) => {
            c.classList.toggle('is-active', c.getAttribute('data-cat') === 'ALL');
          });
          applyFilters();
        });
        return;
      }

      const savedIds = getSavedIds();
      grid.innerHTML = filtered
        .map((item) => {
          const hasActive = myRequests.some(
            (r) => r.cloth_id === item.cloth_id && ['PENDING', 'APPROVED'].includes(r.status)
          );
          return UI.renderGarmentCard(item, {
            savedIds,
            showDesc: true,
            footerHtml: `
              <span class="free-tag">Free · Good</span>
              <button type="button" class="btn ${hasActive ? 'btn-secondary' : 'btn-primary'} btn-sm" data-open-item="${UI.escapeHtml(item.cloth_id)}">
                ${hasActive ? 'Requested' : 'View & Request'}
              </button>
            `
          });
        })
        .join('');
      bindCardInteractions(app, route, marketplace, myRequests, getSavedIds, setSavedIds);
    };

    applyFilters();
    searchInput.addEventListener('input', applyFilters);
    sizeSelect.addEventListener('change', applyFilters);
    if (sortSelect) sortSelect.addEventListener('change', applyFilters);
    UI.bindFilterChips(app, '#market-category-chips .filter-chip', 'data-cat', (cat) => {
      selectedCat = cat;
      applyFilters();
    });
  }

  function bindRequestsFilters(app, myRequests) {
    const { Icons, UI, API, Router } = Revogue;
    const reqListEl = app.querySelector('#recipient-requests-list');

    const renderList = (reqFilter) => {
      const filteredReqs = myRequests.filter((r) => {
        if (reqFilter === 'ALL') return true;
        if (reqFilter === 'CLOSED') return ['REJECTED', 'CANCELLED'].includes(r.status);
        return r.status === reqFilter;
      });

      if (!filteredReqs.length) {
        reqListEl.innerHTML = `
          <div class="empty-state">
            <span class="empty-state__icon">${Icons.icon('box')}</span>
            <h3>${myRequests.length ? 'No requests in this status' : 'No requests submitted yet'}</h3>
            <p>${myRequests.length ? 'Try another filter tab above.' : 'Browse approved clothing in the marketplace and submit a request for items you need.'}</p>
            ${!myRequests.length ? `<button type="button" class="btn btn-primary" data-nav="#/recipient/marketplace">Explore Clothing</button>` : ''}
          </div>
        `;
        reqListEl.querySelectorAll('[data-nav]').forEach((b) =>
          b.addEventListener('click', () => Router.navigate(b.getAttribute('data-nav')))
        );
        return;
      }

      reqListEl.innerHTML = filteredReqs
        .map((req) => {
          const item = req.clothing;
          return `
            <article class="record-card">
              <img class="record-card__img" src="${UI.escapeHtml(item ? item.image_url : 'assets/images/item-denim-jacket.jpg')}" alt="${UI.escapeHtml(item ? item.title : 'Garment')}" />
              <div>
                <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
                  <h3 style="font-size:1.15rem;">${UI.escapeHtml(item ? item.title : req.cloth_id)}</h3>
                  ${UI.statusPill(req.status)}
                  ${req.distribution ? UI.statusPill(req.distribution.status) : ''}
                </div>
                <div class="record-card__meta">
                  <span class="tnum">${UI.escapeHtml(req.request_id)}</span>
                  <span>Requested ${UI.formatDate(req.request_date)}</span>
                  <span>Mode: ${UI.escapeHtml(req.distribution_preference)}</span>
                  ${item ? `<span>Size ${UI.escapeHtml(item.size)} · ${UI.escapeHtml(item.category)}</span>` : ''}
                </div>
                ${
                  req.review_remarks
                    ? `<p style="font-size:var(--text-xs); color:var(--color-ink-secondary); margin-top:0.45rem;"><strong>Admin Note:</strong> ${UI.escapeHtml(req.review_remarks)}</p>`
                    : ''
                }
              </div>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" data-track-req="${UI.escapeHtml(req.request_id)}">Track Status</button>
                ${
                  req.status === 'PENDING'
                    ? `<button type="button" class="btn btn-ghost btn-sm" data-cancel-req="${UI.escapeHtml(req.request_id)}">Cancel</button>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('');

      reqListEl.querySelectorAll('[data-track-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const req = myRequests.find((r) => r.request_id === btn.getAttribute('data-track-req'));
          if (!req) return;
          UI.openDrawer({
            title: req.clothing ? req.clothing.title : req.request_id,
            subtitle: `Request ${req.request_id} · ${req.distribution_preference}`,
            bodyHtml: `
              <div class="drawer-badges">
                ${UI.statusPill(req.status)}
                ${req.distribution ? UI.statusPill(req.distribution.status) : ''}
              </div>
              ${
                req.message
                  ? `<p style="font-size:var(--text-sm); color:var(--color-ink-secondary); padding:0.8rem; background:var(--color-ivory); border-radius:var(--radius-sm); margin-bottom:1rem;">"${UI.escapeHtml(req.message)}"</p>`
                  : ''
              }
              <h3 style="font-size:1.05rem; margin-bottom:0.85rem;">Request &amp; Distribution Tracker</h3>
              ${UI.renderTimeline(buildRequestTimeline(req))}
            `
          });
        });
      });

      reqListEl.querySelectorAll('[data-cancel-req]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const ok = await UI.confirmAction({
            title: 'Cancel Pending Request?',
            message: 'Are you sure you want to withdraw this clothing request?',
            confirmLabel: 'Cancel Request',
            tone: 'danger'
          });
          if (!ok) return;
          try {
            await API.requests.cancel(btn.getAttribute('data-cancel-req'));
            UI.showToast('Request cancelled.', 'success');
            Router.renderCurrent();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
      });
    };

    renderList('ALL');
    UI.bindFilterChips(app, '#recipient-req-filters .filter-chip', 'data-req-status', renderList);
  }

  async function render(app, user, route) {
    const { UI, API, Router } = Revogue;
    const [marketplace, myRequests] = await Promise.all([
      API.clothing.getMarketplace(),
      API.requests.getMine()
    ]);
    let savedIds = API.clothing.getSavedIds();
    const getSavedIds = () => savedIds;
    const setSavedIds = (ids) => { savedIds = ids; };

    const activeReqCount = myRequests.filter((r) => ['PENDING', 'APPROVED'].includes(r.status)).length;
    const navItems = [
      { route: '#/recipient/marketplace', label: 'Browse Clothing', icon: 'search' },
      { route: '#/recipient/requests', label: 'My Requests', icon: 'box', count: activeReqCount },
      { route: '#/recipient/saved', label: 'Saved Items', icon: 'heart', count: savedIds.length },
      { route: '#/recipient/profile', label: 'Profile', icon: 'user' }
    ];

    let contentHtml = '';
    if (route === '#/recipient/requests') contentHtml = renderRequestsSection(myRequests);
    else if (route === '#/recipient/saved') contentHtml = renderSavedSection(marketplace, savedIds);
    else if (route === '#/recipient/profile') contentHtml = renderProfileSection(user);
    else contentHtml = renderMarketplaceSection(myRequests);

    app.innerHTML = UI.renderDashboardShell({
      user,
      navItems,
      activeRoute: route,
      roleLabel: user.recipient_type === 'ORGANIZATION' ? 'NGO / Org' : 'Recipient',
      contentHtml
    });

    UI.bindDashboardShellEvents(app);
    UI.initScrollAnimations(app, { isLanding: false });

    if (route === '#/recipient/marketplace' || !route.startsWith('#/recipient/')) {
      bindMarketplaceFilters(app, route, marketplace, myRequests, getSavedIds, setSavedIds);
    } else {
      bindCardInteractions(app, route, marketplace, myRequests, getSavedIds, setSavedIds);
    }

    if (route === '#/recipient/requests') {
      bindRequestsFilters(app, myRequests);
    }

    if (route === '#/recipient/profile') {
      const form = app.querySelector('#recipient-profile-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await API.auth.updateProfile({
            name: fd.get('name'),
            recipient_type: fd.get('recipient_type'),
            phone: fd.get('phone'),
            address: fd.get('address')
          });
          UI.showToast('Profile saved.', 'success');
          Router.renderCurrent();
        } catch (err) {
          UI.showToast(err.message, 'error');
        }
      });
    }
  }

  Revogue.Views.Recipient = { render };
})(window);
