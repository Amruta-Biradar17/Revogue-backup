/* ==========================================================================
   Revogue Configuration & Domain Constants
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});

  Revogue.Config = {
    APP_NAME: 'Revogue',
    USE_MOCK_API: true, // Clearly toggles Demo localStorage mode vs. REST backend
    API_BASE_URL: '/api',
    STORAGE_KEY: 'revogue_frontend_state_v1',
    SESSION_KEY: 'revogue_frontend_session_v1',
    SAVED_KEY: 'revogue_frontend_saved_v1',

    CATEGORIES: [
      'Outerwear',
      'Knitwear',
      'Tops',
      'Bottoms',
      'Dresses & Ethnic',
      'Others'
    ],

    SIZES: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'],

    FITS: ['Unisex', 'Women', 'Men', 'Kids'],

    CONDITIONS: [
      { value: 'GOOD', label: 'Good — Clean, wearable, no tears or major stains', accepted: true },
      { value: 'FAIR', label: 'Fair — Minor visible wear or fading', accepted: false },
      { value: 'DAMAGED', label: 'Damaged — Torn, stained, or missing fasteners', accepted: false }
    ],

    DELIVERY_MODES: [
      { value: 'PICKUP', label: 'Self Pickup (Revogue Hub)' },
      { value: 'DELIVERY', label: 'Doorstep Delivery' }
    ],

    ROLES: {
      DONOR: 'DONOR',
      RECIPIENT: 'RECIPIENT',
      ADMIN: 'ADMIN'
    },

    SAMPLE_GARMENTS: [
      { label: 'Olive Jacket', url: 'assets/images/item-denim-jacket.jpg' },
      { label: 'Oatmeal Sweater', url: 'assets/images/item-knit-sweater.jpg' },
      { label: 'Terracotta Hoodie', url: 'assets/images/item-terracotta-hoodie.jpg' },
      { label: 'Indigo Overshirt', url: 'assets/images/item-denim-shirt.jpg' },
      { label: 'Linen Trousers', url: 'assets/images/item-linen-trousers.jpg' },
      { label: 'Sage Overshirt', url: 'assets/images/item-sage-overshirt.jpg' }
    ],

    STATUS_LABELS: {
      PENDING: 'Pending',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
      AVAILABLE: 'Available',
      UNAVAILABLE: 'Unavailable',
      RESERVED: 'Reserved',
      DISTRIBUTED: 'Distributed',
      FULFILLED: 'Fulfilled',
      CANCELLED: 'Cancelled',
      SCHEDULED: 'Scheduled',
      IN_PROGRESS: 'In Progress',
      COMPLETED: 'Completed',
      FAILED: 'Failed'
    }
  };
})(window);
