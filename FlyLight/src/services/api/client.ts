import type {
  Airport,
  Cart,
  Flight,
  PaymentConfirmation,
  PaymentIntent,
  Seat,
  Ticket,
  User,
} from "./types";
import { API_BASE_URL } from "@/constants/config";

const AUTH_TOKEN_KEY = "flylight.auth-token";
const PENDING_PAYMENT_KEY = "flylight.pending-payment-id";

let accessToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;
let serverTimeOffsetMs = 0;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getServerTimeOffsetMs(): number {
  return serverTimeOffsetMs;
}

export const sessionKeys = {
  authToken: AUTH_TOKEN_KEY,
  pendingPayment: PENDING_PAYMENT_KEY,
};

async function request<T>(
  path: string,
  options: RequestInit = {},
  acceptedStatuses: number[] = [],
  authenticated = true,
): Promise<T> {
  let baseUrl: URL;
  try {
    baseUrl = new URL(API_BASE_URL);
  } catch {
    throw new ApiError("Configuration de l’API invalide.", 0);
  }
  if (
    baseUrl.protocol !== "https:" ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    throw new ApiError("L’API doit utiliser une URL HTTPS valide.", 0);
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (authenticated && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(
      `${API_BASE_URL}${path}`,
      { ...options, headers },
    );
  } catch {
    throw new ApiError("Connexion impossible. Vérifiez votre réseau puis réessayez.", 0);
  }

  const serverDate = response.headers.get("Date");
  if (serverDate) {
    const parsedDate = Date.parse(serverDate);
    if (Number.isFinite(parsedDate)) serverTimeOffsetMs = parsedDate - Date.now();
  }

  const isAccepted =
    response.ok || acceptedStatuses.includes(response.status);
  let body: unknown;
  let malformedJson = false;
  if (response.status !== 204) {
    const text = await response.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        malformedJson = true;
      }
    }
  }

  if (isAccepted && response.status !== 204 && (malformedJson || body === undefined)) {
    throw new ApiError("Réponse invalide reçue du serveur.", response.status);
  }

  if (!isAccepted) {
    if (authenticated && response.status === 401 && accessToken) {
      unauthorizedHandler?.();
    }
    let errorMessage =
      typeof body === "object" &&
      body !== null &&
      "erreur" in body &&
      typeof body.erreur === "string"
        ? body.erreur
        : response.status >= 500
          ? "Une erreur est survenue. Réessayez plus tard."
          : `La requête a échoué (${response.status}).`;
    if (accessToken) {
      errorMessage = errorMessage
        .split(accessToken)
        .join("[token masqué]");
    }
    throw new ApiError(errorMessage, response.status, body);
  }

  return body as T;
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

function queryString(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const value = query.toString();
  return value ? `?${value}` : "";
}

export const api = {
  login(mail: string, mot_de_passe: string) {
    return request<{ utilisateur: User; token: string }>("/login", {
      method: "POST",
      body: jsonBody({ mail, mot_de_passe }),
    }, [], false);
  },

  registerClient(data: {
    nom: string;
    mail: string;
    mot_de_passe: string;
    prenom?: string;
    telephone?: string;
    date_naissance?: string;
  }) {
    return request<User>(
      "/users/client",
      { method: "POST", body: jsonBody(data) },
      [201],
      false,
    );
  },

  me() {
    return request<User>("/me");
  },

  logout() {
    return request<void>("/logout", { method: "POST" });
  },

  updateUser(
    id: number,
    data: Partial<
      Pick<User, "nom" | "prenom" | "mail" | "telephone" | "date_naissance">
    > & { mot_de_passe?: string },
  ) {
    return request<User & { token?: string; utilisateur?: User }>(`/users/${id}`, {
      method: "PATCH",
      body: jsonBody(data),
    });
  },

  deleteAccount(mot_de_passe: string) {
    return request<void>("/me/supprimer", {
      method: "POST",
      body: jsonBody({ mot_de_passe }),
    });
  },

  searchAirports(q: string, limit = 20) {
    const query = q.trim();
    if (query.length < 2) {
      return Promise.resolve([]);
    }
    const cappedLimit = Math.min(Math.max(limit, 1), 20);
    return request<Airport[]>(
      `/public/aeroports${queryString({ q: query, limit: cappedLimit })}`,
      {},
      [],
      false,
    );
  },

  searchFlights(params: {
    depart?: string;
    arrivee?: string;
    date?: string;
    classe?: string;
    limit?: number;
    offset?: number;
  }) {
    return request<Flight[]>(`/vols${queryString(params)}`);
  },

  getSeats(flightReference: number) {
    return request<Seat[]>(`/vols/${flightReference}/sieges`);
  },

  getCart() {
    return request<Cart>("/panier");
  },

  addSeatsToCart(id_billets: number[]) {
    return request<Cart>(
      "/panier",
      { method: "POST", body: jsonBody({ id_billets }) },
      [201],
    );
  },

  addFlightToCart(id_billet_reference: number, quantite: number) {
    return request<Cart>(
      "/panier",
      {
        method: "POST",
        body: jsonBody({ id_billet_reference, quantite }),
      },
      [201],
    );
  },

  removeCartTicket(id: number) {
    return request<void>(`/panier/${id}`, { method: "DELETE" });
  },

  emptyCart() {
    return request<void>("/panier", { method: "DELETE" });
  },

  createPaymentIntent() {
    return request<PaymentIntent>(
      "/paiement/intention",
      { method: "POST" },
    );
  },

  confirmPayment(payment_intent_id: string) {
    return request<PaymentConfirmation>(
      "/paiement/confirmer",
      {
        method: "POST",
        body: jsonBody({ payment_intent_id }),
      },
      [202, 409],
    );
  },

  getTickets(params: {
    periode: "a_venir" | "passes";
    limit?: number;
    offset?: number;
  }) {
    return request<Ticket[]>(`/billets${queryString(params)}`);
  },

  getTicket(id: number) {
    return request<Ticket>(`/billets/${id}`);
  },
};
