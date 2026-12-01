/* ==========================================================================
   Revogue Authentication Views (Login & Register + Demo Quick-Fill)
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});
  Revogue.Views = Revogue.Views || {};

  function renderRegisterPane() {
    return `
      <div>
        <h1 style="font-size:1.85rem;">Create an account</h1>
        <p class="form-hint" style="margin-top:0.25rem;">All contact details remain private and are never shown publicly.</p>
      </div>

      <form id="register-form" class="form-grid" novalidate>
        <div class="form-field form-field--full">
          <label class="form-label" for="reg-role">I want to join as <span class="form-label__req">*</span></label>
          <select class="form-select" id="reg-role" name="role">
            <option value="DONOR">Donor — List good-condition clothes</option>
            <option value="RECIPIENT">Recipient — Browse &amp; request clothing</option>
          </select>
        </div>

        <div class="form-field form-field--full" id="recipient-type-wrap" style="display:none;">
          <label class="form-label" for="reg-rtype">Recipient Type</label>
          <select class="form-select" id="reg-rtype" name="recipient_type">
            <option value="INDIVIDUAL">Individual</option>
            <option value="ORGANIZATION">Organization / NGO</option>
          </select>
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="reg-name">Full Name or Organization <span class="form-label__req">*</span></label>
          <input class="form-input" id="reg-name" name="name" type="text" placeholder="e.g., Ananya Rao" required />
        </div>

        <div class="form-field">
          <label class="form-label" for="reg-email">Email Address <span class="form-label__req">*</span></label>
          <input class="form-input" id="reg-email" name="email" type="email" placeholder="you@example.com" required />
        </div>

        <div class="form-field">
          <label class="form-label" for="reg-phone">Phone Number <span class="form-label__req">*</span></label>
          <input class="form-input" id="reg-phone" name="phone" type="tel" placeholder="+91 98XXX XXXXX" required />
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="reg-address">Address / Pickup Area <span class="form-label__req">*</span></label>
          <input class="form-input" id="reg-address" name="address" type="text" placeholder="Neighborhood, City" required />
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="reg-password">Password <span class="form-label__req">*</span></label>
          <input class="form-input" id="reg-password" name="password" type="password" minlength="6" placeholder="Minimum 6 characters" required />
        </div>

        <div class="form-field form-field--full">
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Create Account</button>
        </div>
      </form>
      <p class="form-hint">Already have an account? <a href="#/login" style="color:var(--color-forest); font-weight:600; text-decoration:underline;">Log in</a></p>
    `;
  }

  function renderLoginPane() {
    return `
      <div>
        <h1 style="font-size:1.85rem;">Log in</h1>
        <p class="form-hint" style="margin-top:0.25rem;">Enter your credentials or select a demo role below.</p>
      </div>

      <div>
        <div class="form-label" style="margin-bottom:0.45rem;">Quick Demo Access</div>
        <div class="demo-pills">
          <button type="button" class="demo-pill-btn" data-demo-email="arush@revogue.demo">
            <strong>Donor</strong>
            <span>Arush Sharma</span>
          </button>
          <button type="button" class="demo-pill-btn" data-demo-email="maya@revogue.demo">
            <strong>Recipient</strong>
            <span>Maya Verma</span>
          </button>
          <button type="button" class="demo-pill-btn" data-demo-email="admin@revogue.demo">
            <strong>Admin</strong>
            <span>Rohan Mehta</span>
          </button>
        </div>
      </div>

      <form id="login-form" class="form-grid" novalidate>
        <div class="form-field form-field--full">
          <label class="form-label" for="login-email">Email Address <span class="form-label__req">*</span></label>
          <input class="form-input" id="login-email" name="email" type="email" placeholder="arush@revogue.demo" required />
        </div>

        <div class="form-field form-field--full">
          <label class="form-label" for="login-password">Password <span class="form-label__req">*</span></label>
          <input class="form-input" id="login-password" name="password" type="password" placeholder="demo123" required />
        </div>

        <div class="form-field form-field--full">
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Log in to Revogue</button>
        </div>
      </form>
      <p class="form-hint">New to Revogue? <a href="#/register" style="color:var(--color-forest); font-weight:600; text-decoration:underline;">Create an account</a></p>
    `;
  }

  function bindRegisterForm(app) {
    const { UI, API, Router } = Revogue;
    const roleSelect = app.querySelector('#reg-role');
    const rtypeWrap = app.querySelector('#recipient-type-wrap');
    const form = app.querySelector('#register-form');

    roleSelect.addEventListener('change', () => {
      rtypeWrap.style.display = roleSelect.value === 'RECIPIENT' ? 'flex' : 'none';
    });

    UI.bindClearErrorsOnInput(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      UI.clearFormErrors(form);

      const fd = new FormData(form);
      const payload = {
        role: fd.get('role'),
        recipient_type: fd.get('recipient_type'),
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        address: String(fd.get('address') || '').trim(),
        password: String(fd.get('password') || '')
      };

      if (!payload.name) UI.showFieldError(form, '#reg-name', 'Please enter your name or organization.');
      if (!payload.email || !payload.email.includes('@')) UI.showFieldError(form, '#reg-email', 'Please enter a valid email address.');
      if (!payload.phone) UI.showFieldError(form, '#reg-phone', 'Please enter a phone number.');
      if (!payload.address) UI.showFieldError(form, '#reg-address', 'Please enter your address or neighborhood.');
      if (payload.password.length < 6) UI.showFieldError(form, '#reg-password', 'Password must be at least 6 characters.');

      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      try {
        const user = await API.auth.register(payload);
        UI.showToast(`Welcome to Revogue, ${user.name}!`, 'success');
        Router.navigate(Router.getHomeRouteForRole(user.role));
      } catch (err) {
        UI.showToast(err.message, 'error');
      }
    });
  }

  function bindLoginForm(app) {
    const { UI, API, Router } = Revogue;
    const form = app.querySelector('#login-form');
    const emailInput = app.querySelector('#login-email');
    const passInput = app.querySelector('#login-password');

    app.querySelectorAll('[data-demo-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-demo-email');
        emailInput.value = email;
        passInput.value = 'demo123';
        try {
          const user = await API.auth.login(email, 'demo123');
          UI.showToast(`Signed in as ${user.name} (${user.role.toLowerCase()}).`, 'success');
          Router.navigate(Router.getHomeRouteForRole(user.role));
        } catch (err) {
          UI.showToast(err.message, 'error');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const user = await API.auth.login(emailInput.value, passInput.value);
        UI.showToast(`Signed in as ${user.name}.`, 'success');
        Router.navigate(Router.getHomeRouteForRole(user.role));
      } catch (err) {
        UI.showToast(err.message, 'error');
      }
    });
  }

  function render(app, mode) {
    const { Icons } = Revogue;
    const isRegister = mode === 'register';

    app.innerHTML = `
      <header class="site-header">
        <div class="container site-nav">
          <a href="#/" aria-label="Revogue Home">${Icons.brandLogo(false)}</a>
          <div class="site-nav__actions">
            <a href="#/" class="btn btn-ghost">Back to Home</a>
            ${
              isRegister
                ? `<a href="#/login" class="btn btn-secondary">Log in</a>`
                : `<a href="#/register" class="btn btn-primary">Register</a>`
            }
          </div>
        </div>
      </header>

      <main id="main-content" class="container auth-shell view-enter">
        <div class="auth-card">
          <aside class="auth-aside">
            <div>
              ${Icons.brandLogo(true)}
              <h2 style="margin-top:1.5rem;">${isRegister ? 'Join the circular wardrobe.' : 'Welcome back to Revogue.'}</h2>
              <p style="margin-top:0.75rem;">
                ${
                  isRegister
                    ? 'Register as a Donor to list pre-loved garments, or as a Recipient to request verified clothing.'
                    : 'Sign in to manage your clothing donations, browse approved items, or oversee redistribution.'
                }
              </p>
            </div>
            <div class="auth-aside__img">
              <img src="assets/images/brand-tag.jpg" alt="Revogue sustainable hangtag on folded knitwear" />
            </div>
          </aside>

          <section class="auth-form-pane">
            ${isRegister ? renderRegisterPane() : renderLoginPane()}
          </section>
        </div>
      </main>
    `;

    if (isRegister) {
      bindRegisterForm(app);
    } else {
      bindLoginForm(app);
    }
  }

  Revogue.Views.Auth = { render };
})(window);
