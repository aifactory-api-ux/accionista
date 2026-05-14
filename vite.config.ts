// filepath: /C:/Users/NiKlaux/Documents/Nectia/accionista/vite.config.ts
/// <reference types="vitest/config" />
import { vitePlugin as remix } from "@remix-run/dev";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const isTest = process.env.VITEST;

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./app/test/setup.ts"],
    include: ["app/**/*.test.{ts,tsx}"],
  },
  optimizeDeps: {
    exclude: ["node_modules"],
  },
  plugins: [
    !isTest &&
      remix({
        basename: '/',
        buildDirectory: "build",
        future: {
          v3_fetcherPersist: true,
          v3_relativeSplatPath: true,
          v3_throwAbortReason: true,
          unstable_optimizeDeps: true,
        },
      }),
    tsconfigPaths(),
  ],
  ssr: {
    noExternal: ["react-datepicker"]
  },
  css: {
    preprocessorOptions: {
      css: {
        loaderOptions: {
          css: {
            importLoaders: 1,
          },
        },
      },
    },
  },
});
