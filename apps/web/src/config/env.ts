const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") ?? "";

export const IS_API_CONFIGURED = configuredApiUrl.length > 0;

// A relative path is safe for local development and avoids coupling the app to
// any host. Demo services remain in mock mode until VITE_API_URL is configured.
export const API_BASE_URL = configuredApiUrl || (import.meta.env.DEV ? "/api" : "");
export const USE_MOCK_API = !IS_API_CONFIGURED;
