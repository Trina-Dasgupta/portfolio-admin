/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['dzdw2zccyu2wu.cloudfront.net', 'localhost', 'api.trinadasgupta.in', 'avatars.githubusercontent.com'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
};

export default nextConfig;
