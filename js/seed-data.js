/* ==========================================================================
   Revogue Curated Demo Seed Data (Aligned to Developer Handoff Entities)
   ========================================================================== */

(function (global) {
  'use strict';

  const Revogue = (global.Revogue = global.Revogue || {});

  function createSeedState() {
    return {
      users: [
        {
          user_id: 'U1000',
          name: 'Rohan Mehta',
          email: 'admin@revogue.demo',
          password_hash: 'demo123',
          phone: '+91 98100 00001',
          address: 'Revogue Redistribution Hub, Indiranagar, Bengaluru',
          role: 'ADMIN',
          recipient_type: null,
          created_at: '2026-10-01T09:00:00Z'
        },
        {
          user_id: 'U1001',
          name: 'Arush Sharma',
          email: 'arush@revogue.demo',
          password_hash: 'demo123',
          phone: '+91 98450 21490',
          address: '14 Palm Grove Lane, Koramangala, Bengaluru',
          role: 'DONOR',
          recipient_type: null,
          created_at: '2026-10-12T10:30:00Z'
        },
        {
          user_id: 'U1002',
          name: 'Priya Nair',
          email: 'priya@revogue.demo',
          password_hash: 'demo123',
          phone: '+91 98862 77310',
          address: '82 Residency Road, Bengaluru',
          role: 'DONOR',
          recipient_type: null,
          created_at: '2026-10-18T14:15:00Z'
        },
        {
          user_id: 'U1003',
          name: 'Maya Verma',
          email: 'maya@revogue.demo',
          password_hash: 'demo123',
          phone: '+91 99001 44520',
          address: '27th Main, HSR Layout, Bengaluru',
          role: 'RECIPIENT',
          recipient_type: 'INDIVIDUAL',
          created_at: '2026-10-20T11:00:00Z'
        },
        {
          user_id: 'U1004',
          name: 'Hope Shelter Collective',
          email: 'hope@revogue.demo',
          password_hash: 'demo123',
          phone: '+91 97412 88901',
          address: 'Community Outreach Wing, Jayanagar, Bengaluru',
          role: 'RECIPIENT',
          recipient_type: 'ORGANIZATION',
          created_at: '2026-10-22T16:40:00Z'
        }
      ],

      admins: [
        {
          admin_id: 'ADM-01',
          user_id: 'U1000',
          created_at: '2026-10-01T09:00:00Z'
        }
      ],

      clothing: [
        {
          cloth_id: 'CL-101',
          donor_user_id: 'U1001',
          title: 'Olive Utility Denim Jacket',
          category: 'Outerwear',
          size: 'M',
          fit: 'Unisex',
          condition: 'GOOD',
          description: 'Structured olive cotton-twill utility jacket with metal snap buttons and twin chest pockets. Freshly laundered and ready to wear.',
          image_url: 'assets/images/item-denim-jacket.jpg',
          approval_status: 'APPROVED',
          availability_status: 'AVAILABLE',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-24T11:20:00Z',
          review_remarks: 'Clean stitching, intact hardware, verified good condition.',
          created_at: '2026-11-23T15:10:00Z'
        },
        {
          cloth_id: 'CL-102',
          donor_user_id: 'U1002',
          title: 'Oatmeal Ribbed Knit Sweater',
          category: 'Knitwear',
          size: 'L',
          fit: 'Men',
          condition: 'GOOD',
          description: 'Soft oatmeal-beige ribbed wool-blend crewneck sweater. Warm mid-weight knit with zero pilling or stretched cuffs.',
          image_url: 'assets/images/item-knit-sweater.jpg',
          approval_status: 'APPROVED',
          availability_status: 'AVAILABLE',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-25T09:45:00Z',
          review_remarks: 'Approved for winter collection.',
          created_at: '2026-11-24T18:00:00Z'
        },
        {
          cloth_id: 'CL-103',
          donor_user_id: 'U1001',
          title: 'Terracotta Organic Hoodie',
          category: 'Outerwear',
          size: 'M',
          fit: 'Unisex',
          condition: 'GOOD',
          description: 'Heavyweight organic cotton fleece pullover hoodie in warm terracotta. Kangaroo pocket and double-lined hood.',
          image_url: 'assets/images/item-terracotta-hoodie.jpg',
          approval_status: 'APPROVED',
          availability_status: 'AVAILABLE',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-26T10:15:00Z',
          review_remarks: 'Approved — high demand seasonal essential.',
          created_at: '2026-11-25T13:30:00Z'
        },
        {
          cloth_id: 'CL-104',
          donor_user_id: 'U1002',
          title: 'Tailored Sand Linen Trousers',
          category: 'Bottoms',
          size: 'M',
          fit: 'Women',
          condition: 'GOOD',
          description: 'Breathable warm-sand linen blend trousers with relaxed straight leg and concealed side zip.',
          image_url: 'assets/images/item-linen-trousers.jpg',
          approval_status: 'APPROVED',
          availability_status: 'AVAILABLE',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-27T12:00:00Z',
          review_remarks: 'Crisp hem and clean fabric.',
          created_at: '2026-11-26T17:20:00Z'
        },
        {
          cloth_id: 'CL-105',
          donor_user_id: 'U1001',
          title: 'Sage Quilted Chore Overshirt',
          category: 'Outerwear',
          size: 'L',
          fit: 'Unisex',
          condition: 'GOOD',
          description: 'Lightly quilted sage-green cotton overshirt with matte buttons. Worn twice, freshly steamed.',
          image_url: 'assets/images/item-sage-overshirt.jpg',
          approval_status: 'PENDING',
          availability_status: 'UNAVAILABLE',
          reviewed_by_admin_id: null,
          reviewed_at: null,
          review_remarks: '',
          created_at: '2026-12-01T08:45:00Z'
        },
        {
          cloth_id: 'CL-106',
          donor_user_id: 'U1001',
          title: 'Rust Cotton Crewneck Tee',
          category: 'Tops',
          size: 'S',
          fit: 'Unisex',
          condition: 'GOOD',
          description: 'Relaxed fit rust cotton tee suitable for everyday layering.',
          image_url: 'assets/images/item-rust-tee.jpg',
          approval_status: 'REJECTED',
          availability_status: 'UNAVAILABLE',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-28T16:10:00Z',
          review_remarks: 'Collar ribbing showed noticeable stretching upon photo inspection; unable to list under Good condition.',
          created_at: '2026-11-27T11:05:00Z'
        },
        {
          cloth_id: 'CL-107',
          donor_user_id: 'U1002',
          title: 'Classic Indigo Denim Overshirt',
          category: 'Tops',
          size: 'M',
          fit: 'Men',
          condition: 'GOOD',
          description: 'Medium-wash indigo denim button-down overshirt with reinforced cuffs.',
          image_url: 'assets/images/item-denim-shirt.jpg',
          approval_status: 'APPROVED',
          availability_status: 'RESERVED',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-20T10:00:00Z',
          review_remarks: 'Verified and approved.',
          created_at: '2026-11-19T14:20:00Z'
        },
        {
          cloth_id: 'CL-108',
          donor_user_id: 'U1001',
          title: 'Warm Ivory Handloom Tunic',
          category: 'Dresses & Ethnic',
          size: 'M',
          fit: 'Women',
          condition: 'GOOD',
          description: 'Minimalist handloom cotton tunic in warm ivory with subtle wooden buttons and side slits.',
          image_url: 'assets/images/item-ivory-tunic.jpg',
          approval_status: 'APPROVED',
          availability_status: 'DISTRIBUTED',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-10T09:30:00Z',
          review_remarks: 'Verified handloom cotton in excellent shape.',
          created_at: '2026-11-09T12:10:00Z'
        }
      ],

      requests: [
        {
          request_id: 'REQ-201',
          recipient_user_id: 'U1004',
          cloth_id: 'CL-101',
          request_date: '2026-12-01T09:15:00Z',
          status: 'PENDING',
          message: 'Needed for a young adult entering a vocational training workshop next week.',
          distribution_preference: 'DELIVERY',
          reviewed_by_admin_id: null,
          reviewed_at: null,
          review_remarks: ''
        },
        {
          request_id: 'REQ-202',
          recipient_user_id: 'U1003',
          cloth_id: 'CL-107',
          request_date: '2026-11-22T11:30:00Z',
          status: 'APPROVED',
          message: 'Would appreciate this overshirt for daily college commute.',
          distribution_preference: 'PICKUP',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-23T14:00:00Z',
          review_remarks: 'Approved for pickup at Indiranagar Hub.'
        },
        {
          request_id: 'REQ-203',
          recipient_user_id: 'U1003',
          cloth_id: 'CL-108',
          request_date: '2026-11-12T10:20:00Z',
          status: 'FULFILLED',
          message: 'Suitable for community teaching internship.',
          distribution_preference: 'PICKUP',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-13T09:40:00Z',
          review_remarks: 'Approved and handed over.'
        },
        {
          request_id: 'REQ-204',
          recipient_user_id: 'U1004',
          cloth_id: 'CL-104',
          request_date: '2026-11-28T15:00:00Z',
          status: 'REJECTED',
          message: 'Requesting for shelter wardrobe.',
          distribution_preference: 'DELIVERY',
          reviewed_by_admin_id: 'ADM-01',
          reviewed_at: '2026-11-29T10:15:00Z',
          review_remarks: 'Delivery route outside current NGO batch window; item remains available for individual pickup.'
        }
      ],

      distributions: [
        {
          dist_id: 'DST-301',
          request_id: 'REQ-202',
          handled_by_admin_id: 'ADM-01',
          distribution_date: '2026-12-03',
          quantity: 1,
          delivery_mode: 'PICKUP',
          status: 'SCHEDULED',
          remarks: 'Packed and labelled at Indiranagar Hub front desk.',
          created_at: '2026-11-24T09:00:00Z',
          completed_at: null
        },
        {
          dist_id: 'DST-302',
          request_id: 'REQ-203',
          handled_by_admin_id: 'ADM-01',
          distribution_date: '2026-11-15',
          quantity: 1,
          delivery_mode: 'PICKUP',
          status: 'COMPLETED',
          remarks: 'Recipient collected item in person; handover signed.',
          created_at: '2026-11-13T11:00:00Z',
          completed_at: '2026-11-15T16:45:00Z'
        }
      ]
    };
  }

  Revogue.SeedData = { createSeedState };
})(window);
