import { NextRequest, NextResponse } from "next/server";
import { buildPng, buildSvg, type Format, type IconKind } from "@/lib/qr";

export const dynamic = "force-dynamic";

const VALID_ICONS = new Set(["none", "instagram", "facebook"]);
const VALID_FORMATS = new Set(["png", "svg"]);

function cleanHex(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const m = v.match(/^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/);
  if (!m) return null;
  return "#" + m[1];
}

function parseUrl(v: unknown): string | { error: string; status: number } {
  if (typeof v !== "string" || !v.trim()) return { error: "Falta la URL.", status: 400 };
  try {
    const u = new URL(v.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return { error: "Ingresá una URL http/https.", status: 400 };
    }
    return u.href;
  } catch {
    return { error: "Ingresá una URL válida (http/https).", status: 400 };
  }
}

async function respond(opts: {
  url: string;
  fg: string;
  bg: string;
  icon: IconKind;
  format: Format;
  size: number;
}): Promise<NextResponse> {
  const headers = {
    "Cache-Control": "public, max-age=31536000, immutable", // QR embeds the URL — static forever
  };
  if (opts.format === "svg") {
    const svg = await buildSvg(opts);
    return new NextResponse(svg, { status: 200, headers: { ...headers, "Content-Type": "image/svg+xml; charset=utf-8" } });
  }
  return buildPng(opts).then((png) =>
    new NextResponse(new Uint8Array(png), { status: 200, headers: { ...headers, "Content-Type": "image/png" } })
  );
}

function resolveInput(search: URLSearchParams): { opts?: Parameters<typeof respond>[0]; error?: string; status?: number } {
  const urlRes = parseUrl(search.get("url"));
  if (typeof urlRes === "object") return { error: urlRes.error, status: urlRes.status };

  const fg = cleanHex(search.get("fg")) ?? "#000000";
  const bg = cleanHex(search.get("bg")) ?? "#ffffff";
  const icon: IconKind = VALID_ICONS.has(search.get("icon") ?? "") ? (search.get("icon") as IconKind) : "none";
  const format: Format = VALID_FORMATS.has(search.get("format") ?? "") ? (search.get("format") as Format) : "svg";
  const size = Math.max(128, Math.min(2048, Number(search.get("size")) || 1024));

  return { opts: { url: urlRes, fg, bg, icon, format, size } };
}

export async function GET(req: NextRequest) {
  const r = resolveInput(req.nextUrl.searchParams);
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status });
  return respond(r.opts!);
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const search = new URLSearchParams();
  search.set("url", typeof body?.url === "string" ? body.url : "");
  if (typeof body?.fg === "string") search.set("fg", body.fg);
  if (typeof body?.bg === "string") search.set("bg", body.bg);
  if (typeof body?.icon === "string") search.set("icon", body.icon);
  if (typeof body?.format === "string") search.set("format", body.format);
  if (body?.size != null) search.set("size", String(body.size));
  const r = resolveInput(search);
  if (r.error) return NextResponse.json({ error: r.error }, { status: r.status });
  return respond(r.opts!);
}