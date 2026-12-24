import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "8985f3fe5154982bd2351796907bf619",
  worker: {
    name: "inventoryku-app",
    compatibilityDate: "2026-12-19",
    entrypoint: "./worker/index.ts",
    workersDev: true,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: bindings.d1({
        id: "6e6a3873-a4a9-4c26-9b52-55b2cc1dd389",
        name: "inventoriku-db",
      }),
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
