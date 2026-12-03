import { build } from "nuxt";
import * as path from "path";

export default defineNuxtConfig({
  ssr: false,
  devServer: {
    host: "0.0.0.0",
  },
  modules: [
    "@nuxtjs/tailwindcss",
    "@primevue/nuxt-module",
    "@pinia/nuxt",
    "nuxt-file-storage",
    // "nuxt-server-utils",
  ],
  primevue: {
    options: {
      unstyled: true,
    },
    importPT: { as: "Aura", from: path.resolve(__dirname, "./presets/aura/") },
  },

  tailwindcss: {
    config: {
      plugins: [require("tailwindcss-primeui")],
      content: ["./presets/**/*.{js,vue,ts}"],
      darkMode: "class",
    },
  },

  app: {
    head: {
      link: [
        {
          rel: "stylesheet",
          // href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.8.2/css/all.min.css",
        },
      ],
    },
  },

  runtimeConfig: {
    tokenSecret: process.env.NUXT_TOKEN_SECRET,
    tokenExpiration: process.env.NUXT_TOKEN_EXPIRES,
    tokenName: process.env.NUXT_TOKEN_NAME,
    mongodbUri: process.env.MONGODB_URI,
    fileStorageMount: process.env.mount,

    dbHost: process.env.DB_HOST,
    dbPort: process.env.DB_PORT,
    dbUser: process.env.DB_USER,
    dbPassword: process.env.DB_PASSWORD,
    dbName: process.env.DB_NAME,
    mapMode: process.env.MAP_MODE ?? "xml",
    public: {
      SCENARIO_BASE_URL: process.env.SCENARIO_BASE_URL,
      SCENARIO_EVENT_BASE_URL: process.env.SCENARIO_EVENT_BASE_URL,
      API_NODES_BASE_URL: process.env.API_NODES_BASE_URL,
      API_EDGES_BASE_URL: process.env.API_EDGES_BASE_URL,
      API_SIGNALS_BASE_URL: process.env.API_SIGNALS_BASE_URL,
      API_CONNECTIONS_BASE_URL: process.env.API_CONNECTIONS_BASE_URL,
      API_FILES_BASE_URL: process.env.API_FILES_BASE_URL,
      API_SIGUNGU_BASE_URL: process.env.API_SIGUNGU_BASE_URL,
      API_EXPORT_BASE_URL: process.env.API_EXPORT_BASE_URL,
      API_MAP_BASE_URL: process.env.API_MAP_BASE_URL,
      // API_AGENT_START_AREA_BASE_URL: process.env.API_AGENT_START_AREA_BASE_URL,
      API_AGENTS_BASE_URL: process.env.API_AGENTS_BASE_URL,
      API_ENV_BASE_URL: process.env.API_ENV_BASE_URL,
      API_EVENT_AREA_BASE_URL: process.env.API_EVENT_AREA_BASE_URL,
      API_SHELTERS_BASE_URL: process.env.API_SHELTERS_BASE_URL,
      API_AGENT_AREA_BASE_URL: process.env.API_AGENT_AREA_BASE_URL,
      API_ONEWAYS_BASE_URL: process.env.API_ONEWAYS_BASE_URL,
      API_ACCESSCONTROLS_BASE_URL: process.env.API_ACCESSCONTROLS_BASE_URL,
    },
  },

  // app.vue 에 넣어도 되고 여기에 넣어도 됨
  css: [
    "@fortawesome/fontawesome-svg-core/styles.css",
    "animate.css",
    "primeicons/primeicons.css",
    "~/assets/css/font-awesome.min.css",
  ],
  build: {
    transpile: ["@fortawesome/vue-fontawesome"],
  },

  fileStorage: {
    // {OR} use environment variables (recommended)
    // mount: process.env.mount,
    // you need to set the mount in your .env file at the root of your project
  },
  nitro: {
    plugins: [
      "~/server/plugins/lowdb.ts",
      "~/server/plugins/map-spatial-index.ts",
    ],
  },
  compatibilityDate: "2024-08-13",
});
