import type { NextConfig } from 'next';
// Serve the prepared WebP files directly: loading artwork must not depend on
// an on-demand image transformation succeeding for every catalog item.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default config;
