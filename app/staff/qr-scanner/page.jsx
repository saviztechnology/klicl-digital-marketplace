"use client";

import { useEffect, useState } from "react";

export default function StaffQRScannerPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#f5f1eb",
        position: "relative",
      }}
    >
      {loading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f5f1eb",
            color: "#241812",
            fontSize: "16px",
            fontWeight: 600,
          }}
        >
          Loading KLICL QR Scanner...
        </div>
      )}

      {error && (
        <div
          style={{
            position: "fixed",
            top: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 30,
            width: "90%",
            maxWidth: 500,
            padding: "14px 18px",
            borderRadius: 10,
            background: "#fff",
            border: "1px solid #d9c8b8",
            color: "#8b1e1e",
            boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          }}
        >
          {error}
        </div>
      )}

      <iframe
        src="/qr-scanner.html"
        title="KLICL QR Scanner"
        onLoad={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setError("Unable to load KLICL QR Scanner.");
        }}
        style={{
          width: "100%",
          height: "100vh",
          minHeight: "100vh",
          border: "none",
          display: "block",
          background: "#f5f1eb",
        }}
      />
    </div>
  );
}