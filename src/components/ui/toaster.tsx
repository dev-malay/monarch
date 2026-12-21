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
          background: "#111113",
          border: "1px solid #262629",
          color: "#e8e8e4",
          borderRadius: "8px",
          fontSize: "13px",
        },
      }}
    />
  );
}
