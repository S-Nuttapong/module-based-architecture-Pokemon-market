/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['images.pokemontcg.io'],
    // the legacy Netlify image handler for Next 12 fails, so load cards straight from their CDN
    unoptimized: true
  },
  async redirects() {
    return [{ source: '/', destination: '/cards/1', permanent: false }]
  }
}

module.exports = nextConfig
