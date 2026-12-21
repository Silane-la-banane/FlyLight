import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import NetInfo from "@react-native-community/netinfo";
import {
  api,
  ApiError,
  sessionKeys,
  setAccessToken,
  setUnauthorizedHandler,
} from "@/services/api/client";
import { secureStorage } from "@/services/api/storage";
import {
  getUserRole,
  type Airport,
  type Cart,
  type Flight,
  type PaymentConfirmation,
  type PaymentIntent,
  type SearchCriteria,
  type Seat,
  type Ticket,
  type User,
  type UserRole,
} from "@/services/api/types";

type AuthStatus = "loading" | "signedOut" | "signedIn" | "unavailable";

interface LoginResponse {
  utilisateur: User;
  token: string;
}

export class RegistrationFlowError extends Error {
  constructor(
    readonly phase: "creation" | "connexion",
    error: unknown,
  ) {
    const detail =
      error instanceof Error ? error.message : "Une erreur inconnue est survenue.";
    const status =
      error instanceof ApiError && error.status > 0
        ? ` (HTTP ${error.status})`
        : "";
    const message =
      phase === "creation"
        ? `La création du compte a échoué${status} : ${detail}`
        : `Votre compte a été créé, mais la connexion automatique a échoué${status} : ${detail}`;
    super(message);
    this.name = "RegistrationFlowError";
  }
}

