"use client";

import React from "react";

export default function MapLeafletStyles() {
  return (
    <style jsx global>{`
      .leaflet-container {
        font-family: inherit;
        background: #070a13 !important;
      }
      .leaflet-popup-content-wrapper {
        background: rgba(11, 15, 25, 0.95) !important;
        backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(212, 175, 55, 0.35) !important;
        border-radius: 16px !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6) !important;
        color: #f1f5f9 !important;
        padding: 2px !important;
      }
      .leaflet-popup-tip {
        background: rgba(11, 15, 25, 0.95) !important;
        border: 1px solid rgba(212, 175, 55, 0.35) !important;
      }
      .leaflet-popup-close-button {
        color: #d4af37 !important;
        padding: 6px !important;
      }
      .leaflet-control-zoom a {
        background: rgba(15, 23, 42, 0.9) !important;
        color: #d4af37 !important;
        border: 1px solid rgba(212, 175, 55, 0.25) !important;
        border-radius: 10px !important;
        margin-bottom: 4px !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4) !important;
      }
      .leaflet-control-zoom a:hover {
        background: #003087 !important;
        color: #ffffff !important;
      }
      .leaflet-control-attribution {
        background: rgba(7, 10, 19, 0.8) !important;
        color: #64748b !important;
        font-size: 9px !important;
        border-top-left-radius: 8px !important;
      }
      .leaflet-control-attribution a {
        color: #94a3b8 !important;
      }
    `}</style>
  );
}
