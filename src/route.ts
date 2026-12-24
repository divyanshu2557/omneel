export function resolvePage(pathname: string, hash = "") {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/login" || path === "/admin" || hash === "#admin") return "account";
  if (path === "/verify") return "verify";
  if (path === "/community") return "community";
  if (path === "/explore" || path === "/explore/index.html") return "tour";
  return "home";
}
