/* ==========================================================================
   Revogue Donor Experience (Dashboard, Add Clothing, My Donations, Profile)
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});
  Revogue.Views = Revogue.Views || {};

  function buildDonorTimeline(item) {
    const { UI } = Revogue;
    const steps = [
      {
        title: 'Submitted by Donor',
        meta: `Listed on ${UI.formatDate(item.created_at)} · Good condition declared`,
        state: 'done'
      }
    ];

    if (item.approval_status === 'PENDING') {
      steps.push(
        { title: 'Admin Quality Review', meta: 'Awaiting administrator verification', state: 'current' },
        { title: 'Marketplace & Request', meta: 'Will appear to recipients once approved', state: 'upcoming' },
        { title: 'Handover Completed', meta: 'Pending approval & recipient match', state: 'upcoming' }
      );
      return steps;
    }

    if (item.approval_status === 'REJECTED') {
      steps.push({
        title: 'Listing Rejected',
        meta: `${UI.formatDate(item.reviewed_at)} — ${item.review_remarks || 'Did not meet listing criteria.'}`,
        state: 'rejected'
      });
      return steps;
    }

    steps.push({
      title: 'Approved by Admin',
      meta: `${UI.formatDate(item.reviewed_at)} — ${item.review_remarks || 'Verified'}`,
      state: 'done'
    });

    if (item.availability_status === 'AVAILABLE') {
      steps.push(
        {
          title: 'Live in Marketplace',
          meta: item.active_request_status === 'PENDING'
            ? 'A recipient request is pending admin review'
            : 'Available for recipient requests',
          state: 'current'
        },
        { title: 'Handover Completed', meta: 'Awaiting recipient match & distribution', state: 'upcoming' }
      );
    } else if (item.availability_status === 'RESERVED') {
      steps.push(
        {
          title: 'Reserved for Recipient',
          meta: item.distribution_status
            ? `Distribution ${item.distribution_status.toLowerCase()} (${item.distribution_mode}, ${UI.formatDate(item.distribution_date)})`
            : 'Request approved; distribution scheduling in progress',
          state: 'current'
        },
        { title: 'Handover Completed', meta: 'Pending final handover confirmation', state: 'upcoming' }
      );
    } else if (item.availability_status === 'DISTRIBUTED') {
      steps.push(
        { title: 'Matched with Recipient', meta: 'Recipient request approved & fulfilled', state: 'done' },
        {
          title: 'Handover Completed',
          meta: item.distribution_date
            ? `Delivered via ${item.distribution_mode} on ${UI.formatDate(item.distribution_date)}`
            : 'Clothing successfully redistributed',
          state: 'done'
        }
      );
    }

    return steps;
  }

  function openDonorListingDrawer(item) {
    const { UI, Icons } = Revogue;
    const statusToShow = item.approval_status === 'APPROVED' ? item.availability_status : item.approval_status;

    UI.openDrawer({
      title: item.title,
      subtitle: `${item.cloth_id} · Submitted ${UI.formatDate(item.created_at)}`,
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
          <div><span>Fit</span><strong>${UI.escapeHtml(item.fit || 'Unisex')}</strong></div>
        </div>

        <p class="drawer-desc">${UI.escapeHtml(item.description)}</p>

        ${
          item.review_remarks
            ? `
              <div class="notice-banner ${item.approval_status === 'REJECTED' ? 'notice-banner--danger' : ''}" style="margin-bottom:1.25rem;">
                ${Icons.icon(item.approval_status === 'REJECTED' ? 'alertCircle' : 'shield')}
                <div>
                  <strong>Admin Remarks (${UI.escapeHtml(statusToShow)}):</strong>
                  <div>${UI.escapeHtml(item.review_remarks)}</div>
                </div>
              </div>
            `
            : ''
        }

        <h3 style="font-size:1.05rem; margin-bottom:0.85rem;">Approval &amp; Handover Timeline</h3>
        ${UI.renderTimeline(buildDonorTimeline(item))}
      `
    });
  }

  function renderAddClothingSection() {
    const { Icons, UI, Config } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Add Clothing</h1>
          <p class="dash-header__sub">List a clean, good-condition garment. All submissions enter Pending review before appearing in the marketplace.</p>
        </div>
        <button type="button" class="btn btn-secondary" data-nav="#/donor/donations">Back to My Donations</button>
      </header>

      <section class="panel" style="max-width:820px;">
        <form id="add-clothing-form" class="form-grid" novalidate>
          <div class="form-field form-field--full">
            <label class="form-label" for="cloth-title">Garment Title <span class="form-label__req">*</span></label>
            <input class="form-input" id="cloth-title" name="title" type="text" placeholder="e.g., Olive Utility Denim Jacket" required />
          </div>

          <div class="form-field">
            <label class="form-label" for="cloth-category">Category <span class="form-label__req">*</span></label>
            <select class="form-select" id="cloth-category" name="category" required>
              <option value="">Select category...</option>
              ${Config.CATEGORIES.map((c) => `<option value="${UI.escapeHtml(c)}">${UI.escapeHtml(c)}</option>`).join('')}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="cloth-size">Size <span class="form-label__req">*</span></label>
            <select class="form-select" id="cloth-size" name="size" required>
              <option value="">Select size...</option>
              ${Config.SIZES.map((s) => `<option value="${UI.escapeHtml(s)}">${UI.escapeHtml(s)}</option>`).join('')}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="cloth-fit">Fit / Style</label>
            <select class="form-select" id="cloth-fit" name="fit">
              ${Config.FITS.map((f) => `<option value="${UI.escapeHtml(f)}">${UI.escapeHtml(f)}</option>`).join('')}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="cloth-condition">Condition <span class="form-label__req">*</span></label>
            <select class="form-select" id="cloth-condition" name="condition" required>
              ${Config.CONDITIONS.map((c) => `<option value="${c.value}">${UI.escapeHtml(c.label)}</option>`).join('')}
            </select>
          </div>

          <div class="form-field form-field--full" id="condition-warning" style="display:none;">
            <div class="notice-banner notice-banner--danger">
              ${Icons.icon('alertCircle')}
              <span><strong>Good condition required:</strong> Revogue only accepts clean, wearable clothing in <strong>Good</strong> condition. Fair or damaged items cannot be submitted.</span>
            </div>
          </div>

          <div class="form-field form-field--full">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label class="form-label" for="cloth-desc">Description <span class="form-label__req">*</span></label>
              <span class="form-hint tnum" id="cloth-desc-count">0 chars (min 10)</span>
            </div>
            <textarea class="form-textarea" id="cloth-desc" name="description" placeholder="Describe fabric, color, fit, and any care details..." required></textarea>
          </div>

          <div class="form-field form-field--full">
            <label class="form-label">Garment Photograph <span class="form-label__req">*</span></label>
            <div class="upload-dropzone" id="photo-dropzone" tabindex="0" role="button" aria-label="Upload garment photograph">
              <input type="file" id="cloth-photo-input" accept="image/*" class="sr-only" />
              <div class="upload-dropzone__icon">${Icons.icon('upload')}</div>
              <div style="font-size:var(--text-sm); font-weight:500; color:var(--color-forest);">Click to upload or drag &amp; drop a garment photo</div>
              <div class="form-hint" style="margin-top:0.2rem;">JPG, PNG, or WebP · Automatically optimized for preview</div>
            </div>

            <div id="photo-preview-wrap" style="display:none; margin-top:0.75rem;"></div>

            <div style="margin-top:0.75rem;">
              <span class="form-hint">Or pick a studio sample photo for quick demo testing:</span>
              <div class="sample-picker">
                ${Config.SAMPLE_GARMENTS.map(
                  (sample) => `
                    <button type="button" class="sample-picker__thumb" data-sample-url="${sample.url}" title="${UI.escapeHtml(sample.label)}">
                      <img src="${sample.url}" alt="${UI.escapeHtml(sample.label)}" />
                    </button>
                  `
                ).join('')}
              </div>
            </div>
          </div>

          <div class="form-field form-field--full" style="display:flex; justify-content:flex-end; gap:0.75rem; padding-top:0.5rem;">
            <button type="button" class="btn btn-secondary" data-nav="#/donor/dashboard">Cancel</button>
            <button type="submit" class="btn btn-primary btn-lg" id="submit-clothing-btn">Submit for Review</button>
          </div>
        </form>
      </section>
    `;
  }

  function renderDonationsSection(listings, counts) {
    const { Icons } = Revogue;
    const distributedCount = listings.filter((i) => i.availability_status === 'DISTRIBUTED').length;

    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">My Donations</h1>
          <p class="dash-header__sub">Track admin approval, remarks, and handover status for every item you've listed.</p>
        </div>
        <button type="button" class="btn btn-primary" data-nav="#/donor/add">
          ${Icons.icon('plus')}
          <span>Add Clothing</span>
        </button>
      </header>

      <div class="chip-row" id="donor-filter-chips">
        <button type="button" class="filter-chip is-active" data-filter="ALL">All (${counts.total})</button>
        <button type="button" class="filter-chip" data-filter="APPROVED">Approved (${counts.approved})</button>
        <button type="button" class="filter-chip" data-filter="PENDING">Pending (${counts.pending})</button>
        <button type="button" class="filter-chip" data-filter="DISTRIBUTED">Distributed (${distributedCount})</button>
        <button type="button" class="filter-chip" data-filter="REJECTED">Rejected (${counts.rejected})</button>
      </div>

      <div id="donor-donations-grid" class="cards-grid"></div>
    `;
  }

  function renderProfileSection(user) {
    const { Icons, UI } = Revogue;
    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Donor Profile</h1>
          <p class="dash-header__sub">Manage your contact details used for donation coordination.</p>
        </div>
      </header>

      <section class="panel" style="max-width:660px;">
        <div class="notice-banner" style="margin-bottom:1.25rem;">
          ${Icons.icon('shield')}
          <span>Your email, phone number, and address are kept strictly private and are never shown on public or recipient listings.</span>
        </div>
        <form id="donor-profile-form" class="form-grid">
          <div class="form-field form-field--full">
            <label class="form-label" for="prof-name">Full Name</label>
            <input class="form-input" id="prof-name" name="name" value="${UI.escapeHtml(user.name)}" required />
          </div>
          <div class="form-field">
            <label class="form-label" for="prof-email">Email</label>
            <input class="form-input" id="prof-email" value="${UI.escapeHtml(user.email)}" disabled />
          </div>
          <div class="form-field">
            <label class="form-label" for="prof-phone">Phone</label>
            <input class="form-input" id="prof-phone" name="phone" value="${UI.escapeHtml(user.phone)}" required />
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="prof-address">Address</label>
            <input class="form-input" id="prof-address" name="address" value="${UI.escapeHtml(user.address)}" required />
          </div>
          <div class="form-field form-field--full" style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </section>
    `;
  }

  function renderOverviewSection(user, listings, counts) {
    const { Icons, UI } = Revogue;
    const recent = listings.slice(0, 4);

    return `
      <header class="dash-header">
        <div>
          <h1 class="dash-header__title">Good to see you, ${UI.escapeHtml(user.name.split(' ')[0])}</h1>
          <p class="dash-header__sub">Here's the impact and approval status of your donations.</p>
        </div>
        <button type="button" class="btn btn-primary" data-nav="#/donor/add">
          ${Icons.icon('plus')}
          <span>Add Clothing</span>
        </button>
      </header>

      <section class="kpi-grid">
        ${UI.renderKpiCard({ icon: 'shirt', value: counts.total, label: 'Total Listings', tone: 'linen' })}
        ${UI.renderKpiCard({ icon: 'check', value: counts.approved, label: 'Approved', tone: 'sage' })}
        ${UI.renderKpiCard({ icon: 'clock', value: counts.pending, label: 'Pending', tone: 'amber' })}
        ${UI.renderKpiCard({ icon: 'x', value: counts.rejected, label: 'Rejected', tone: 'rose' })}
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2>My Donations</h2>
          <button type="button" class="section-link" style="background:none; border:none;" data-nav="#/donor/donations">
            <span>View All</span>
            ${Icons.icon('arrowRight')}
          </button>
        </div>

        ${
          recent.length
            ? `
              <div class="cards-grid">
                ${recent
                  .map((item) => {
                    const badge = item.approval_status === 'APPROVED' ? item.availability_status : item.approval_status;
                    return UI.renderGarmentCard(item, {
                      showSave: false,
                      overlayPill: false,
                      footerHtml: `
                        ${UI.statusPill(badge)}
                        <button type="button" class="btn btn-ghost btn-sm" data-open-item="${UI.escapeHtml(item.cloth_id)}">Details</button>
                      `
                    });
                  })
                  .join('')}
              </div>
            `
            : `
              <div class="empty-state">
                <span class="empty-state__icon">${Icons.icon('shirt')}</span>
                <h3>No clothing listed yet</h3>
                <p>Upload your first good-condition garment to give it a second life.</p>
                <button type="button" class="btn btn-primary" data-nav="#/donor/add">Add Clothing</button>
              </div>
            `
        }
      </section>
    `;
  }

  function bindItemDrawers(app, listings) {
    app.querySelectorAll('[data-open-item]').forEach((el) => {
      el.addEventListener('click', () => {
        const item = listings.find((i) => i.cloth_id === el.getAttribute('data-open-item'));
        if (item) openDonorListingDrawer(item);
      });
    });
  }

  function bindDonationsFilter(app, listings) {
    const { Icons, UI } = Revogue;
    const grid = app.querySelector('#donor-donations-grid');

    const renderFiltered = (filter) => {
      const filtered =
        filter === 'ALL'
          ? listings
          : filter === 'DISTRIBUTED'
          ? listings.filter((i) => i.availability_status === 'DISTRIBUTED')
          : listings.filter((i) => i.approval_status === filter);

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <span class="empty-state__icon">${Icons.icon('shirt')}</span>
            <h3>No ${filter.toLowerCase()} donations</h3>
            <p>Try another filter or list a new garment.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = filtered
        .map((item) => {
          const badge = item.approval_status === 'APPROVED' ? item.availability_status : item.approval_status;
          return UI.renderGarmentCard(item, {
            showSave: false,
            overlayPill: false,
            showDesc: true,
            footerHtml: `
              ${UI.statusPill(badge)}
              <button type="button" class="btn btn-secondary btn-sm" data-open-item="${UI.escapeHtml(item.cloth_id)}">Track</button>
            `
          });
        })
        .join('');
      bindItemDrawers(app, listings);
    };

    renderFiltered('ALL');
    UI.bindFilterChips(app, '#donor-filter-chips .filter-chip', 'data-filter', renderFiltered);
  }

  function bindAddClothingForm(app) {
    const { UI, API, Router } = Revogue;
    const form = app.querySelector('#add-clothing-form');
    const condSelect = app.querySelector('#cloth-condition');
    const condWarn = app.querySelector('#condition-warning');
    const submitBtn = app.querySelector('#submit-clothing-btn');
    const dropzone = app.querySelector('#photo-dropzone');
    const fileInput = app.querySelector('#cloth-photo-input');
    const previewWrap = app.querySelector('#photo-preview-wrap');
    const descArea = app.querySelector('#cloth-desc');
    const descCount = app.querySelector('#cloth-desc-count');
    let selectedImageData = '';

    const setPreview = (src, label) => {
      selectedImageData = src;
      previewWrap.style.display = 'block';
      previewWrap.innerHTML = `
        <div class="upload-preview">
          <img class="upload-preview__img" src="${src}" alt="Selected garment preview" />
          <div style="flex:1;">
            <strong style="font-size:var(--text-sm); color:var(--color-forest);">Photo ready</strong>
            <p class="form-hint">${UI.escapeHtml(label || 'Uploaded image')}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="clear-photo-btn">Remove</button>
        </div>
      `;
      previewWrap.querySelector('#clear-photo-btn').addEventListener('click', () => {
        selectedImageData = '';
        previewWrap.style.display = 'none';
        previewWrap.innerHTML = '';
        fileInput.value = '';
        app.querySelectorAll('.sample-picker__thumb').forEach((b) => b.classList.remove('is-selected'));
      });
    };

    const handleFileUpload = async (file) => {
      if (!file) return;
      try {
        const dataUrl = await UI.compressImageFile(file);
        setPreview(dataUrl, file.name);
      } catch (err) {
        UI.showToast(err.message, 'error');
      }
    };

    condSelect.addEventListener('change', () => {
      const isGood = condSelect.value === 'GOOD';
      condWarn.style.display = isGood ? 'none' : 'block';
      submitBtn.disabled = !isGood;
    });

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      handleFileUpload(e.dataTransfer && e.dataTransfer.files[0]);
    });
    fileInput.addEventListener('change', () => handleFileUpload(fileInput.files && fileInput.files[0]));

    app.querySelectorAll('.sample-picker__thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.querySelectorAll('.sample-picker__thumb').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        setPreview(btn.getAttribute('data-sample-url'), btn.getAttribute('title'));
      });
    });

    if (descArea && descCount) {
      descArea.addEventListener('input', () => {
        descCount.textContent = `${descArea.value.trim().length} chars (min 10)`;
      });
    }

    UI.bindClearErrorsOnInput(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      UI.clearFormErrors(form);

      const fd = new FormData(form);
      const payload = {
        title: String(fd.get('title') || '').trim(),
        category: fd.get('category'),
        size: fd.get('size'),
        fit: fd.get('fit'),
        condition: fd.get('condition'),
        description: String(fd.get('description') || '').trim(),
        image_url: selectedImageData
      };

      if (payload.title.length < 3) UI.showFieldError(form, '#cloth-title', 'Please enter a garment title (at least 3 characters).');
      if (!payload.category) UI.showFieldError(form, '#cloth-category', 'Please select a clothing category.');
      if (!payload.size) UI.showFieldError(form, '#cloth-size', 'Please select a size.');
      if (payload.description.length < 10) UI.showFieldError(form, '#cloth-desc', 'Please write at least 10 characters describing the item.');

      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (!payload.image_url) {
        UI.showToast('Please upload a garment photograph or choose a studio sample.', 'error');
        dropzone.focus();
        return;
      }

      try {
        await API.clothing.createListing(payload);
        UI.triggerLeafBurst(submitBtn);
        UI.showToast('Clothing submitted! It is now Pending admin review.', 'success');
        Router.navigate('#/donor/donations');
      } catch (err) {
        UI.showToast(err.message, 'error');
      }
    });
  }

  async function render(app, user, route) {
    const { UI, API, Router } = Revogue;
    const listings = await API.clothing.getDonorListings();

    const counts = {
      total: listings.length,
      approved: listings.filter((i) => i.approval_status === 'APPROVED').length,
      pending: listings.filter((i) => i.approval_status === 'PENDING').length,
      rejected: listings.filter((i) => i.approval_status === 'REJECTED').length
    };

    const navItems = [
      { route: '#/donor/dashboard', label: 'Dashboard', icon: 'layoutGrid' },
      { route: '#/donor/donations', label: 'My Donations', icon: 'shirt', count: counts.total },
      { route: '#/donor/add', label: 'Add Clothing', icon: 'plus' },
      { route: '#/donor/profile', label: 'Profile', icon: 'user' }
    ];

    let contentHtml = '';
    if (route === '#/donor/add') contentHtml = renderAddClothingSection();
    else if (route === '#/donor/donations') contentHtml = renderDonationsSection(listings, counts);
    else if (route === '#/donor/profile') contentHtml = renderProfileSection(user);
    else contentHtml = renderOverviewSection(user, listings, counts);

    app.innerHTML = UI.renderDashboardShell({
      user,
      navItems,
      activeRoute: route,
      roleLabel: 'Donor',
      contentHtml
    });

    UI.bindDashboardShellEvents(app);
    UI.animateCounters(app);
    UI.initScrollAnimations(app, { isLanding: false });
    bindItemDrawers(app, listings);

    if (route === '#/donor/donations') bindDonationsFilter(app, listings);
    if (route === '#/donor/add') bindAddClothingForm(app);

    if (route === '#/donor/profile') {
      const form = app.querySelector('#donor-profile-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await API.auth.updateProfile({
            name: fd.get('name'),
            phone: fd.get('phone'),
            address: fd.get('address')
          });
          UI.showToast('Profile updated.', 'success');
          Router.renderCurrent();
        } catch (err) {
          UI.showToast(err.message, 'error');
        }
      });
    }
  }

  Revogue.Views.Donor = { render };
})(window);
