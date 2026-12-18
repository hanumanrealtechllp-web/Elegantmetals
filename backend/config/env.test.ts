import { afterEach, describe, expect, it, vi } from "vitest";

const load = async () => {
  vi.resetModules();
  return (await import("./env")).env.db;
};

describe("database settings", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("reads them from DATABASE_URL", async () => {
    vi.spyOn(process, "loadEnvFile").mockImplementation(() => {});
    for (const key of ["HOST", "PORT", "USER", "PASSWORD", "DATABASE"]) {
      vi.stubEnv(`MYSQL_${key}`, "");
    }
    vi.stubEnv("DATABASE_URL", "mysql://u1_user:Pass%40word@localhost:3306/u1_db");

    expect(await load()).toEqual({
      host: "127.0.0.1",
      port: 3306,
      user: "u1_user",
      password: "Pass@word",
      name: "u1_db",
    });
  });
});
