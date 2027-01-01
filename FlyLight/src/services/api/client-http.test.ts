import { describe, expect, it, jest } from "@jest/globals";

jest.mock("@/constants/config", () => ({
  API_BASE_URL: "http://api.example.test",
}));

describe("API base URL security", () => {
  it("refuses an HTTP API URL before making a request", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const { api } = require("./client") as typeof import("./client");

    await expect(api.me()).rejects.toMatchObject({
      status: 0,
      message: "L’API doit utiliser une URL HTTPS valide.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
