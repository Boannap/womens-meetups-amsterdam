import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Other websites may NOT show our pages inside a frame (protects the sign-up form and dashboard against clickjacking),
  // except the ticket widget /embed and /nl/embed, which is made for that.
  async headers() {
    return [
      {
        source: "/:path((?!embed$|nl/embed$).*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      { source: "/embed", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] },
      { source: "/nl/embed", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] },
    ];
  },
};

export default nextConfig;
