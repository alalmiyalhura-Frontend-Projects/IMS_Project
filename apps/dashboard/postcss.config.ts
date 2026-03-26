import type { Config } from 'postcss-load-config';

/**
 * PostCSS Configuration
 * This file exports the PostCSS configuration for the project.
 * It includes the Tailwind CSS and Autoprefixer plugins.
 */
const config: Config = {
  plugins: {
    /**
     * Tailwind CSS v4 PostCSS Plugin
     * Plugin moved to a separate package: @tailwindcss/postcss
     */
    '@tailwindcss/postcss': {},

    /**
     * Autoprefixer Plugin
     * Automatically adds vendor prefixes to CSS rules
     */
    autoprefixer: {},
  },
};

export default config;
