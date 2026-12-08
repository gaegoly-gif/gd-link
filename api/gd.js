// My own Geometry Dash level link, hosted on Vercel (not Cloudflare, so the GD servers accept it).
// It only forwards requests to the official Geometry Dash level servers.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Max-Age": "86400",
};

async function handle(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

  const here = new URL(request.url);
  const target = here.searchParams.get("url");
  if (!target) {
    return new Response("Your GD level link works! Put this into testgeom: " + here.origin + "/?url=", {
      headers: { ...CORS, "Content-Type": "text/plain" },
    });
  }

  let dest;
  try { dest = new URL(target); } catch (e) {
    return new Response("bad url", { status: 400, headers: CORS });
  }
  if (!["www.boomlings.com", "boomlings.com"].includes(dest.hostname) || !dest.pathname.startsWith("/database/")) {
    return new Response("only Geometry Dash level servers are allowed", { status: 403, headers: CORS });
  }
  dest.protocol = "https:";
  dest.hostname = "www.boomlings.com";

  const init = {
    method: request.method === "POST" ? "POST" : "GET",
    // The game servers turn away normal browser requests, so send none of the browser's headers.
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "", "Accept": "*/*" },
  };
  if (init.method === "POST") init.body = await request.text();

  let res;
  try { res = await fetch(dest.toString(), init); } catch (e) {
    return new Response("-1", { status: 502, headers: { ...CORS, "Content-Type": "text/plain" } });
  }
  return new Response(await res.arrayBuffer(), {
    status: res.status,
    headers: { ...CORS, "Content-Type": res.headers.get("Content-Type") || "text/plain" },
  });
}

export const GET = handle;
export const POST = handle;
export const OPTIONS = handle;
