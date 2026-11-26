import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    // O E2E nunca pode mandar WhatsApp de verdade: estas variáveis têm
    // prioridade sobre o .env.local.
    env: {
      WHATSAPP_API_TOKEN: "e2e-token",
      WHATSAPP_SEND_URL: "http://127.0.0.1:9/desativado",
      WHATSAPP_TO: "5500000000000",
    },
  },
});
