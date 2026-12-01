/** @type {import('next').NextConfig} */
const nextConfig = {
  // The code explorer reads the PHP sources in content/repo/ at build time.
  outputFileTracingIncludes: { '/code/[...slug]': ['./content/repo/**/*'] },
};

export default nextConfig;