interface BookingContextValue {
  authStatus: AuthStatus;
  authError: string | null;
  user: User | null;
  role: UserRole | null;
  criteria: SearchCriteria;
  airports: Airport[];
  flights: Flight[];
  hasMoreFlights: boolean;
  selectedFlight: Flight | null;
  seats: Seat[];
  selectedSeatIds: number[];
  cart: Cart | null;
  pendingPayment: PaymentIntent | null;
  paymentConfirmation: PaymentConfirmation | null;
  paymentError: string | null;
  retrySessionRestore: () => Promise<void>;
  login: (mail: string, password: string) => Promise<void>;
  registerClient: (data: {
    nom: string;
    mail: string;
    mot_de_passe: string;
    prenom?: string;
    telephone?: string;
    date_naissance?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: {
    nom: string;
    prenom?: string;
    mail: string;
    telephone?: string;
    date_naissance?: string;
    mot_de_passe?: string;
  }) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  updateCriteria: (update: Partial<SearchCriteria>) => void;
  searchAirports: (query: string) => Promise<void>;
  searchFlights: () => Promise<Flight[]>;
  selectFlight: (flight: Flight) => void;
  loadSeats: (flightReference: number) => Promise<void>;
  toggleSeat: (seatId: number) => void;
  refreshCart: () => Promise<Cart>;
  addSelectedSeatsToCart: () => Promise<void>;
  removeFromCart: (ticketId: number) => Promise<void>;
  emptyCart: () => Promise<void>;
  startPayment: () => Promise<PaymentIntent>;
  confirmPayment: (paymentIntentId?: string) => Promise<PaymentConfirmation>;
  loadMoreFlights: () => Promise<Flight[]>;
  loadTickets: (period: "a_venir" | "passes", offset?: number) => Promise<Ticket[]>;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function nextDayUtc(): string {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function BookingProvider({ children }: PropsWithChildren) {
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [criteria, setCriteria] = useState<SearchCriteria>({
    depart: null,
    arrivee: null,
    date: nextDayUtc(),
    classe: "economique",
    voyageurs: 1,
  });
  const [airports, setAirports] = useState<Airport[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hasMoreFlights, setHasMoreFlights] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PaymentIntent | null>(null);
  const [paymentConfirmation, setPaymentConfirmation] =
    useState<PaymentConfirmation | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const airportSearchGeneration = useRef(0);
  const seatLoadGeneration = useRef(0);

  const clearSession = useCallback(async (clearPendingPayment: boolean) => {
    seatLoadGeneration.current += 1;
    setAccessToken(null);
    setUser(null);
    setCriteria({
      depart: null,
      arrivee: null,
      date: nextDayUtc(),
      classe: "economique",
      voyageurs: 1,
    });
    setAirports([]);
    setFlights([]);
    setHasMoreFlights(false);
    setSelectedFlight(null);
    setSeats([]);
    setSelectedSeatIds([]);
    setCart(null);
    setPendingPayment(null);
    setPaymentConfirmation(null);
    setPaymentError(null);
    await secureStorage.remove(sessionKeys.authToken);
    if (clearPendingPayment) {
      await secureStorage.remove(sessionKeys.pendingPayment);
    }
  }, []);

  const confirmPayment = useCallback(
    async (paymentIntentId?: string): Promise<PaymentConfirmation> => {
      const intentId =
        paymentIntentId ??
        (await secureStorage.get(sessionKeys.pendingPayment));
      if (!intentId) throw new Error("Aucun paiement à confirmer.");

      try {
        const result = await api.confirmPayment(intentId);
        setPaymentError(null);
        if (result.statut === "paye" || result.statut === "rembourse") {
          await secureStorage.remove(sessionKeys.pendingPayment);
          setPendingPayment(null);
        }
        setPaymentConfirmation(result);
        return result;
      } catch (error) {
        setPaymentError(
          error instanceof Error ? error.message : "Impossible de confirmer le paiement.",
        );
        if (error instanceof ApiError && error.status === 404) {
          await secureStorage.remove(sessionKeys.pendingPayment);
          setPendingPayment(null);
          setPaymentConfirmation(null);
        }
        throw error;
      }
    },
    [],
  );

  const restoreSession = useCallback(async () => {
    setAuthStatus("loading");
    setAuthError(null);
    try {
      const token = await secureStorage.get(sessionKeys.authToken);
      setAccessToken(token);
      if (!token) {
        setUser(null);
        setAuthStatus("signedOut");
        return;
      }

      const currentUser = await api.me();
      setUser(currentUser);
      const pendingId = await secureStorage.get(sessionKeys.pendingPayment);
      if (pendingId) {
        try {
          await confirmPayment(pendingId);
        } catch (error) {
          if (error instanceof ApiError && error.status === 404) {
            setPaymentError(error.message);
          } else if (error instanceof ApiError && error.status === 401) {
            throw error;
          } else {
            setPaymentConfirmation({ statut: "en_cours" });
            setPaymentError(
              error instanceof Error ? error.message : "Confirmation toujours en cours.",
            );
          }
        }
      }
      setAuthStatus("signedIn");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await clearSession(false);
        setAuthStatus("signedOut");
        return;
      }
      setAuthError(
        error instanceof Error
          ? error.message
          : "Impossible de vérifier la session.",
      );
      setAuthStatus("unavailable");
    }
  }, [clearSession, confirmPayment]);

  useEffect(() => {
    const timer = setTimeout(() => void restoreSession(), 0);
    return () => clearTimeout(timer);
  }, [restoreSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearSession(false)
        .then(() => {
          setAuthError("Votre session a expiré. Reconnectez-vous.");
          setAuthStatus("signedOut");
        })
        .catch((error: unknown) => {
          setAuthError(
            error instanceof Error
              ? error.message
              : "Impossible d’effacer les données de session.",
          );
          setAuthStatus("unavailable");
        });
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let disconnected = false;
    let firstEvent = true;
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected =
        state.isConnected === true && state.isInternetReachable !== false;
      if (firstEvent) {
        firstEvent = false;
        disconnected = !connected;
        return;
      }
      if (!connected) {
        disconnected = true;
        return;
      }
      if (!disconnected) return;
      disconnected = false;
      if (authStatus !== "signedIn") return;
      void secureStorage
        .get(sessionKeys.pendingPayment)
        .then((paymentId) => paymentId ? confirmPayment(paymentId) : undefined)
        .catch((error: unknown) => {
          setPaymentError(
            error instanceof Error
              ? error.message
              : "Impossible de reprendre la confirmation du paiement.",
          );
        });
    });
    return unsubscribe;
  }, [authStatus, confirmPayment]);

