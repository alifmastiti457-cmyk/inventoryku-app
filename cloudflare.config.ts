import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "8985f3fe5154982bd2351796907bf619",
  worker: {
    name: "inventoryku-app",
    compatibilityDate: "2026-12-14",
    workersDev: true,
    assets: {
      notFoundHandling: "single-page-application",
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
