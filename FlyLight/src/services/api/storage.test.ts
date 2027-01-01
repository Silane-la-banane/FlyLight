import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { secureStorage } from "./storage";

describe("secure storage", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("reads, writes and removes a token through Expo SecureStore", async () => {
    Object.defineProperty(Platform, "OS", { value: "ios", configurable: true });
    jest.spyOn(SecureStore, "getItemAsync").mockResolvedValue("session-token");
    jest.spyOn(SecureStore, "setItemAsync").mockResolvedValue();
    jest.spyOn(SecureStore, "deleteItemAsync").mockResolvedValue();

    await expect(secureStorage.get("auth")).resolves.toBe("session-token");
    await secureStorage.set("auth", "new-token");
    await secureStorage.remove("auth");

    expect(SecureStore.getItemAsync).toHaveBeenCalledWith("auth");
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("auth", "new-token");
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth");
  });
});
