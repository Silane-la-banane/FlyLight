import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { ApiError, api, setAccessToken, setUnauthorizedHandler } from "./client";

function response(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  } as unknown as Response;
}

describe("API client", () => {
  beforeEach(() => {
    setAccessToken("session-token");
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("sends authenticated flight searches using API query parameters", async () => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(response(200, []));

    await api.searchFlights({
      depart: "LYS",
      arrivee: "CDG",
      date: "2027-03-15",
      classe: "economique",
    });

    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(url).toContain(
      "/vols?depart=LYS&arrivee=CDG&date=2027-03-15&classe=economique",
    );
    expect(options?.headers).toEqual({
      Authorization: "Bearer session-token",
      Accept: "application/json",
    });
  });

  it("does not send an existing session token to the public login route", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(200, {
        utilisateur: {
          id_utilisateur: 1,
          nom: "Test",
          prenom: null,
          mail: "test@example.fr",
          telephone: null,
          date_naissance: null,
          matricule_aeroport: null,
          nom_compagnie: null,
          id_role: 1,
          iata_aeroport: null,
        },
        token: "new-session",
      }),
    );

    await api.login("test@example.fr", "password");

    const options = fetchMock.mock.calls[0]?.[1];
    expect(options?.headers).toEqual({
      Accept: "application/json",
      "Content-Type": "application/json",
    });
  });

  it("does not send an existing session token to public airport search", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(200, []),
    );

    await api.searchAirports("Paris");

    expect(fetchMock.mock.calls[0]?.[0]).toContain(
      "/public/aeroports?q=Paris&limit=20",
    );
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({
      Accept: "application/json",
    });
  });

  it("does not request public airport search with fewer than two characters", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch");

    await expect(api.searchAirports("P", 20)).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not expire a session for a rejected public login request", async () => {
    const expireSession = jest.fn();
    setUnauthorizedHandler(expireSession);
    jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(401, { erreur: "Identifiants invalides" }),
    );

    await expect(api.login("test@example.fr", "wrong-password")).rejects.toMatchObject({
      status: 401,
      message: "Identifiants invalides",
    });
    expect(expireSession).not.toHaveBeenCalled();
  });

  it("does not expose a session token in an API error message", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(500, { erreur: "Échec après authorization bearer session-token" }),
    );

    await expect(api.me()).rejects.toMatchObject({
      status: 500,
    });
    try {
      await api.me();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as Error).message).not.toContain("session-token");
    }
  });

  it("expires protected sessions on 401 and surfaces the API message", async () => {
    const expireSession = jest.fn();
    setUnauthorizedHandler(expireSession);
    jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(401, { erreur: "Session expirée" }),
    );

    await expect(api.me()).rejects.toMatchObject({
      status: 401,
      message: "Session expirée",
    } satisfies Partial<ApiError>);
    expect(expireSession).toHaveBeenCalledTimes(1);
  });

  it("does not expire a session when the service returns 503", async () => {
    const expireSession = jest.fn();
    setUnauthorizedHandler(expireSession);
    jest.spyOn(globalThis, "fetch").mockResolvedValue(
      response(503, { erreur: "Service temporairement indisponible" }),
    );

    await expect(api.me()).rejects.toMatchObject({ status: 503 });
    expect(expireSession).not.toHaveBeenCalled();
  });

  it("rejects a successful response that is not valid JSON", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: async () => "not-json",
    } as unknown as Response);

    await expect(api.me()).rejects.toMatchObject({
      status: 200,
      message: "Réponse invalide reçue du serveur.",
    });
  });

  it("accepts pending and automatically refunded payment confirmations", async () => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(response(202, { statut: "en_cours" }))
      .mockResolvedValueOnce(
        response(409, { statut: "rembourse", erreur: "Vol complet" }),
      );

    await expect(api.confirmPayment("pi_pending")).resolves.toEqual({
      statut: "en_cours",
    });
    await expect(api.confirmPayment("pi_refunded")).resolves.toEqual({
      statut: "rembourse",
      erreur: "Vol complet",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
