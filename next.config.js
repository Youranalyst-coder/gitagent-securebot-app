/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@open-gitagent/gitagent"],
  },
};

module.exports = nextConfig;
