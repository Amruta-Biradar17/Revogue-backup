/* ==========================================================================
   Revogue API Client Facade
   Separates Demo localStorage mode (USE_MOCK_API = true) from REST API calls
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});
  const { Config, Storage } = Revogue;

  async function requestJson(path, options) {
    const res = await fetch(`${Config.API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Server request failed.');
    return data;
  }

  function mockCall(fn) {
    return new Promise((resolve, reject) => {
      try {
        resolve(fn());
      } catch (err) {
        reject(err);
      }
    });
  }

  function dispatch(mockFn, path, options) {
    return Config.USE_MOCK_API ? mockCall(mockFn) : requestJson(path, options);
  }

  function jsonBody(method, body) {
    return { method, body: JSON.stringify(body) };
  }

  Revogue.API = {
    isDemoMode: () => Boolean(Config.USE_MOCK_API),

    auth: {
      getSession: () => Storage.getSession(),
      login: (email, password) =>
        dispatch(() => Storage.login(email, password), '/auth/login', jsonBody('POST', { email, password })),
      register: (payload) =>
        dispatch(() => Storage.register(payload), '/auth/register', jsonBody('POST', payload)),
      logout: () =>
        dispatch(() => Storage.logout(), '/auth/logout', { method: 'POST' }),
      updateProfile: (updates) =>
        dispatch(() => Storage.updateProfile(updates), '/auth/profile', jsonBody('PATCH', updates))
    },

    clothing: {
      getMarketplace: () =>
        dispatch(() => Storage.getMarketplaceClothing(), '/clothing'),
      getDonorListings: () =>
        dispatch(() => Storage.getDonorListings(), '/donor/clothing'),
      createListing: (payload) =>
        dispatch(() => Storage.createClothingListing(payload), '/clothing', jsonBody('POST', payload)),
      reviewListing: (clothId, decision, remarks) =>
        dispatch(
          () => Storage.reviewClothing(clothId, decision, remarks),
          `/clothing/${clothId}/review`,
          jsonBody('PATCH', { decision, remarks })
        ),
      getSavedIds: () => Storage.getSavedIds(),
      toggleSaved: (clothId) => Storage.toggleSaved(clothId)
    },

    requests: {
      getMine: () =>
        dispatch(() => Storage.getRecipientRequests(), '/recipient/requests'),
      create: (payload) =>
        dispatch(() => Storage.createRequest(payload), '/requests', jsonBody('POST', payload)),
      cancel: (requestId) =>
        dispatch(() => Storage.cancelRecipientRequest(requestId), `/requests/${requestId}/cancel`, { method: 'PATCH' }),
      review: (requestId, decision, remarks) =>
        dispatch(
          () => Storage.reviewRequest(requestId, decision, remarks),
          `/requests/${requestId}/review`,
          jsonBody('PATCH', { decision, remarks })
        )
    },

    distributions: {
      create: (payload) =>
        dispatch(() => Storage.createDistribution(payload), '/distributions', jsonBody('POST', payload)),
      updateStatus: (distId, status, remarks) =>
        dispatch(
          () => Storage.updateDistributionStatus(distId, status, remarks),
          `/distributions/${distId}/status`,
          jsonBody('PATCH', { status, remarks })
        )
    },

    admin: {
      getOverview: () => dispatch(() => Storage.getAdminOverview(), '/admin/overview')
    },

    stats: {
      getPublic: () => dispatch(() => Storage.getPublicStats(), '/stats/public')
    },

    resetDemoData: () => Storage.resetDemoData()
  };
})(window);
