/** @type {import('next').NextConfig} */
const securityHeaders = [
  {key: "Content-Security-Policy", value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ")},
  {key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload"},
  {key: "X-Content-Type-Options", value: "nosniff"},
  {key: "X-Frame-Options", value: "DENY"},
  {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
  {key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()"},
  {key: "Cross-Origin-Opener-Policy", value: "same-origin"},
  {key: "Cross-Origin-Resource-Policy", value: "same-origin"},
];
const isPages = process.env.GITHUB_PAGES === "true";
export default isPages
  ? {
      // Static copy for GitHub Pages; API logic runs client-side via
      // lib/client-api.ts. Vercel deployment is unchanged.
      reactStrictMode: true,
      output: "export",
      basePath: "/ai-interview-os",
      images: { unoptimized: true },
    }
  : {
      reactStrictMode: true,
      async headers() {
        return [{source: "/:path*", headers: securityHeaders}];
      },
    };
