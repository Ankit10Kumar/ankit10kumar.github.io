import { ImageResponse } from "next/og";
import { getProject, getTech, projects } from "@/lib/content";
import { C, OG_SIZE, OgFrame, OgHeader, ogFonts } from "../../_og/shared";

export const dynamic = "force-static";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const alt = "Case study by Ankit Kumar";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) return new Response("Not found", { status: 404 });

  return new ImageResponse(
    (
      <OgFrame knotOpacity={0.32}>
        <OgHeader
          right={
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "DM Mono", fontSize: 20, color: C.muted, letterSpacing: 2, textTransform: "uppercase" }}>
              <div style={{ width: 9, height: 9, borderRadius: 9999, background: C.success, display: "flex" }} />
              Case study
            </div>
          }
        />

        <div style={{ display: "flex", flexDirection: "column", marginTop: 52 }}>
          <div style={{ display: "flex", fontFamily: "DM Mono", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: C.cyan }}>{project.kind}</div>
          <div style={{ display: "flex", marginTop: 18, maxWidth: 720, fontSize: 64, fontWeight: 700, letterSpacing: -2.8, lineHeight: 1.04 }}>{project.title}</div>
          <div style={{ display: "flex", marginTop: 22, maxWidth: 660, fontFamily: "DM Mono", fontSize: 19, color: C.subtle }}>
            {project.tech.slice(0, 5).map((t) => getTech(t).name).join("  ·  ")}
          </div>
        </div>

        <div style={{ display: "flex", marginTop: "auto", gap: 48 }}>
          {project.metrics.map((m) => (
            <div key={m.label} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -1.2, lineHeight: 1.05, whiteSpace: "nowrap" }}>{m.value}</div>
              <div style={{ display: "flex", marginTop: 4, fontSize: 17, lineHeight: 1.3, color: C.subtle }}>{m.label}</div>
            </div>
          ))}
        </div>
      </OgFrame>
    ),
    { ...size, fonts: ogFonts },
  );
}
