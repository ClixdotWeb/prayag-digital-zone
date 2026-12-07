/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Self-contained server bundle for the Docker image (Coolify deploy).
  output: 'standalone',
  async redirects() {
    return [
      // Lanyards were merged into the "PVC ID Card & Lanyard" product: keep old links working.
      { source: '/product/lanyards', destination: '/product/pvc-id-cards', permanent: true },
      // Book Binding is a service page now, not an orderable product.
      { source: '/product/book-binding', destination: '/book-binding', permanent: true },
      // Reports was merged into the admin dashboard (date range and figures carry over in the query string).
      { source: '/admin/reports', destination: '/admin/dashboard', permanent: false },
      // The admin Quotations page was removed: quote requests arrive in Admin → Messages.
      { source: '/admin/quotes', destination: '/admin/notifications', permanent: false },
      // "Messages" is called "Notifications" now.
      { source: '/admin/messages', destination: '/admin/notifications', permanent: false },
      // The "Staff & roles" page was removed (roles are switched with "View as").
      { source: '/admin/users', destination: '/admin/dashboard', permanent: false },
      // The Production screen was removed: jobs are moved on from the order page.
      { source: '/production', destination: '/admin/orders?status=production', permanent: false },
      // "Coupons" is called "Offers" now.
      { source: '/admin/coupons', destination: '/admin/offers', permanent: false },
      { source: '/account/quotes', destination: '/account', permanent: false },
    ];
  },
};
export default nextConfig;
