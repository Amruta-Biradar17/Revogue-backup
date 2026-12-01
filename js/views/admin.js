/* ==========================================================================
   Revogue Admin Dashboard (Overview, Listings Review, Requests, Distributions)
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});
  Revogue.Views = Revogue.Views || {};

  function openListingReviewDrawer(item, onUpdated) {
    const { UI, API } = Revogue;
    const isPending = item.approval_status === 'PENDING';

    UI.openDrawer({
      title: item.title,
      subtitle: `${item.cloth_id} · Donor: ${item.donor_name} (${item.donor_code})`,
      bodyHtml: `
        <div class="drawer-photo">
          <img src="${UI.escapeHtml(item.image_url)}" alt="${UI.escapeHtml(item.title)}" />
        </div>

        <div class="drawer-badges">
          ${UI.statusPill(item.approval_status)}
          ${item.approval_status === 'APPROVED' ? UI.statusPill(item.availability_status) : ''}
          <span class="status-pill status-pill--available">Condition: ${UI.escapeHtml(item.condition)}</span>
        </div>

        <div class="drawer-meta-grid drawer-meta-grid--3">
          <div><span>Category</span><strong>${UI.escapeHtml(item.category)}</strong></div>
          <div><span>Size</span><strong>${UI.escapeHtml(item.size)}</strong></div>
          <div><span>Submitted</span><strong>${UI.formatDate(item.created_at)}</strong></div>
        </div>

        <p class="drawer-desc">${UI.escapeHtml(item.description)}</p>

        ${
          isPending
            ? `
              <div class="form-field" style="margin-bottom:1rem;">
                <label class="form-label" for="admin-listing-remarks">Review Remarks (required for rejection)</label>
                <textarea class="form-textarea" id="admin-listing-remarks" placeholder="e.g., Clean condition verified, or reason for rejection..."></textarea>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
                <button type="button" class="btn btn-reject" id="drawer-reject-listing" style="padding:0.7rem; font-size:var(--text-sm);">Reject Listing</button>
                <button type="button" class="btn btn-approve" id="drawer-approve-listing" style="padding:0.7rem; font-size:var(--text-sm);">Approve Listing</button>
              </div>
            `
            : `
              <div class="notice-banner">
                <span><strong>Review Remarks:</strong> ${UI.escapeHtml(item.review_remarks || '—')}</span>
              </div>
            `
        }
      `,
      onMount: (panel) => {
        if (!isPending) return;
        const remarksInput = panel.querySelector('#admin-listing-remarks');
        panel.querySelector('#drawer-approve-listing').addEventListener('click', async () => {
          try {
            await API.clothing.reviewListing(item.cloth_id, 'APPROVED', remarksInput.value);
            UI.closeModal();
            UI.showToast(`${item.title} approved and published to marketplace.`, 'success');
            onUpdated();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
        panel.querySelector('#drawer-reject-listing').addEventListener('click', async () => {
          try {
            await API.clothing.reviewListing(item.cloth_id, 'REJECTED', remarksInput.value);
            UI.closeModal();
            UI.showToast(`${item.title} rejected with remarks.`, 'warn');
            onUpdated();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
      }
    });
  }

  function openCreateDistributionDrawer(req, onCreated) {
    const { UI, API, Config } = Revogue;
    const todayPlus2 = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);

    UI.openDrawer({
      title: 'Schedule Distribution',
      subtitle: `${req.request_id} · ${req.recipient_name}`,
      bodyHtml: `
        <div style="display:flex; gap:0.85rem; align-items:center; padding:0.85rem; background:var(--color-ivory); border-radius:var(--radius-md); margin-bottom:1.1rem;">
          <img src="${UI.escapeHtml(req.clothing ? req.clothing.image_url : '')}" alt="" style="width:56px; height:60px; object-fit:cover; border-radius:8px;" />
          <div>
            <strong style="font-size:var(--text-sm); color:var(--color-forest);">${UI.escapeHtml(req.clothing ? req.clothing.title : req.cloth_id)}</strong>
            <div class="form-hint">Recipient preference: ${UI.escapeHtml(req.distribution_preference)}</div>
          </div>
        </div>

        <form id="create-dist-form" class="form-grid">
          <div class="form-field">
            <label class="form-label" for="dist-date">Distribution Date <span class="form-label__req">*</span></label>
            <input class="form-input" id="dist-date" name="distribution_date" type="date" value="${todayPlus2}" required />
          </div>
          <div class="form-field">
            <label class="form-label" for="dist-qty">Quantity</label>
            <input class="form-input" id="dist-qty" name="quantity" type="number" value="1" min="1" max="1" readonly />
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="dist-mode">Delivery Mode <span class="form-label__req">*</span></label>
            <select class="form-select" id="dist-mode" name="delivery_mode" required>
              ${Config.DELIVERY_MODES.map(
                (m) =>
                  `<option value="${m.value}" ${req.distribution_preference === m.value ? 'selected' : ''}>${UI.escapeHtml(m.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="dist-remarks">Logistics Remarks</label>
            <textarea class="form-textarea" id="dist-remarks" name="remarks" placeholder="Pickup desk instructions or courier details..."></textarea>
          </div>
          <div class="form-field form-field--full">
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Create Distribution Record</button>
          </div>
        </form>
      `,
      onMount: (panel) => {
        panel.querySelector('#create-dist-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          try {
            await API.distributions.create({
              request_id: req.request_id,
              distribution_date: fd.get('distribution_date'),
              delivery_mode: fd.get('delivery_mode'),
              remarks: fd.get('remarks')
            });
            UI.closeModal();
            UI.showToast('Distribution scheduled!', 'success');
            onCreated();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
      }
    });
  }

  function renderListingsSection(data, pendingListings) {
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Listings Review</h1>
          <p class="dash-header__sub">Inspect donated garments and approve good-condition items for the marketplace.</p>
        </div>
      </header>

      <div class="chip-row" id="admin-listing-filters">
        <button type="button" class="filter-chip is-active" data-status="PENDING">Pending (${pendingListings.length})</button>
        <button type="button" class="filter-chip" data-status="APPROVED">Approved</button>
        <button type="button" class="filter-chip" data-status="REJECTED">Rejected</button>
        <button type="button" class="filter-chip" data-status="ALL">All (${data.listings.length})</button>
      </div>

      <section class="panel">
        <div class="table-wrap" id="admin-listings-table-wrap"></div>
      </section>
    `;
  }

  function renderRequestsSection(data, pendingRequests, approvedAwaitingDist) {
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Recipient Requests</h1>
          <p class="dash-header__sub">Approve requests to reserve clothing and prevent duplicate allocation.</p>
        </div>
      </header>

      <div class="chip-row" id="admin-request-filters">
        <button type="button" class="filter-chip is-active" data-status="PENDING">Pending (${pendingRequests.length})</button>
        <button type="button" class="filter-chip" data-status="APPROVED">Approved (${approvedAwaitingDist.length} awaiting dist.)</button>
        <button type="button" class="filter-chip" data-status="FULFILLED">Fulfilled</button>
        <button type="button" class="filter-chip" data-status="REJECTED">Rejected</button>
        <button type="button" class="filter-chip" data-status="ALL">All (${data.requests.length})</button>
      </div>

      <div id="admin-requests-list" class="record-list"></div>
    `;
  }

  function renderDistributionsSection(data, approvedAwaitingDist) {
    const { Icons, UI } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Distribution Management</h1>
          <p class="dash-header__sub">Create distribution records for approved requests and confirm actual handovers.</p>
        </div>
      </header>

      ${
        approvedAwaitingDist.length
          ? `
            <section class="panel">
              <div class="panel-header">
                <h2>Approved Requests Ready to Schedule (${approvedAwaitingDist.length})</h2>
              </div>
              <div class="record-list">
                ${approvedAwaitingDist
                  .map(
                    (req) => `
                      <div class="record-card">
                        <img class="record-card__img" src="${UI.escapeHtml(req.clothing ? req.clothing.image_url : '')}" alt="" />
                        <div>
                          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                            <strong style="font-size:1.05rem; color:var(--color-forest);">${UI.escapeHtml(req.clothing ? req.clothing.title : req.cloth_id)}</strong>
                            ${UI.statusPill('APPROVED')}
                          </div>
                          <div class="record-card__meta">
                            <span>Request ${UI.escapeHtml(req.request_id)}</span>
                            <span>Recipient: ${UI.escapeHtml(req.recipient_name)}</span>
                            <span>Preference: ${UI.escapeHtml(req.distribution_preference)}</span>
                          </div>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" data-schedule-req="${UI.escapeHtml(req.request_id)}">
                          ${Icons.icon('calendar')}
                          <span>Create Distribution</span>
                        </button>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            </section>
          `
          : ''
      }

      <section class="panel">
        <div class="panel-header">
          <h2>Distribution Records (${data.distributions.length})</h2>
        </div>

        ${
          data.distributions.length
            ? `
              <div class="record-list">
                ${data.distributions
                  .map((dist) => {
                    const isTerminal = ['COMPLETED', 'FAILED', 'CANCELLED'].includes(dist.status);
                    return `
                      <div class="record-card">
                        <img class="record-card__img" src="${UI.escapeHtml(dist.clothing ? dist.clothing.image_url : 'assets/images/item-denim-jacket.jpg')}" alt="" />
                        <div>
                          <div style="display:flex; align-items:center; gap:0.55rem; flex-wrap:wrap;">
                            <strong style="font-size:1.05rem; color:var(--color-forest);">${UI.escapeHtml(dist.clothing ? dist.clothing.title : dist.request_id)}</strong>
                            ${UI.statusPill(dist.status)}
                          </div>
                          <div class="record-card__meta">
                            <span class="tnum">${UI.escapeHtml(dist.dist_id)}</span>
                            <span>Recipient: ${UI.escapeHtml(dist.recipient_name)}</span>
                            <span>Mode: ${UI.escapeHtml(dist.delivery_mode)}</span>
                            <span>Date: ${UI.formatDate(dist.distribution_date)}</span>
                            <span>Qty: ${dist.quantity}</span>
                          </div>
                          <p style="font-size:var(--text-xs); color:var(--color-ink-secondary); margin-top:0.35rem;">${UI.escapeHtml(dist.remarks)}</p>
                        </div>
                        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                          ${
                            !isTerminal && dist.status === 'SCHEDULED'
                              ? `<button type="button" class="btn btn-secondary btn-sm" data-dist-action="${UI.escapeHtml(dist.dist_id)}" data-next="IN_PROGRESS">Mark In Progress</button>`
                              : ''
                          }
                          ${
                            !isTerminal
                              ? `<button type="button" class="btn btn-primary btn-sm" data-dist-action="${UI.escapeHtml(dist.dist_id)}" data-next="COMPLETED">Mark Completed</button>`
                              : ''
                          }
                          ${
                            !isTerminal && dist.status === 'IN_PROGRESS'
                              ? `<button type="button" class="btn btn-secondary btn-sm" data-dist-action="${UI.escapeHtml(dist.dist_id)}" data-next="FAILED">Mark Failed</button>`
                              : ''
                          }
                          ${
                            !isTerminal
                              ? `<button type="button" class="btn btn-reject" data-dist-action="${UI.escapeHtml(dist.dist_id)}" data-next="CANCELLED">Cancel</button>`
                              : ''
                          }
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
            : `
              <div class="empty-state">
                <span class="empty-state__icon">${Icons.icon('truck')}</span>
                <h3>No distributions recorded yet</h3>
                <p>Approve a recipient request first to schedule a pickup or delivery.</p>
              </div>
            `
        }
      </section>
    `;
  }

  function renderUsersSection(data) {
    const { UI } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Platform Users</h1>
          <p class="dash-header__sub">Registered donors, recipients, NGOs, and administrators.</p>
        </div>
      </header>

      <section class="panel">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Email</th>
                <th>Activity</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              ${data.users
                .map(
                  (u) => `
                    <tr>
                      <td>
                        <strong>${UI.escapeHtml(u.name)}</strong>
                        <div class="form-hint tnum">${UI.escapeHtml(u.user_id)}</div>
                      </td>
                      <td>
                        <span class="status-pill ${u.role === 'ADMIN' ? 'status-pill--distributed' : u.role === 'DONOR' ? 'status-pill--approved' : 'status-pill--reserved'}">
                          ${UI.escapeHtml(u.role)}${u.recipient_type ? ` · ${UI.escapeHtml(u.recipient_type)}` : ''}
                        </span>
                      </td>
                      <td>${UI.escapeHtml(u.email)}</td>
                      <td class="tnum">${u.role === 'DONOR' ? `${u.listingsCount} listings` : u.role === 'RECIPIENT' ? `${u.requestsCount} requests` : 'Administrator'}</td>
                      <td class="tnum">${UI.formatDate(u.created_at)}</td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderOverviewSection(data, pendingListings, pendingRequests, activeDistributions) {
    const { Icons, UI } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Admin Overview</h1>
          <p class="dash-header__sub">Manage donations, recipient requests, and distribution handovers.</p>
        </div>
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" data-nav="#/admin/requests">Requests (${pendingRequests.length})</button>
          <button type="button" class="btn btn-primary" data-nav="#/admin/distributions">Distributions</button>
        </div>
      </header>

      <section class="kpi-grid">
        ${UI.renderKpiCard({ icon: 'shirt', value: data.listings.length, label: 'Total Listings', tone: 'linen' })}
        ${UI.renderKpiCard({ icon: 'clock', value: pendingListings.length, label: 'Pending Review', tone: 'amber' })}
        ${UI.renderKpiCard({ icon: 'users', value: data.requests.length, label: 'Requests', tone: 'sage' })}
        ${UI.renderKpiCard({ icon: 'truck', value: data.distributions.length, label: 'Distributions', tone: 'linen' })}
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2>Pending Listings</h2>
          <button type="button" class="section-link" style="background:none; border:none;" data-nav="#/admin/listings">
            <span>View All</span>
            ${Icons.icon('arrowRight')}
          </button>
        </div>

        ${
          pendingListings.length
            ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Donor</th>
                      <th>Category</th>
                      <th>Submitted</th>
                      <th style="text-align:right;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pendingListings
                      .map(
                        (item) => `
                          <tr>
                            <td>
                              <div class="table-item-cell">
                                <img class="table-thumb" src="${UI.escapeHtml(item.image_url)}" alt="${UI.escapeHtml(item.title)}" />
                                <div>
                                  <strong style="color:var(--color-forest);">${UI.escapeHtml(item.title)}</strong>
                                  <div class="form-hint">Size ${UI.escapeHtml(item.size)} · ${UI.escapeHtml(item.condition)}</div>
                                </div>
                              </div>
                            </td>
                            <td><span class="tnum">${UI.escapeHtml(item.donor_code)}</span> · ${UI.escapeHtml(item.donor_name)}</td>
                            <td>${UI.escapeHtml(item.category)}</td>
                            <td class="tnum">${UI.formatDate(item.created_at)}</td>
                            <td>
                              <div class="table-actions" style="justify-content:flex-end;">
                                <button type="button" class="btn btn-ghost btn-sm" data-inspect-listing="${UI.escapeHtml(item.cloth_id)}">Inspect</button>
                                <button type="button" class="btn btn-approve" data-quick-approve="${UI.escapeHtml(item.cloth_id)}">Approve</button>
                                <button type="button" class="btn btn-reject" data-inspect-listing="${UI.escapeHtml(item.cloth_id)}">Reject</button>
                              </div>
                            </td>
                          </tr>
                        `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
            : `
              <div class="empty-state">
                <span class="empty-state__icon">${Icons.icon('check')}</span>
                <h3>All clothing submissions reviewed</h3>
                <p>There are no pending listings waiting for approval right now.</p>
              </div>
            `
        }
      </section>

      <section class="dash-split-grid">
        <div class="panel">
          <div class="panel-header">
            <h2>Pending Requests (${pendingRequests.length})</h2>
            <button type="button" class="section-link" style="background:none; border:none;" data-nav="#/admin/requests">
              <span>Review All</span>
              ${Icons.icon('arrowRight')}
            </button>
          </div>
          ${
            pendingRequests.length
              ? `<div class="record-list">${pendingRequests
                  .slice(0, 3)
                  .map(
                    (r) => `
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; padding:0.65rem 0; border-bottom:1px solid var(--color-border-soft);">
                        <div>
                          <strong style="font-size:var(--text-sm); color:var(--color-forest);">${UI.escapeHtml(r.clothing ? r.clothing.title : r.cloth_id)}</strong>
                          <div class="form-hint">${UI.escapeHtml(r.recipient_name)} · ${UI.escapeHtml(r.distribution_preference)}</div>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" data-nav="#/admin/requests">Review</button>
                      </div>
                    `
                  )
                  .join('')}</div>`
              : `<p class="form-hint">No pending recipient requests right now.</p>`
          }
        </div>

        <div class="panel">
          <div class="panel-header">
            <h2>Active Distributions (${activeDistributions.length})</h2>
            <button type="button" class="section-link" style="background:none; border:none;" data-nav="#/admin/distributions">
              <span>Manage</span>
              ${Icons.icon('arrowRight')}
            </button>
          </div>
          ${
            activeDistributions.length
              ? `<div class="record-list">${activeDistributions
                  .slice(0, 3)
                  .map(
                    (d) => `
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; padding:0.65rem 0; border-bottom:1px solid var(--color-border-soft);">
                        <div>
                          <strong style="font-size:var(--text-sm); color:var(--color-forest);">${UI.escapeHtml(d.clothing ? d.clothing.title : d.request_id)}</strong>
                          <div class="form-hint">${UI.escapeHtml(d.recipient_name)} · ${UI.formatDate(d.distribution_date)}</div>
                        </div>
                        ${UI.statusPill(d.status)}
                      </div>
                    `
                  )
                  .join('')}</div>`
              : `<p class="form-hint">No active scheduled or in-progress distributions.</p>`
          }
        </div>
      </section>
    `;
  }

  function bindListingActions(app, data) {
    const { UI, API, Router } = Revogue;
    app.querySelectorAll('[data-inspect-listing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = data.listings.find((l) => l.cloth_id === btn.getAttribute('data-inspect-listing'));
        if (item) openListingReviewDrawer(item, () => Router.renderCurrent());
      });
    });

    app.querySelectorAll('[data-quick-approve]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await API.clothing.reviewListing(
            btn.getAttribute('data-quick-approve'),
            'APPROVED',
            'Approved after overview check.'
          );
          UI.showToast('Listing approved and published to marketplace.', 'success');
          Router.renderCurrent();
        } catch (err) {
          UI.showToast(err.message, 'error');
        }
      });
    });
  }

  function bindListingsTab(app, data) {
    const { Icons, UI } = Revogue;
    const wrap = app.querySelector('#admin-listings-table-wrap');

    const renderTable = (filter) => {
      const list = filter === 'ALL' ? data.listings : data.listings.filter((l) => l.approval_status === filter);
      if (!list.length) {
        wrap.innerHTML = `
          <div class="empty-state">
            <span class="empty-state__icon">${Icons.icon('shirt')}</span>
            <h3>No ${filter.toLowerCase()} listings</h3>
            <p>Switch filter tabs to view other clothing submissions.</p>
          </div>
        `;
        return;
      }

      wrap.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Donor</th>
              <th>Category</th>
              <th>Status</th>
              <th>Submitted</th>
              <th style="text-align:right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (item) => `
                  <tr>
                    <td>
                      <div class="table-item-cell">
                        <img class="table-thumb" src="${UI.escapeHtml(item.image_url)}" alt="${UI.escapeHtml(item.title)}" />
                        <div>
                          <strong style="color:var(--color-forest);">${UI.escapeHtml(item.title)}</strong>
                          <div class="form-hint">Size ${UI.escapeHtml(item.size)} · ${UI.escapeHtml(item.condition)}</div>
                        </div>
                      </div>
                    </td>
                    <td>${UI.escapeHtml(item.donor_name)}</td>
                    <td>${UI.escapeHtml(item.category)}</td>
                    <td>
                      ${UI.statusPill(item.approval_status)}
                      ${item.approval_status === 'APPROVED' ? UI.statusPill(item.availability_status) : ''}
                    </td>
                    <td class="tnum">${UI.formatDate(item.created_at)}</td>
                    <td>
                      <div class="table-actions" style="justify-content:flex-end;">
                        <button type="button" class="btn btn-secondary btn-sm" data-inspect-listing="${UI.escapeHtml(item.cloth_id)}">Review</button>
                        ${
                          item.approval_status === 'PENDING'
                            ? `<button type="button" class="btn btn-approve" data-quick-approve="${UI.escapeHtml(item.cloth_id)}">Approve</button>`
                            : ''
                        }
                      </div>
                    </td>
                  </tr>
                `
              )
              .join('')}
          </tbody>
        </table>
      `;
      bindListingActions(app, data);
    };

    renderTable('PENDING');
    UI.bindFilterChips(app, '#admin-listing-filters .filter-chip', 'data-status', renderTable);
  }

  function bindRequestsTab(app, data) {
    const { Icons, UI, API, Router } = Revogue;
    const listEl = app.querySelector('#admin-requests-list');

    const renderList = (filter) => {
      const filtered = filter === 'ALL' ? data.requests : data.requests.filter((r) => r.status === filter);
      if (!filtered.length) {
        listEl.innerHTML = `
          <div class="empty-state">
            <span class="empty-state__icon">${Icons.icon('fileText')}</span>
            <h3>No ${filter.toLowerCase()} requests</h3>
            <p>Select another status filter to inspect past requests.</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered
        .map((req) => {
          const item = req.clothing;
          const itemAvail = item ? item.availability_status : 'UNAVAILABLE';
          return `
            <article class="record-card">
              <img class="record-card__img" src="${UI.escapeHtml(item ? item.image_url : '')}" alt="" />
              <div>
                <div style="display:flex; align-items:center; gap:0.55rem; flex-wrap:wrap;">
                  <h3 style="font-size:1.12rem;">${UI.escapeHtml(item ? item.title : req.cloth_id)}</h3>
                  ${UI.statusPill(req.status)}
                  ${item ? UI.statusPill(itemAvail) : ''}
                </div>
                <div class="record-card__meta">
                  <span class="tnum">${UI.escapeHtml(req.request_id)}</span>
                  <span>Recipient: <strong>${UI.escapeHtml(req.recipient_name)}</strong> (${UI.escapeHtml(req.recipient_type || 'INDIVIDUAL')})</span>
                  <span>Preference: ${UI.escapeHtml(req.distribution_preference)}</span>
                  <span>${UI.formatDate(req.request_date)}</span>
                </div>
                ${req.message ? `<p style="font-size:var(--text-xs); color:var(--color-ink-secondary); margin-top:0.4rem;">"${UI.escapeHtml(req.message)}"</p>` : ''}
                ${
                  req.status === 'PENDING' && itemAvail !== 'AVAILABLE'
                    ? `<p style="font-size:var(--text-xs); color:var(--status-rejected-ink); margin-top:0.35rem; font-weight:500;">Garment is already ${UI.escapeHtml(itemAvail.toLowerCase())} — cannot approve duplicate allocation.</p>`
                    : ''
                }
              </div>
              <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                ${
                  req.status === 'PENDING'
                    ? `
                      <button type="button" class="btn btn-approve" data-approve-req="${UI.escapeHtml(req.request_id)}" ${itemAvail !== 'AVAILABLE' ? 'disabled title="Item already reserved or distributed"' : ''}>Approve</button>
                      <button type="button" class="btn btn-reject" data-reject-req="${UI.escapeHtml(req.request_id)}">Reject</button>
                    `
                    : req.status === 'APPROVED' && !req.distribution
                    ? `<button type="button" class="btn btn-primary btn-sm" data-schedule-req="${UI.escapeHtml(req.request_id)}">Schedule Distribution</button>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('');

      listEl.querySelectorAll('[data-approve-req]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await API.requests.review(btn.getAttribute('data-approve-req'), 'APPROVED', 'Approved for distribution.');
            UI.showToast('Request approved — item is now Reserved.', 'success');
            Router.renderCurrent();
          } catch (err) {
            UI.showToast(err.message, 'error');
          }
        });
      });

      listEl.querySelectorAll('[data-reject-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const req = data.requests.find((r) => r.request_id === btn.getAttribute('data-reject-req'));
          if (!req) return;
          UI.openDrawer({
            title: 'Reject Request',
            subtitle: `${req.request_id} · ${req.recipient_name}`,
            bodyHtml: `
              <div class="form-field" style="margin-bottom:1rem;">
                <label class="form-label" for="reject-req-remarks">Rejection Remarks <span class="form-label__req">*</span></label>
                <textarea class="form-textarea" id="reject-req-remarks" placeholder="Explain why this request could not be fulfilled..."></textarea>
              </div>
              <button type="button" class="btn btn-reject" id="confirm-reject-req" style="width:100%; padding:0.75rem; font-size:var(--text-sm);">Confirm Rejection</button>
            `,
            onMount: (panel) => {
              panel.querySelector('#confirm-reject-req').addEventListener('click', async () => {
                try {
                  await API.requests.review(req.request_id, 'REJECTED', panel.querySelector('#reject-req-remarks').value);
                  UI.closeModal();
                  UI.showToast('Request rejected.', 'warn');
                  Router.renderCurrent();
                } catch (err) {
                  UI.showToast(err.message, 'error');
                }
              });
            }
          });
        });
      });

      listEl.querySelectorAll('[data-schedule-req]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const req = data.requests.find((r) => r.request_id === btn.getAttribute('data-schedule-req'));
          if (req) openCreateDistributionDrawer(req, () => Router.navigate('#/admin/distributions'));
        });
      });
    };

    renderList('PENDING');
    UI.bindFilterChips(app, '#admin-request-filters .filter-chip', 'data-status', renderList);
  }

  function bindDistributionsTab(app, data) {
    const { UI, API, Router } = Revogue;

    app.querySelectorAll('[data-schedule-req]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const req = data.requests.find((r) => r.request_id === btn.getAttribute('data-schedule-req'));
        if (req) openCreateDistributionDrawer(req, () => Router.renderCurrent());
      });
    });

    app.querySelectorAll('[data-dist-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const distId = btn.getAttribute('data-dist-action');
        const next = btn.getAttribute('data-next');

        if (next === 'COMPLETED' || next === 'CANCELLED' || next === 'FAILED') {
          const ok = await UI.confirmAction({
            title:
              next === 'COMPLETED'
                ? 'Confirm Handover Completed?'
                : next === 'FAILED'
                ? 'Mark Distribution Failed?'
                : 'Cancel Distribution?',
            message:
              next === 'COMPLETED'
                ? 'Mark this distribution as COMPLETED once the garment has physically been picked up or delivered. This marks the request Fulfilled and the garment Distributed.'
                : 'Marking this distribution as failed or cancelled will close the request and release the garment back to Available stock.',
            confirmLabel:
              next === 'COMPLETED' ? 'Mark Completed' : next === 'FAILED' ? 'Mark Failed' : 'Cancel Distribution',
            tone: next === 'COMPLETED' ? 'primary' : 'danger'
          });
          if (!ok) return;
        }

        const notesByStatus = {
          COMPLETED: 'Handover confirmed by administrator.',
          IN_PROGRESS: 'Garment dispatched / ready at pickup counter.',
          FAILED: 'Handover failed; garment returned to available inventory.',
          CANCELLED: 'Distribution cancelled by administrator.'
        };

        try {
          await API.distributions.updateStatus(distId, next, notesByStatus[next]);
          if (next === 'COMPLETED') UI.triggerLeafBurst(btn);
          UI.showToast(`Distribution updated to ${next.replace('_', ' ').toLowerCase()}.`, 'success');
          Router.renderCurrent();
        } catch (err) {
          UI.showToast(err.message, 'error');
        }
      });
    });
  }

  async function render(app, user, route) {
    const { UI, API } = Revogue;
    const data = await API.admin.getOverview();

    const pendingListings = data.listings.filter((l) => l.approval_status === 'PENDING');
    const pendingRequests = data.requests.filter((r) => r.status === 'PENDING');
    const approvedAwaitingDist = data.requests.filter((r) => r.status === 'APPROVED' && !r.distribution);
    const activeDistributions = data.distributions.filter((d) => ['SCHEDULED', 'IN_PROGRESS'].includes(d.status));

    const navItems = [
      { route: '#/admin/dashboard', label: 'Dashboard', icon: 'layoutGrid' },
      { route: '#/admin/listings', label: 'Listings Review', icon: 'shirt', count: pendingListings.length },
      { route: '#/admin/requests', label: 'Requests Review', icon: 'fileText', count: pendingRequests.length },
      { route: '#/admin/distributions', label: 'Distributions', icon: 'truck', count: approvedAwaitingDist.length + activeDistributions.length },
      { route: '#/admin/users', label: 'Users', icon: 'users' }
    ];

    let contentHtml = '';
    if (route === '#/admin/listings') contentHtml = renderListingsSection(data, pendingListings);
    else if (route === '#/admin/requests') contentHtml = renderRequestsSection(data, pendingRequests, approvedAwaitingDist);
    else if (route === '#/admin/distributions') contentHtml = renderDistributionsSection(data, approvedAwaitingDist);
    else if (route === '#/admin/users') contentHtml = renderUsersSection(data);
    else contentHtml = renderOverviewSection(data, pendingListings, pendingRequests, activeDistributions);

    app.innerHTML = UI.renderDashboardShell({
      user,
      navItems,
      activeRoute: route,
      roleLabel: 'Admin',
      contentHtml
    });

    UI.bindDashboardShellEvents(app);
    UI.animateCounters(app);
    UI.initScrollAnimations(app, { isLanding: false });
    bindListingActions(app, data);

    if (route === '#/admin/listings') bindListingsTab(app, data);
    if (route === '#/admin/requests') bindRequestsTab(app, data);
    if (route === '#/admin/distributions') bindDistributionsTab(app, data);
  }

  Revogue.Views.Admin = { render };
})(window);
