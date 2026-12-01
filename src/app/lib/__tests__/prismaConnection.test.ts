import { describe, expect, it } from "vitest";
import {
  buildMariaDbConnectionOptions,
  isLoopbackHost,
} from "../prismaConnection";

describe("buildMariaDbConnectionOptions", () => {
  it("requires TLS for remote hosts", () => {
    const options = buildMariaDbConnectionOptions(
      "mysql://user:p%40ss@db.example.com:4000/app",
    );
    expect(options).toEqual({
      host: "db.example.com",
      port: 4000,
      user: "user",
      password: "p@ss",
      database: "app",
      ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    });
  });

  it("connects to the local development database without TLS", () => {
    const options = buildMariaDbConnectionOptions(
      "mysql://root@127.0.0.1:4000/azki_song_db",
    );
    expect(options).toEqual({
      host: "127.0.0.1",
      port: 4000,
      user: "root",
      password: "",
      database: "azki_song_db",
    });
  });

  it("defaults to port 3306", () => {
    expect(
      buildMariaDbConnectionOptions("mysql://root@localhost/app").port,
    ).toBe(3306);
  });
});

describe("isLoopbackHost", () => {
  it.each(["localhost", "LOCALHOST", "127.0.0.1", "[::1]"])(
    "treats %s as loopback",
    (host) => {
      expect(isLoopbackHost(host)).toBe(true);
    },
  );

  it.each(["db.example.com", "10.0.0.1", "localhost.example.com"])(
    "treats %s as remote",
    (host) => {
      expect(isLoopbackHost(host)).toBe(false);
    },
  );
});
