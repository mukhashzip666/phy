/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    "dania-unreadable-destiny.ngrok-free.dev",
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
    "*.ngrok.io",
    "*.ngrok.app",
    "localhost",
    "127.0.0.1",
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
