import { render, waitFor } from "@testing-library/react-native";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { BookingProvider, useBooking } from "./booking-context";

jest.mock("@/services/api/storage", () => {
  const values = new Map<string, string>();
  return {
    secureStorage: {
      get: jest.fn(async (key: string) => values.get(key) ?? null),
      set: jest.fn(async (key: string, value: string) => {
        values.set(key, value);
      }),
      remove: jest.fn(async (key: string) => {
        values.delete(key);
      }),
    },
    __secureValues: values,
  };
});

jest.mock("@/services/api/client", () => {
  let unauthorizedHandler: (() => void) | null = null;
  class MockApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
      super(message);
      this.status = status;
    }
  }
  return {
    ApiError: MockApiError,
    api: {
      me: jest.fn(),
      confirmPayment: jest.fn(),
      createPaymentIntent: jest.fn(),
      login: jest.fn(),
      registerClient: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
      deleteAccount: jest.fn(),
      searchAirports: jest.fn(),
      searchFlights: jest.fn(),
      getSeats: jest.fn(),
      getCart: jest.fn(),
      addSeatsToCart: jest.fn(),
      removeCartTicket: jest.fn(),
      emptyCart: jest.fn(),
      getTickets: jest.fn(),
    },
    sessionKeys: { authToken: "auth", pendingPayment: "pending" },
    setAccessToken: jest.fn(),
    setUnauthorizedHandler: jest.fn((handler: (() => void) | null) => {
      unauthorizedHandler = handler;
    }),
    __getUnauthorizedHandler: () => unauthorizedHandler,
  };
});

jest.mock("@react-native-community/netinfo", () => {
  let netInfoHandler: ((state: {
    isConnected: boolean;
    isInternetReachable: boolean | null;
  }) => void) | null = null;
  return {
    __esModule: true,
    default: {
      addEventListener: jest.fn((handler: typeof netInfoHandler) => {
        netInfoHandler = handler;
        return jest.fn();
      }),
      __getNetInfoHandler: () => netInfoHandler,
    },
  };
});

const storageMock = jest.requireMock("@/services/api/storage") as {
  secureStorage: {
    get: jest.Mock;
    set: jest.Mock;
    remove: jest.Mock;
  };
  __secureValues: Map<string, string>;
};
const clientMock = jest.requireMock("@/services/api/client") as {
  api: Record<string, jest.Mock<(...args: unknown[]) => Promise<unknown>>>;
  ApiError: typeof Error & { new (message: string, status: number): Error };
  __getUnauthorizedHandler: () => (() => void) | null;
};
const netInfoMock = jest.requireMock("@react-native-community/netinfo") as {
  default: { __getNetInfoHandler: () => ((state: {
    isConnected: boolean;
    isInternetReachable: boolean | null;
  }) => void) | null };
};

let captured: ReturnType<typeof useBooking> | null = null;

function Probe() {
  const context = useBooking();
  useEffect(() => {
    captured = context;
  }, [context]);
  return null;
}

function renderProvider() {
  return render(
    <BookingProvider>
      <Probe />
    </BookingProvider>,
  );
}

describe("booking payment recovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    storageMock.__secureValues.clear();
    captured = null;
    clientMock.api.me.mockResolvedValue({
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
    });
  });

  it.each(["paye", "rembourse"] as const)(
    "removes a pending payment after status %s",
    async (statut) => {
      storageMock.__secureValues.set("pending", "pi-1");
      clientMock.api.confirmPayment.mockResolvedValue({ statut });
      renderProvider();
      await waitFor(() => expect(captured).not.toBeNull());
      await captured!.confirmPayment("pi-1");
      expect(storageMock.secureStorage.remove).toHaveBeenCalledWith("pending");
    },
  );

  it("removes a pending payment after a 404", async () => {
    const error = new clientMock.ApiError("Paiement introuvable", 404);
    clientMock.api.confirmPayment.mockRejectedValue(error);
    renderProvider();
    await waitFor(() => expect(captured).not.toBeNull());
    await expect(captured!.confirmPayment("pi-404")).rejects.toBe(error);
    expect(storageMock.secureStorage.remove).toHaveBeenCalledWith("pending");
  });

  it.each([
    new Error("Connexion impossible"),
  ])("keeps a pending payment after a transient network error", async (error) => {
    clientMock.api.confirmPayment.mockRejectedValue(error);
    renderProvider();
    await waitFor(() => expect(captured).not.toBeNull());
    await expect(captured!.confirmPayment("pi-keep")).rejects.toBe(error);
    expect(storageMock.secureStorage.remove).not.toHaveBeenCalledWith("pending");
  });

  it("keeps a pending payment after a 5xx", async () => {
    const error = new clientMock.ApiError("Service indisponible", 503);
    clientMock.api.confirmPayment.mockRejectedValue(error);
    renderProvider();
    await waitFor(() => expect(captured).not.toBeNull());
    await expect(captured!.confirmPayment("pi-keep")).rejects.toBe(error);
    expect(storageMock.secureStorage.remove).not.toHaveBeenCalledWith("pending");
  });

  it("restores and confirms a pending payment at startup", async () => {
    storageMock.__secureValues.set("auth", "token");
    storageMock.__secureValues.set("pending", "pi-startup");
    clientMock.api.confirmPayment.mockResolvedValue({ statut: "paye" });
    renderProvider();
    await waitFor(() =>
      expect(clientMock.api.confirmPayment).toHaveBeenCalledWith("pi-startup"),
    );
  });

  it("clears the session and exposes the expiration message", async () => {
    storageMock.__secureValues.set("auth", "token");
    renderProvider();
    await waitFor(() =>
      expect(clientMock.__getUnauthorizedHandler()).not.toBeNull(),
    );
    clientMock.__getUnauthorizedHandler()?.();
    await waitFor(() => {
      expect(captured!.authStatus).toBe("signedOut");
      expect(captured!.authError).toBe("Votre session a expiré. Reconnectez-vous.");
    });
  });

  it("retries pending confirmation after network recovery", async () => {
    storageMock.__secureValues.set("auth", "token");
    storageMock.__secureValues.set("pending", "pi-network");
    clientMock.api.confirmPayment.mockResolvedValue({ statut: "paye" });
    renderProvider();
    await waitFor(() =>
      expect(netInfoMock.default.__getNetInfoHandler()).not.toBeNull(),
    );
    netInfoMock.default.__getNetInfoHandler()?.({
      isConnected: false,
      isInternetReachable: false,
    });
    netInfoMock.default.__getNetInfoHandler()?.({
      isConnected: true,
      isInternetReachable: true,
    });
    await waitFor(() =>
      expect(clientMock.api.confirmPayment).toHaveBeenCalledWith("pi-network"),
    );
  });

  it("stores payment_intent_id before returning the payment intent", async () => {
    clientMock.api.createPaymentIntent.mockResolvedValue({
      payment_intent_id: "pi-new",
      client_secret: "pi_secret_new",
      cle_publique: "pk_test_example",
    });
    renderProvider();
    await waitFor(() => expect(captured).not.toBeNull());
    await captured!.startPayment();
    expect(storageMock.secureStorage.set).toHaveBeenCalledWith("pending", "pi-new");
  });
});
