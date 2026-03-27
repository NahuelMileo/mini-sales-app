/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  // Redirige /api/* al backend sin exponer la URL real al browser → sin CORS.
  // En Docker usa la variable BACKEND_URL (http://backend:3001).
  // En local sin Docker apunta a localhost:3001.
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL || "http://localhost:3001";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
