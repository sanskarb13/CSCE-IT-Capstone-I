import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, "index.html"),
        wine: resolve(rootDir, "wine/index.html"),
        spirits: resolve(rootDir, "spirits/index.html"),
        beer: resolve(rootDir, "beer/index.html"),
        readyToDrink: resolve(rootDir, "ready-to-drink/index.html"),
        mixers: resolve(rootDir, "mixers/index.html"),
        nonAlcoholic: resolve(rootDir, "non-alcoholic/index.html"),
        products: resolve(rootDir, "products/index.html"),
        about: resolve(rootDir, "about/index.html"),
        events: resolve(rootDir, "events/index.html"),
        contact: resolve(rootDir, "contact/index.html"),
        shippingPolicy: resolve(rootDir, "shipping-policy/index.html"),
        deliveryPolicy: resolve(rootDir, "delivery-policy/index.html"),
        privacy: resolve(rootDir, "privacy/index.html"),
        terms: resolve(rootDir, "terms/index.html"),
      },
    },
    target: "esnext",
  },
});
