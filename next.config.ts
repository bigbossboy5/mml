import path from 'path'
import { type NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // 👇 add this block
  webpack(config, { isServer }) {
    // preserve any existing aliases
    config.resolve.alias = {
      ...(config.resolve.alias as Record<string, string>),
      // map '@' to your `src/` folder
      '@': path.resolve(__dirname, 'src'),
    }
    return config
  },
}

export default nextConfig
