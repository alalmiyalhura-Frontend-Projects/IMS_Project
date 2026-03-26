import React from "react";
import { createRoot } from "react-dom/client";
import { initApiConfig } from "@repo/sdui";

import App from "./App";
import { authStorage } from "@/utils/storage";
import "./globals.css";

// Initialize SDUI API configuration
initApiConfig({
  baseUrl:
    import.meta.env.VITE_API_URL || "https://ims.areej.aait-d.com/api/v1",
  timeout: 30000,
  // getAuthToken: () => authStorage.getToken(),
  getAuthToken: () => "8|WZOHEEY9owQiXk3UXrvIKqzBYrZJYLPSS3r6U6rq8a12fcdd",
});

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
