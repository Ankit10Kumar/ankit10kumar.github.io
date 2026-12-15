import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";
import { C, OG_SIZE, OgFrame, OgHeader, ogFonts } from "./_og/shared";

export const dynamic = "force-static";

export const alt = `${profile.name}, ${profile.title}: ${profile.shareTagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

const stats = profile.about.stats.slice(0, 3);

export default function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <OgHeader />

        <div style={{ display: "flex", flexDirection: "column", marginTop: 34 }}>
          <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", gap: 10, padding: "7px 16px 7px 12px", borderRadius: 9999, border: "1px solid rgba(72,223,160,0.35)", background: "rgba(72,223,160,0.08)", color: C.success, fontSize: 20, fontWeight: 500 }}>
            <div style={{ width: 10, height: 10, borderRadius: 9999, background: C.success, boxShadow: "0 0 10px rgba(72,223,160,0.9)", display: "flex" }} />
            {profile.availability.label}
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 96, fontWeight: 700, letterSpacing: -4.5, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ display: "flex", marginTop: 12, fontFamily: "DM Mono", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: C.cyan }}>{profile.title}</div>
          <div style={{ display: "flex", marginTop: 18, maxWidth: 600, fontSize: 28, fontWeight: 500, lineHeight: 1.35, color: C.muted }}>{profile.shareTagline}</div>
        </div>

        <div style={{ display: "flex", marginTop: "auto", gap: 40 }}>
          {stats.map((s) => (
            <div key={s.label} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 36, fontWeight: 700, letterSpacing: -1.5, color: C.fg }}>
                {s.value}
                {s.suffix}
              </div>
              <div style={{ display: "flex", marginTop: 2, fontSize: 17, lineHeight: 1.3, color: C.subtle, maxWidth: 180 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </OgFrame>
    ),
    { ...size, fonts: ogFonts },
  );
}
