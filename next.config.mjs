/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Withdrawn Constitution drafts: send old links to the Documents page (temporary, reversible).
  async redirects() {
    return [
      { source: '/uploads/yap_proposed_constitution_english.pdf', destination: '/en/documents', permanent: false },
      { source: '/uploads/yap_proposed_constitution_english_revised.pdf', destination: '/en/documents', permanent: false }
    ];
  },
  // Serve the CMS panel at /admin (static file in public/admin).
  async rewrites() {
    return [{ source: '/admin', destination: '/admin/index.html' }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-cache' }] },
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] }
    ];
  }
};
export default nextConfig;
