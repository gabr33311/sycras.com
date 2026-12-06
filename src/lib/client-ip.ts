// The visitor's address. On Vercel `x-real-ip` is set by the platform and can't be faked;
// cf-connecting-ip / the first x-forwarded-for entry can be sent by anyone, so they come last.
export function requestIp(request: Request): string {
  const h = request.headers;
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
