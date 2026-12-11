import { ImageResponse } from "next/og";

export const alt = "MeCopa · Armá tu finde en Rosario";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#0a0a0a",
          color: "white",
        }}
      >
        <div style={{ fontSize: 140, fontWeight: 800 }}>MeCopa</div>
        <div style={{ fontSize: 48, marginTop: 20, color: "#a3a3a3" }}>
          Armá tu finde en Rosario
        </div>
      </div>
    ),
    size
  );
}
