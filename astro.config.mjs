// Loading environment variables from .env files
// https://docs.astro.build/en/guides/configuring-astro/#environment-variables
import { defineConfig } from "astro/config";
import sanity from "@sanity/astro";
import react from "@astrojs/react";
import { loadEnv } from "vite";
import netlify from '@astrojs/netlify';
import icon from "astro-icon";


const {
  PUBLIC_SANITY_PROJECT_ID,
  PUBLIC_SANITY_DATASET,
  PUBLIC_SANITY_USE_CDN,
} = loadEnv(import.meta.env.MODE, process.cwd(), "");


// @sanity/astro dwingt in dev één versie van @sanity/ui af. De Studio draait op
// v4 en Visual Editing op zijn eigen v3, dus dan start /admin niet. Zonder die
// regel krijgt elk pakket zijn eigen versie, net als in de productiebuild.
const eigenSanityUi = {
  name: "eigen-sanity-ui",
  apply: "serve",
  enforce: "post",
  config(config) {
    if (config.resolve?.dedupe) {
      config.resolve.dedupe = config.resolve.dedupe.filter((naam) => naam !== "@sanity/ui");
    }
  },
};

export default defineConfig({
  vite: {
    plugins: [eigenSanityUi],
    css: {
      preprocessorOptions: {
        scss: {
          // utopia-core-scss gebruikt nog de oude if(). Die waarschuwing
          // komt uit een dependency; die van onze eigen stylesheets blijven.
          // https://sass-lang.com/documentation/breaking-changes/if-function/
          quietDeps: true,
        },
      },
    },
    ssr: {
      noExternal: ['styled-components'],
    },
    optimizeDeps: {
      include: ['styled-components'],
      exclude: [
        'PostMessageRefreshMutations',
        'PostMessagePreviewSnapshots',
        'PresentationToolGrantsCheck',
        'refractor',
      ],
    },
  },
  integrations: [
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: "2023-05-31",
      studioBasePath: "/admin",
      useCdn: PUBLIC_SANITY_USE_CDN === "true",
      stega: {
        studioUrl: "/admin",
      },
    }),
    react(),
    icon()
  ],
  output: 'server',
  adapter: netlify({
    imageCDN: false,
  }),
  image: {
    domains: ['sanity.io'],
    remotePatterns: [{
    protocol: 'https',
    hostname: '**.sanity.io',
  }],
  },
});
