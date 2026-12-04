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
    ];
  },
};
export default nextConfig;
