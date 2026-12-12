"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      closeButton
      toastOptions={{
        style: {
          background: "#0a0a0a",
          border: "1px solid #2a2a2a",
          color: "#ffffff",
          borderRadius: "8px",
          fontSize: "13px",
        },
      }}
    />
  );
}
