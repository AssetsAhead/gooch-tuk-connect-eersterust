import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PRIVATE_PATHS, INVESTOR_ROOM_PATHS } from "./pageAccess";

const read = (p: string) => readFileSync(p, "utf8");

describe("private pages stay out of what crawlers are told", () => {
  const sitemap = read("public/sitemap.xml");
  const llms = read("public/llms.txt");
  const robots = read("public/robots.txt");
  const app = read("src/App.tsx");

  it.each(PRIVATE_PATHS)("%s is not advertised and is locked", (path) => {
    expect(sitemap).not.toContain(`${path}</loc>`);
    expect(llms).not.toContain(`(${path})`);
    expect(robots).toContain(`Disallow: ${path}\n`);
    const route = app.split(`<Route path="${path}"`)[1]?.split("<Route ")[0] ?? "";
    const roomPage = (INVESTOR_ROOM_PATHS as readonly string[]).includes(path);
    expect(path === "/investor-room" ? read("src/pages/InvestorRoom.tsx") : route).toContain(roomPage ? "<InvestorRoute>" : "<ProtectedRoute requiredRole=");
  });
});

describe("backroom is admin only", () => {
  it.each(["/cost-breakdown", "/compliance", "/investor/bare-minimum"])("%s denies investor membership", path => {
    const route = read("src/App.tsx").split(`<Route path="${path}"`)[1].split("<Route ")[0];
    expect(route).toContain("requiredRole={['admin']}");
    expect(route).not.toContain("InvestorRoute");
    expect(read("src/pages/InvestorRoom.tsx")).not.toContain(`to: "${path}"`);
  });
});
