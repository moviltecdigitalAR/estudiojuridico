/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost'],
  },
  webpack: (config) => {
    // En monorepo con npm workspaces, fuerza resolucion unica desde la raiz
    // para evitar multiples copias de React/Next.js que rompen el prerender.
    const rootModules = path.resolve(__dirname, '../node_modules');
    config.resolve.modules = [rootModules, 'node_modules'];
    config.resolve.alias = {
      ...config.resolve.alias,
      react: path.resolve(rootModules, 'react'),
      'react-dom': path.resolve(rootModules, 'react-dom'),
      'react-dom/server': path.resolve(rootModules, 'react-dom/server'),
      'react-dom/client': path.resolve(rootModules, 'react-dom/client'),
      next: path.resolve(rootModules, 'next'),
    };
    return config;
  },
};

module.exports = nextConfig;