  const acceptLogin = useCallback(
    async (response: LoginResponse) => {
      await secureStorage.set(sessionKeys.authToken, response.token);
      setAccessToken(response.token);
      setUser(response.utilisateur);
      setAuthError(null);
      setPaymentConfirmation(null);
      setPaymentError(null);

      const pendingId = await secureStorage.get(sessionKeys.pendingPayment);
      if (pendingId) {
        try {
          await confirmPayment(pendingId);
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) throw error;
          if (error instanceof ApiError && error.status === 404) {
            setPaymentError(error.message);
          } else {
            setPaymentConfirmation({ statut: "en_cours" });
            setPaymentError(
              error instanceof Error
                ? error.message
                : "Confirmation toujours en cours.",
            );
          }
        }
      }
      setAuthStatus("signedIn");
    },
    [confirmPayment],
  );

  const login = useCallback(
    async (mail: string, password: string) => {
      const response = await api.login(mail, password);
      await acceptLogin(response);
    },
    [acceptLogin],
  );

  const registerClient = useCallback(
    async (data: {
      nom: string;
      mail: string;
      mot_de_passe: string;
      prenom?: string;
      telephone?: string;
      date_naissance?: string;
    }) => {
      try {
        await api.registerClient(data);
      } catch (error) {
        throw new RegistrationFlowError("creation", error);
      }
      try {
        await login(data.mail, data.mot_de_passe);
      } catch (error) {
        throw new RegistrationFlowError("connexion", error);
      }
    },
    [login],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      await clearSession(false);
      setAuthError(null);
      setAuthStatus("signedOut");
    }
  }, [clearSession]);

  const updateProfile = useCallback(
    async (data: {
      nom: string;
      prenom?: string;
      mail: string;
      telephone?: string;
      date_naissance?: string;
      mot_de_passe?: string;
    }) => {
      if (!user) throw new Error("Aucun compte connecté.");
      const response = await api.updateUser(user.id_utilisateur, data);
      const updatedUser = response.utilisateur ?? response;
      if (response.token) {
        await secureStorage.set(sessionKeys.authToken, response.token);
        setAccessToken(response.token);
      }
      setUser(updatedUser);
    },
    [user],
  );

  const deleteAccount = useCallback(
    async (password: string) => {
      await api.deleteAccount(password);
      await clearSession(true);
      setAuthStatus("signedOut");
    },
    [clearSession],
  );

  const updateCriteria = useCallback((update: Partial<SearchCriteria>) => {
    setCriteria((current) => ({ ...current, ...update }));
  }, []);

  const searchAirports = useCallback(async (query: string) => {
    const requestId = ++airportSearchGeneration.current;
    if (query.trim().length < 2) {
      setAirports([]);
      return;
    }
    setAirports([]);
    const results = await api.searchAirports(query.trim());
    if (requestId === airportSearchGeneration.current) setAirports(results);
  }, []);

  const searchFlights = useCallback(async () => {
    if (!criteria.depart || !criteria.arrivee) {
      throw new Error("Choisissez un aéroport de départ et d’arrivée.");
    }
    const results = await api.searchFlights({
      depart: criteria.depart.iata,
      arrivee: criteria.arrivee.iata,
      date: criteria.date,
      classe: criteria.classe,
      limit: 100,
      offset: 0,
    });
    setFlights(results);
    setHasMoreFlights(results.length === 100);
    return results;
  }, [criteria]);

  const loadMoreFlights = useCallback(async () => {
    if (!criteria.depart || !criteria.arrivee) {
      throw new Error("Choisissez un aéroport de départ et d’arrivée.");
    }
    const nextPage = await api.searchFlights({
      depart: criteria.depart.iata,
      arrivee: criteria.arrivee.iata,
      date: criteria.date,
      classe: criteria.classe,
      limit: 100,
      offset: flights.length,
    });
    setFlights((current) => [...current, ...nextPage]);
    setHasMoreFlights(nextPage.length === 100);
    return nextPage;
  }, [criteria, flights.length]);

  const selectFlight = useCallback((flight: Flight) => {
    seatLoadGeneration.current += 1;
    setSelectedFlight({ ...flight });
    setSelectedSeatIds([]);
    setSeats([]);
  }, []);

  const loadSeats = useCallback(async (flightReference: number) => {
    const requestId = ++seatLoadGeneration.current;
    const availableSeats = await api.getSeats(flightReference);
    if (requestId !== seatLoadGeneration.current) return;
    setSeats(availableSeats);
    setSelectedSeatIds([]);
  }, []);

  const toggleSeat = useCallback((seatId: number) => {
    setSelectedSeatIds((current) =>
      current.includes(seatId)
        ? current.filter((id) => id !== seatId)
        : current.length < criteria.voyageurs
          ? [...current, seatId]
          : current,
    );
  }, [criteria.voyageurs]);

  const refreshCart = useCallback(async () => {
    const currentCart = await api.getCart();
    setCart(currentCart);
    return currentCart;
  }, []);

  const addSelectedSeatsToCart = useCallback(async () => {
    if (!selectedFlight) throw new Error("Aucun vol sélectionné.");
    if (selectedSeatIds.length !== criteria.voyageurs) {
      throw new Error(
        `Sélectionnez ${criteria.voyageurs} siège(s) pour continuer.`,
      );
    }
    try {
      setCart(await api.addSeatsToCart(selectedSeatIds));
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        await Promise.all([refreshCart(), searchFlights()]);
      }
      throw error;
    }
  }, [criteria.voyageurs, refreshCart, searchFlights, selectedFlight, selectedSeatIds]);

  const removeFromCart = useCallback(
    async (ticketId: number) => {
      await api.removeCartTicket(ticketId);
      await refreshCart();
    },
    [refreshCart],
  );

  const emptyCart = useCallback(async () => {
    await api.emptyCart();
    await refreshCart();
  }, [refreshCart]);

  const startPayment = useCallback(async () => {
    const intent = await api.createPaymentIntent();
    await secureStorage.set(sessionKeys.pendingPayment, intent.payment_intent_id);
    setPendingPayment(intent);
    setPaymentConfirmation(null);
    setPaymentError(null);
    return intent;
  }, []);

  const loadTickets = useCallback(
    (period: "a_venir" | "passes", offset = 0) =>
      api.getTickets({ periode: period, limit: 100, offset }),
    [],
  );

  const value = useMemo<BookingContextValue>(
    () => ({
      authStatus,
      authError,
      user,
      role: user ? getUserRole(user) : null,
      criteria,
      airports,
      flights,
      hasMoreFlights,
      selectedFlight,
      seats,
      selectedSeatIds,
      cart,
      pendingPayment,
      paymentConfirmation,
      paymentError,
      retrySessionRestore: restoreSession,
      login,
      registerClient,
      logout,
      updateProfile,
      deleteAccount,
      updateCriteria,
      searchAirports,
      searchFlights,
      selectFlight,
      loadSeats,
      toggleSeat,
      refreshCart,
      addSelectedSeatsToCart,
      removeFromCart,
      emptyCart,
      startPayment,
      confirmPayment,
      loadTickets,
      loadMoreFlights,
    }),
    [
      authStatus,
      authError,
      user,
      criteria,
      airports,
      flights,
      hasMoreFlights,
      selectedFlight,
      seats,
      selectedSeatIds,
      cart,
      pendingPayment,
      paymentConfirmation,
      paymentError,
      restoreSession,
      login,
      registerClient,
      logout,
      updateProfile,
      deleteAccount,
      updateCriteria,
      searchAirports,
      searchFlights,
      selectFlight,
      loadSeats,
      toggleSeat,
      refreshCart,
      addSelectedSeatsToCart,
      removeFromCart,
      emptyCart,
      startPayment,
      confirmPayment,
      loadTickets,
      loadMoreFlights,
    ],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking doit être utilisé dans BookingProvider.");
  return context;
}

