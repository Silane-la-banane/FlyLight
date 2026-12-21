import { useCallback, useEffect, useRef, useState } from "react";
import { Link, router, useLocalSearchParams } from "expo-router";
import {
  Alert,
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ActionButton,
  BottomTabs,
  BrandPlaceholder,
  Copy,
  Field,
  Header,
  Label,
  Page,
  palette,
} from "@/components/booking-ui";
import StripePayment from "@/components/stripe-payment";
import { useBooking } from "@/context/booking-context";
import { api, getServerTimeOffsetMs } from "@/services/api/client";
import type { Airport, Flight, Ticket } from "@/services/api/types";

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.";
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];

function formatFlightDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function FlightSummaryHeader() {
  const { criteria } = useBooking();
  return (
    <View style={styles.summaryHeader}>
      <Copy style={styles.routeCodes}>
        {criteria.depart?.iata ?? "—"}　✈　{criteria.arrivee?.iata ?? "—"}
      </Copy>
      <Copy style={styles.summarySub}>
        {criteria.date} · {criteria.voyageurs} voyageur{criteria.voyageurs > 1 ? "s" : ""} · {criteria.classe}
      </Copy>
    </View>
  );
}

export function AirportDepartureScreen() {
  return <AirportSearchScreen active="departure" />;
}

export function AirportArrivalScreen() {
  return <AirportSearchScreen active="arrival" />;
}

function AirportSearchScreen({ active }: { active: "departure" | "arrival" }) {
  const { airports, searchAirports, criteria, updateCriteria } = useBooking();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isDeparture = active === "departure";

  useEffect(() => {
    let activeRequest = true;
    const timer = setTimeout(() => {
      if (query.trim().length < 2) {
        setLoading(false);
        setError(null);
        return;
      }
      setLoading(true);
      void searchAirports(query)
        .then(() => {
          if (activeRequest) setError(null);
        })
        .catch((reason: unknown) => {
          if (activeRequest) setError(messageFrom(reason));
        })
        .finally(() => {
          if (activeRequest) setLoading(false);
        });
    }, 250);
    return () => {
      activeRequest = false;
      clearTimeout(timer);
    };
  }, [query, searchAirports]);

  const chooseAirport = (airport: Airport) => {
    if (isDeparture) {
      updateCriteria({ depart: airport });
      if (returnTo === "home") router.replace("/");
      else router.push("/airport-arrival");
    } else {
      if (airport.iata === criteria.depart?.iata) {
        setError("Choisissez un aéroport d’arrivée différent du départ.");
        return;
      }
      updateCriteria({ arrivee: airport });
      if (returnTo === "home") router.replace("/");
      else router.push("/calendar");
    }
  };

  return (
    <Page contentStyle={styles.airportPage}>
      <Header
        title={isDeparture ? "Aéroport de départ" : "Aéroport d’arrivée"}
        backHref="/"
      />
      <Copy style={styles.title}>
        {isDeparture ? "D’où partez-vous ?" : "Où souhaitez-vous aller ?"}
      </Copy>
      <Field
        placeholder="Ville, nom ou code IATA"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="words"
        leftIcon
        style={styles.searchBox}
      />
      {loading ? <ActivityIndicator color={palette.coral} /> : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      {query.trim().length < 2 ? (
        <Copy style={styles.muted}>Saisissez au moins deux caractères pour rechercher.</Copy>
      ) : airports.length === 0 && !loading && !error ? (
        <Copy style={styles.muted}>Aucun aéroport trouvé.</Copy>
      ) : null}
      {airports.map((airport) => (
        <Pressable
          key={airport.iata}
          style={styles.airportResult}
          onPress={() => chooseAirport(airport)}
        >
          <View style={styles.airportCopy}>
            <Copy numberOfLines={1} style={styles.airportName}>
              {airport.nom ?? airport.iata}
            </Copy>
            <Copy style={styles.muted}>
              {[airport.ville, airport.pays].filter(Boolean).join(", ")}
            </Copy>
          </View>
          <Copy style={styles.airportCode}>{airport.iata}</Copy>
        </Pressable>
      ))}
    </Page>
  );
}

export function CalendarScreen() {
  const { criteria, updateCriteria } = useBooking();
  const [date, setDate] = useState(criteria.date);
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      setError("Saisissez une date valide au format AAAA-MM-JJ.");
      return;
    }
    if (date < new Date().toISOString().slice(0, 10)) {
      setError("La date de départ ne peut pas être passée.");
      return;
    }
    updateCriteria({ date });
    router.push("/loading");
  };

  return (
    <Page contentStyle={styles.calendarPage}>
      <Header title="Date de départ" backHref="/airport-arrival" />
      <Copy style={styles.title}>Quand souhaitez-vous partir ?</Copy>
      <Field
        label="DATE (UTC)"
        value={date}
        onChangeText={setDate}
        placeholder="AAAA-MM-JJ"
        keyboardType="numbers-and-punctuation"
      />
      <Copy style={styles.muted}>Les résultats sont filtrés selon le jour de départ en UTC.</Copy>
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      <View style={styles.calendarFooter}>
        <ActionButton onPress={submit}>Rechercher des vols</ActionButton>
      </View>
    </Page>
  );
}

export function PassengerScreen() {
  const { user, selectedFlight } = useBooking();
  return (
    <Page contentStyle={styles.page}>
      <Header title="Voyageurs" backHref="/flight-details" />
      <Copy style={styles.title}>Qui voyage ?</Copy>
      <View style={styles.infoCard}>
        <Label>COMPTE CLIENT</Label>
        <Copy style={styles.bold}>{user?.prenom ? `${user.prenom} ${user.nom}` : user?.nom}</Copy>
        <Copy style={styles.muted}>{user?.mail}</Copy>
      </View>
      {selectedFlight ? <FlightCardSummary flight={selectedFlight} /> : null}
      <Copy style={styles.muted}>
        Les billets sont associés à votre compte. L’API ne demande pas de données de passeport ni de coordonnées de passagers séparés.
      </Copy>
      <ActionButton href="/payment-summary">Voir le panier</ActionButton>
    </Page>
  );
}

export function LoadingScreen() {
  const { searchFlights } = useBooking();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const search = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await searchFlights();
      router.replace("/results");
    } catch (reason) {
      setError(messageFrom(reason));
      setLoading(false);
    }
  }, [searchFlights]);

  useEffect(() => {
    const timer = setTimeout(() => void search(), 0);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <Page scroll={false} contentStyle={styles.loadingPage}>
      <FlightSummaryHeader />
      <View style={styles.loadingCenter}>
        {loading ? <ActivityIndicator color={palette.coral} size="large" /> : null}
        <Copy style={styles.bold}>{loading ? "Recherche des vols…" : "Recherche impossible"}</Copy>
        <Copy style={styles.muted}>{error ?? "Nous interrogeons le service des vols."}</Copy>
      </View>
      {error ? (
        <ActionButton onPress={() => void search()}>Réessayer</ActionButton>
      ) : null}
    </Page>
  );
}

function FlightCardSummary({ flight }: { flight: Flight }) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.flightTopline}>
        <Label>{flight.iata_depart} → {flight.iata_arrivee}</Label>
        <Copy style={styles.price}>{flight.prix.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</Copy>
      </View>
      <Copy>{flight.ville_depart ?? flight.aeroport_depart ?? flight.iata_depart} → {flight.ville_arrivee ?? flight.aeroport_arrivee ?? flight.iata_arrivee}</Copy>
      <Copy style={styles.muted}>{formatDateTime(flight.date_heure_depart)}</Copy>
    </View>
  );
}

export function ResultsScreen() {
  const { flights, hasMoreFlights, loadMoreFlights, selectFlight } = useBooking();
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMore = async () => {
    setLoadingMore(true);
    setError(null);
    try {
      await loadMoreFlights();
    } catch (reason) {
      setError(messageFrom(reason));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <Page contentStyle={styles.resultsPage}>
      <Header backHref="/calendar">
        <FlightSummaryHeader />
      </Header>
      <Label>{flights.length} VOL{flights.length === 1 ? "" : "S"} DISPONIBLE{flights.length === 1 ? "" : "S"}</Label>
      {flights.length === 0 ? (
        <Copy style={styles.muted}>Aucun vol disponible pour ces critères. Modifiez la recherche et réessayez.</Copy>
      ) : (
        flights.map((flight) => (
          <Pressable
            key={flight.id_billet_reference}
            style={styles.flightCard}
            onPress={() => {
              selectFlight(flight);
              router.push("/flight-details");
            }}
          >
            <View style={styles.flightTopline}>
              <Label>{flight.iata_depart} → {flight.iata_arrivee}</Label>
              <Copy style={styles.price}>
                {flight.prix.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}
              </Copy>
            </View>
            <View style={styles.flightMain}>
              <View style={styles.flightTiming}>
                <Copy style={styles.flightTime}>
                  {formatTime(flight.date_heure_depart)} → {formatTime(flight.date_heure_arrivee)}
                </Copy>
                <Copy style={styles.muted}>{formatDateTime(flight.date_heure_depart)}</Copy>
              </View>
              <Copy style={styles.muted}>{flight.places_disponibles} places</Copy>
            </View>
            <View style={styles.airlineRow}>
              <BrandPlaceholder name={flight.compagnie ?? "FL"} />
              <Copy>{flight.compagnie ?? "Compagnie non précisée"}</Copy>
              {flight.classe ? <Copy style={styles.muted}> · {flight.classe}</Copy> : null}
            </View>
          </Pressable>
        ))
      )}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      {hasMoreFlights ? (
        <ActionButton
          variant="outline"
          disabled={loadingMore}
          onPress={() => void loadMore()}
        >
          {loadingMore ? "Chargement…" : "Afficher plus de vols"}
        </ActionButton>
      ) : null}
      <ActionButton variant="outline" href="/">Modifier la recherche</ActionButton>
    </Page>
  );
}

export function FlightDetailsScreen() {
  const { selectedFlight, seats, selectedSeatIds, loadSeats, toggleSeat, addSelectedSeatsToCart, criteria } = useBooking();
  const [loadedFlight, setLoadedFlight] = useState<Flight | null>(null);
  const [busy, setBusy] = useState(false);
  const [flightError, setFlightError] = useState<{
    flight: Flight;
    message: string;
  } | null>(null);
  const loading =
    selectedFlight !== null &&
    loadedFlight !== selectedFlight;
  const error =
    flightError?.flight === selectedFlight
      ? flightError.message
      : null;

  useEffect(() => {
    if (!selectedFlight) return;
    let current = true;
    const flightId = selectedFlight.id_billet_reference;
    void loadSeats(flightId)
      .catch((reason: unknown) => {
        if (current) setFlightError({ flight: selectedFlight, message: messageFrom(reason) });
      })
      .finally(() => {
        if (current) setLoadedFlight(selectedFlight);
      });
    return () => {
      current = false;
    };
  }, [selectedFlight, loadSeats]);

  const addToCart = async () => {
    setBusy(true);
    setFlightError(null);
    try {
      await addSelectedSeatsToCart();
      router.push("/passenger");
    } catch (reason) {
      if (selectedFlight) {
        setFlightError({ flight: selectedFlight, message: messageFrom(reason) });
      }
    } finally {
      setBusy(false);
    }
  };

  if (!selectedFlight) {
    return (
      <Page contentStyle={styles.page}>
        <Header title="Détail du vol" backHref="/results" />
        <Copy>Aucun vol sélectionné.</Copy>
        <ActionButton href="/results">Retour aux résultats</ActionButton>
      </Page>
    );
  }

  return (
    <Page contentStyle={styles.page}>
      <Header title="Détails du vol" backHref="/results" />
      <FlightCardSummary flight={selectedFlight} />
      <View style={styles.infoCard}>
        <Label>CHOISIR {criteria.voyageurs} SIÈGE{criteria.voyageurs > 1 ? "S" : ""}</Label>
        <Copy style={styles.muted}>Les places libres sont chargées depuis l’API.</Copy>
        {loading ? <ActivityIndicator color={palette.coral} /> : null}
        {!loading && seats.length === 0 ? <Copy>Aucun siège disponible pour ce vol.</Copy> : null}
        <View style={styles.seatGrid}>
          {seats.map((seat) => {
            const selected = selectedSeatIds.includes(seat.id_billet);
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={seat.id_billet}
                onPress={() => toggleSeat(seat.id_billet)}
                style={[styles.seat, selected && styles.selectedSeat]}
              >
                <Copy style={selected ? styles.selectedSeatText : undefined}>{seat.num_siege}</Copy>
              </Pressable>
            );
          })}
        </View>
        <Copy style={styles.muted}>
          {selectedSeatIds.length} / {criteria.voyageurs} siège(s) sélectionné(s)
        </Copy>
      </View>
      {selectedFlight.avion ? <Copy>Appareil : {selectedFlight.avion}</Copy> : null}
      {selectedFlight.bilan_carbone !== null ? (
        <Copy>Bilan carbone : {selectedFlight.bilan_carbone}</Copy>
      ) : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      <ActionButton
        disabled={busy || loading || selectedSeatIds.length !== criteria.voyageurs}
        onPress={() => void addToCart()}
      >
        {busy ? "Ajout au panier…" : "Ajouter au panier"}
      </ActionButton>
    </Page>
  );
}

export function PaymentSummaryScreen() {
  const { cart, refreshCart, removeFromCart, emptyCart } = useBooking();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState<number | null>(null);
  const expiryRefreshStarted = useRef(false);

  useEffect(() => {
    let active = true;
    void refreshCart()
      .catch((reason: unknown) => {
        if (active) setError(messageFrom(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshCart]);

  useEffect(() => {
    const firstTick = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(firstTick);
      clearInterval(timer);
    };
  }, []);

  const remaining = cart?.expire_le && now !== null
    ? Math.max(0, Math.ceil((Date.parse(cart.expire_le) - now - getServerTimeOffsetMs()) / 1000))
    : null;

  useEffect(() => {
    if (remaining !== 0 || expiryRefreshStarted.current) return;
    expiryRefreshStarted.current = true;
    void refreshCart()
      .then(() => {
        expiryRefreshStarted.current = false;
      })
      .catch((reason: unknown) => {
        expiryRefreshStarted.current = false;
        setError(messageFrom(reason));
      });
  }, [refreshCart, remaining]);

  const remove = async (id: number) => {
    setError(null);
    try {
      await removeFromCart(id);
    } catch (reason) {
      setError(messageFrom(reason));
    }
  };

  const clearCart = async () => {
    setError(null);
    try {
      await emptyCart();
    } catch (reason) {
      setError(messageFrom(reason));
    }
  };

  return (
    <Page contentStyle={styles.page}>
      <Header title="Votre panier" backHref="/results" />
      {loading ? <ActivityIndicator color={palette.coral} /> : null}
      {!loading && cart?.billets.length === 0 ? (
        <View style={styles.emptyState}>
          <Copy style={styles.title}>Votre panier est vide</Copy>
          <Copy style={styles.muted}>Ajoutez un vol pour poursuivre votre réservation.</Copy>
          <ActionButton href="/">Rechercher un vol</ActionButton>
        </View>
      ) : null}
      {!loading && error ? (
        <ActionButton
          variant="outline"
          onPress={() => {
            setError(null);
            setLoading(true);
            void refreshCart()
              .catch((reason: unknown) => setError(messageFrom(reason)))
              .finally(() => setLoading(false));
          }}
        >
          Réactualiser le panier
        </ActionButton>
      ) : null}
      {cart?.billets.map((ticket) => (
        <View key={ticket.id_billet} style={styles.infoCard}>
          <View style={styles.flightTopline}>
            <Label>{ticket.iata_depart} → {ticket.iata_arrivee} · Siège {ticket.num_siege}</Label>
            <Pressable onPress={() => void remove(ticket.id_billet)}>
              <Copy style={styles.link}>Retirer</Copy>
            </Pressable>
          </View>
          <Copy>{ticket.ville_depart ?? ticket.iata_depart} → {ticket.ville_arrivee ?? ticket.iata_arrivee}</Copy>
          <Copy style={styles.muted}>{formatDateTime(ticket.date_heure_depart)}</Copy>
          <Copy>{ticket.prix.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</Copy>
        </View>
      ))}
      {cart && cart.billets.length > 0 ? (
        <>
          <View style={styles.totalRow}>
            <Copy style={styles.bold}>Total du panier</Copy>
            <Copy style={styles.price}>
              {cart.total.toLocaleString("fr-FR", { style: "currency", currency: cart.devise })}
            </Copy>
          </View>
          <Copy style={styles.muted}>
            {remaining === null
              ? "Réservation temporaire"
              : remaining > 0
                ? `Temps restant : ${Math.floor(remaining / 60)} min ${String(remaining % 60).padStart(2, "0")} s`
                : "Vérification de l’expiration du panier…"}
          </Copy>
          <ActionButton href="/card-payment">Continuer vers le paiement</ActionButton>
          <ActionButton variant="outline" onPress={() => void clearCart()}>
            Vider le panier
          </ActionButton>
        </>
      ) : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
    </Page>
  );
}

export function CardPaymentScreen() {
  const { cart, refreshCart, startPayment, confirmPayment } = useBooking();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void refreshCart()
      .catch((reason: unknown) => {
        if (active) setError(messageFrom(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshCart]);

  const handlePaid = useCallback(async () => {
    setError(null);
    try {
      const result = await confirmPayment();
      if (result.statut === "paye") router.replace("/confirmation");
      else if (result.statut === "rembourse") {
        setError(`Paiement remboursé automatiquement : ${result.erreur}`);
      }
      else router.replace("/processing");
    } catch (reason) {
      setError(messageFrom(reason));
    }
  }, [confirmPayment]);

  return (
    <Page contentStyle={styles.page}>
      <Header title="Paiement sécurisé" backHref="/payment-summary" />
      {loading ? <ActivityIndicator color={palette.coral} /> : null}
      {cart && cart.billets.length > 0 ? (
        <View style={styles.infoCard}>
          <Label>MONTANT CALCULÉ PAR L’API</Label>
          <Copy style={styles.price}>
            {cart.total.toLocaleString("fr-FR", { style: "currency", currency: cart.devise })}
          </Copy>
          <Copy style={styles.muted}>{cart.billets.length} billet(s) · Paiement Stripe en mode test</Copy>
        </View>
      ) : !loading ? (
        <Copy>Votre panier est vide ou a expiré.</Copy>
      ) : null}
      <Copy style={styles.muted}>
        Les informations de carte sont saisies dans le formulaire sécurisé Stripe. FlyLight ne les stocke pas.
      </Copy>
      {cart && cart.billets.length > 0 ? (
        <StripePayment
          onCreateIntent={startPayment}
          onPaid={handlePaid}
          onError={setError}
        />
      ) : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
    </Page>
  );
}

export function ProcessingScreen() {
  const { confirmPayment, paymentError } = useBooking();
  const [status, setStatus] = useState("Le paiement est en cours de traitement.");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await confirmPayment();
      if (result.statut === "paye") router.replace("/confirmation");
      else if (result.statut === "rembourse") {
        setStatus(`Paiement remboursé automatiquement : ${result.erreur}`);
      }
      else setStatus("Le paiement est toujours en cours. Vous pouvez vérifier à nouveau.");
    } catch (reason) {
      setError(messageFrom(reason));
    } finally {
      setLoading(false);
    }
  }, [confirmPayment]);

  useEffect(() => {
    if (paymentError) return;
    const timer = setTimeout(() => void retry(), 3000);
    return () => clearTimeout(timer);
  }, [paymentError, retry]);

  return (
    <Page scroll={false} contentStyle={styles.centerPage}>
      <Text style={styles.loadingPlane}>✈</Text>
      <Copy style={styles.title}>Paiement en cours</Copy>
      <Copy style={styles.muted}>{status}</Copy>
      {error || paymentError ? (
        <Copy style={styles.error}>{error ?? paymentError}</Copy>
      ) : null}
      <ActionButton onPress={() => void retry()}>
        {loading ? "Vérification…" : "Vérifier le paiement"}
      </ActionButton>
      <ActionButton variant="outline" href="/card-payment">
        Réessayer le paiement
      </ActionButton>
      <ActionButton variant="outline" href="/trips">Consulter mes billets</ActionButton>
    </Page>
  );
}

export function ConfirmationScreen() {
  const { paymentConfirmation } = useBooking();
  return (
    <Page
      scroll={false}
      contentStyle={styles.centerPage}
      footer={<BottomTabs active="book" />}
    >
      <Text style={styles.celebration}>✓</Text>
      <Copy style={styles.title}>Réservation confirmée</Copy>
      <Copy style={styles.muted}>Vos billets sont attribués à votre compte.</Copy>
      {paymentConfirmation?.statut === "paye"
        ? paymentConfirmation.billets.map((ticket) => (
            <Copy key={ticket.id_billet}>
              {ticket.iata_depart} → {ticket.iata_arrivee} · Siège {ticket.num_siege}
            </Copy>
          ))
        : null}
      <ActionButton href="/trips">Voir mes billets</ActionButton>
      <ActionButton variant="outline" href="/">Rechercher un autre vol</ActionButton>
    </Page>
  );
}

export function TripsScreen() {
  const { loadTickets } = useBooking();
  const [period, setPeriod] = useState<"a_venir" | "passes">("a_venir");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve()
      .then(() => {
        if (active) {
          setTickets([]);
          setNextOffset(0);
          setHasMore(false);
          setLoading(true);
          setError(null);
        }
        return loadTickets(period, 0);
      })
      .then((result) => {
        if (active) {
          setTickets(result);
          setNextOffset(result.length);
          setHasMore(result.length === 100);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(messageFrom(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadTickets, period]);

  const loadMore = async () => {
    setLoadingMore(true);
    setError(null);
    try {
      const nextPage = await loadTickets(period, nextOffset);
      setTickets((current) => [...current, ...nextPage]);
      setNextOffset((current) => current + nextPage.length);
      setHasMore(nextPage.length === 100);
    } catch (reason) {
      setError(messageFrom(reason));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <Page
      contentStyle={styles.tripsPage}
      footer={<BottomTabs active="trips" />}
    >
      <Header title="Mes billets" />
      <View style={styles.segment}>
        <Pressable
          style={[styles.segmentItem, period === "a_venir" && styles.segmentSelected]}
          onPress={() => setPeriod("a_venir")}
        >
          <Copy style={period === "a_venir" ? styles.link : undefined}>À venir</Copy>
        </Pressable>
        <Pressable
          style={[styles.segmentItem, period === "passes" && styles.segmentSelected]}
          onPress={() => setPeriod("passes")}
        >
          <Copy style={period === "passes" ? styles.link : undefined}>Passés</Copy>
        </Pressable>
      </View>
      {loading ? <ActivityIndicator color={palette.coral} /> : null}
      {!loading && tickets.length === 0 ? <Copy style={styles.muted}>Aucun billet pour cette période.</Copy> : null}
      {tickets.map((ticket) => (
        <Link
          key={ticket.id_billet}
          href={{ pathname: "/ticket-details", params: { id: String(ticket.id_billet) } }}
          asChild
        >
          <Pressable style={styles.ticketCard}>
            <View style={styles.flightTopline}>
              <Label>{ticket.iata_depart} → {ticket.iata_arrivee}</Label>
              <Copy style={!ticket.est_valide ? styles.error : styles.link}>
                {!ticket.est_valide ? "Annulé" : "Détails"}
              </Copy>
            </View>
            <Copy>{ticket.ville_depart ?? ticket.iata_depart} → {ticket.ville_arrivee ?? ticket.iata_arrivee}</Copy>
            <Copy style={styles.muted}>{formatDateTime(ticket.date_heure_depart)} · Siège {ticket.num_siege}</Copy>
            {ticket.remboursement === "en_cours" ? <Copy style={styles.muted}>Remboursement en cours</Copy> : null}
            {ticket.remboursement === "effectue" ? <Copy style={styles.muted}>Remboursé</Copy> : null}
          </Pressable>
        </Link>
      ))}
      {hasMore ? (
        <ActionButton
          variant="outline"
          disabled={loadingMore}
          onPress={() => void loadMore()}
        >
          {loadingMore ? "Chargement…" : "Afficher plus de billets"}
        </ActionButton>
      ) : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
    </Page>
  );
}

export function TicketDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useBooking();
  const ticketId = Number(id);
  const validTicketId = Number.isInteger(ticketId) && ticketId > 0;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string | null>(
    validTicketId ? null : "Billet introuvable.",
  );
  const [loading, setLoading] = useState(validTicketId);

  useEffect(() => {
    if (!validTicketId) return;
    let active = true;
    void api.getTicket(ticketId)
      .then((result) => {
        if (active) setTicket(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(messageFrom(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, ticketId, validTicketId]);

  return (
    <Page contentStyle={styles.page}>
      <Header title="Détail du billet" backHref="/trips" />
      {loading ? <ActivityIndicator color={palette.coral} /> : null}
      {ticket ? (
        <>
          <View style={styles.infoCard}>
            <Label>{ticket.iata_depart} → {ticket.iata_arrivee}</Label>
            <Copy style={styles.title}>{ticket.ville_depart ?? ticket.iata_depart} → {ticket.ville_arrivee ?? ticket.iata_arrivee}</Copy>
            <Copy>Départ : {formatDateTime(ticket.date_heure_depart)}</Copy>
            <Copy>Arrivée : {formatDateTime(ticket.date_heure_arrivee)}</Copy>
            <Copy>Siège : {ticket.num_siege}</Copy>
            <Copy>Classe : {ticket.classe ?? "Non précisée"}</Copy>
            <Copy>Compagnie : {ticket.compagnie ?? "Non précisée"}</Copy>
            <Copy>Prix : {ticket.prix.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</Copy>
            <Copy>Voyageur : {user?.prenom ? `${user.prenom} ${user.nom}` : user?.nom}</Copy>
            <Copy>{ticket.est_valide ? "Billet valide" : "Billet annulé"}</Copy>
            {ticket.remboursement === "en_cours" ? <Copy>Remboursement en cours</Copy> : null}
            {ticket.remboursement === "effectue" ? <Copy>Remboursement effectué</Copy> : null}
          </View>
        </>
      ) : null}
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
    </Page>
  );
}

export function ProfileScreen() {
  const { user, updateProfile, logout, deleteAccount } = useBooking();
  const [nom, setNom] = useState(user?.nom ?? "");
  const [prenom, setPrenom] = useState(user?.prenom ?? "");
  const [mail, setMail] = useState(user?.mail ?? "");
  const [telephone, setTelephone] = useState(user?.telephone ?? "");
  const [dateNaissance, setDateNaissance] = useState(user?.date_naissance?.slice(0, 10) ?? "");
  const [password, setPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setError(null);
    setNotice(null);
    if (!nom.trim() || !mail.trim()) {
      setError("Le nom et l’adresse e-mail sont obligatoires.");
      return;
    }
    if (password && (password.length < 8 || password.length > 200)) {
      setError("Le mot de passe doit contenir entre 8 et 200 caractères.");
      return;
    }
    if (dateNaissance) {
      const parsedDate = new Date(`${dateNaissance}T00:00:00.000Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dateNaissance) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== dateNaissance
      ) {
        setError("La date de naissance doit utiliser le format AAAA-MM-JJ.");
        return;
      }
    }
    setBusy(true);
    try {
      await updateProfile({
        nom: nom.trim(),
        ...(prenom.trim() ? { prenom: prenom.trim() } : {}),
        mail: mail.trim(),
        ...(telephone.trim() ? { telephone: telephone.trim() } : {}),
        ...(dateNaissance ? { date_naissance: dateNaissance } : {}),
        ...(password ? { mot_de_passe: password } : {}),
      });
      setPassword("");
      setNotice("Votre profil a été mis à jour.");
    } catch (reason) {
      setError(messageFrom(reason));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setError(null);
    if (!deletePassword) {
      setError("Saisissez votre mot de passe pour confirmer.");
      return;
    }
    setBusy(true);
    try {
      await deleteAccount(deletePassword);
      router.replace("/login");
    } catch (reason) {
      setError(messageFrom(reason));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setError(null);
    try {
      await logout();
      router.replace("/login");
    } catch (reason) {
      Alert.alert("Déconnexion", messageFrom(reason));
      router.replace("/login");
    }
  };

  return (
    <Page contentStyle={styles.page}>
      <Header title="Mon compte" backHref="/" />
      <View style={styles.profileAvatar}>
        <Text style={styles.profileInitials}>
          {`${user?.prenom?.[0] ?? ""}${user?.nom?.[0] ?? ""}`.toUpperCase()}
        </Text>
      </View>
      <Label>INFORMATIONS PERSONNELLES</Label>
      <Field label="NOM" value={nom} onChangeText={setNom} />
      <Field label="PRÉNOM" value={prenom} onChangeText={setPrenom} />
      <Field label="E-MAIL" value={mail} onChangeText={setMail} keyboardType="email-address" autoCapitalize="none" />
      <Field label="TÉLÉPHONE" value={telephone} onChangeText={setTelephone} keyboardType="phone-pad" />
      <Field label="DATE DE NAISSANCE (AAAA-MM-JJ)" value={dateNaissance} onChangeText={setDateNaissance} />
      <Field
        label="NOUVEAU MOT DE PASSE (FACULTATIF)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      {notice ? <Copy style={styles.success}>{notice}</Copy> : null}
      <ActionButton onPress={() => void save()}>{busy ? "Enregistrement…" : "Enregistrer"}</ActionButton>
      <ActionButton variant="outline" onPress={() => void signOut()}>Se déconnecter</ActionButton>
      <View style={styles.separator} />
      <ActionButton variant="outline" onPress={() => setShowDelete((visible) => !visible)}>
        {showDelete ? "Annuler la suppression" : "Supprimer mon compte"}
      </ActionButton>
      {showDelete ? (
        <View style={styles.infoCard}>
          <Copy>La suppression anonymise votre compte. Les billets valides à venir empêchent cette opération.</Copy>
          <Field
            label="MOT DE PASSE DE CONFIRMATION"
            value={deletePassword}
            onChangeText={setDeletePassword}
            secureTextEntry
          />
          <ActionButton variant="outline" onPress={() => void confirmDelete()}>
            Confirmer la suppression
          </ActionButton>
        </View>
      ) : null}
    </Page>
  );
}

export function HomeScreen() {
  const {
    user,
    criteria,
    updateCriteria,
    paymentConfirmation,
    paymentError,
  } = useBooking();
  const [searchError, setSearchError] = useState<string | null>(null);
  const [dateCalendarVisible, setDateCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const today = new Date();
  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();
  const firstWeekday = (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoBack = calendarMonth.getTime() > currentMonth.getTime();
  const selectedDateLabel = new Date(`${criteria.date}T00:00:00.000Z`).toLocaleDateString(
    "fr-FR",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  );
  const calendarMonthLabel = new Date(
    Date.UTC(calendarYear, calendarMonthIndex, 15),
  ).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" });

  const openDateCalendar = () => {
    const parsedDate = new Date(`${criteria.date}T00:00:00.000Z`);
    const initialDate = Number.isNaN(parsedDate.getTime()) ? today : parsedDate;
    const minimumMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const requestedMonth = new Date(
      initialDate.getUTCFullYear(),
      initialDate.getUTCMonth(),
      1,
    );
    setCalendarMonth(
      requestedMonth.getTime() < minimumMonth.getTime()
        ? minimumMonth
        : requestedMonth,
    );
    setDateCalendarVisible(true);
  };

  const showResults = () => {
    setSearchError(null);
    if (!criteria.depart || !criteria.arrivee) {
      setSearchError("Choisissez un aéroport de départ et d’arrivée.");
      return;
    }
    const parsedDate = new Date(`${criteria.date}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(criteria.date) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== criteria.date
    ) {
      setSearchError("Saisissez une date valide au format AAAA-MM-JJ.");
      return;
    }
    if (criteria.date < new Date().toISOString().slice(0, 10)) {
      setSearchError("La date de départ ne peut pas être passée.");
      return;
    }
    router.push("/loading");
  };

  return (
    <Page contentStyle={styles.homePage} footer={<BottomTabs active="book" />}>
      <View style={styles.homeTop}>
        <Copy style={styles.greeting}>Bonjour{user?.prenom ? ` ${user.prenom}` : ""}</Copy>
        <Link href="/profile" asChild>
          <Pressable style={styles.profileButton}>
            <Text style={styles.profileInitials}>
              {`${user?.prenom?.[0] ?? ""}${user?.nom?.[0] ?? ""}`.toUpperCase()}
            </Text>
          </Pressable>
        </Link>
      </View>
      <Copy style={styles.question}>Où voulez-vous aller ?</Copy>
      <View style={styles.bookingCard}>
        <View style={styles.bookingRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Modifier l’aéroport de départ"
            onPress={() =>
              router.push({
                pathname: "/airport-departure",
                params: { returnTo: "home" },
              })
            }
            style={styles.bookingField}
          >
            <Label>DÉPART</Label>
            <Copy style={styles.fieldValue}>{criteria.depart ? `${criteria.depart.ville ?? criteria.depart.nom ?? criteria.depart.iata} (${criteria.depart.iata})` : "Choisir un aéroport"}</Copy>
          </Pressable>
          <Text style={styles.plane}>✈</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Modifier l’aéroport d’arrivée"
            onPress={() =>
              router.push({
                pathname: "/airport-arrival",
                params: { returnTo: "home" },
              })
            }
            style={[styles.bookingField, styles.alignRight]}
          >
            <Label>ARRIVÉE</Label>
            <Copy style={styles.fieldValue}>{criteria.arrivee ? `${criteria.arrivee.ville ?? criteria.arrivee.nom ?? criteria.arrivee.iata} (${criteria.arrivee.iata})` : "Choisir un aéroport"}</Copy>
          </Pressable>
        </View>
        <View style={styles.bookingRow}>
          <View style={styles.bookingField}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Modifier la date de départ"
              onPress={openDateCalendar}
              style={styles.homeDateButton}
            >
              <Label>DATE</Label>
              <Copy style={styles.fieldValue}>{selectedDateLabel}</Copy>
              <Copy style={styles.dateHint}>Choisir dans le calendrier</Copy>
            </Pressable>
          </View>
          <View style={[styles.bookingField, styles.alignRight]}>
            <Label>VOYAGEURS · CLASSE</Label>
            <Copy style={styles.fieldValue}>{criteria.voyageurs} · {criteria.classe}</Copy>
          </View>
        </View>
        <View style={styles.bookingRow}>
          <View style={styles.counterControls}>
            <Copy style={styles.muted}>Voyageurs</Copy>
            <Pressable
              accessibilityRole="button"
              onPress={() => updateCriteria({ voyageurs: Math.max(1, criteria.voyageurs - 1) })}
              style={styles.counterButton}
            >
              <Copy>−</Copy>
            </Pressable>
            <Copy style={styles.bold}>{criteria.voyageurs}</Copy>
            <Pressable
              accessibilityRole="button"
              onPress={() => updateCriteria({ voyageurs: Math.min(500, criteria.voyageurs + 1) })}
              style={styles.counterButton}
            >
              <Copy>+</Copy>
            </Pressable>
          </View>
          <View style={styles.classChoices}>
            {["economique", "affaires", "premiere"].map((classe) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: criteria.classe === classe }}
                key={classe}
                onPress={() => updateCriteria({ classe })}
                style={[styles.classChoice, criteria.classe === classe && styles.classChoiceSelected]}
              >
                <Copy style={criteria.classe === classe ? styles.selectedSeatText : styles.muted}>
                  {classe}
                </Copy>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
      <Modal
        visible={dateCalendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDateCalendarVisible(false)}
      >
        <View style={styles.pickerOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer le calendrier"
            onPress={() => setDateCalendarVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.homeCalendar}>
            <View style={styles.homePickerHeader}>
              <Copy style={styles.calendarTitle}>Date de départ</Copy>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer le calendrier"
                onPress={() => setDateCalendarVisible(false)}
                hitSlop={8}
              >
                <Text style={styles.calendarClose}>×</Text>
              </Pressable>
            </View>
            <View style={styles.calendarNavigation}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois précédent"
                disabled={!canGoBack}
                onPress={() =>
                  setCalendarMonth(
                    new Date(calendarYear, calendarMonthIndex - 1, 1),
                  )
                }
                style={[
                  styles.calendarNavButton,
                  !canGoBack && styles.calendarNavDisabled,
                ]}
              >
                <Text style={styles.calendarNavGlyph}>‹</Text>
              </Pressable>
              <Copy style={styles.calendarMonth}>
                {calendarMonthLabel} {calendarYear}
              </Copy>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois suivant"
                onPress={() =>
                  setCalendarMonth(
                    new Date(calendarYear, calendarMonthIndex + 1, 1),
                  )
                }
                style={styles.calendarNavButton}
              >
                <Text style={styles.calendarNavGlyph}>›</Text>
              </Pressable>
            </View>
            <View style={styles.calendarGrid}>
              {WEEKDAYS.map((weekday) => (
                <View key={weekday} style={styles.calendarCell}>
                  <Copy style={styles.weekdayText}>{weekday}</Copy>
                </View>
              ))}
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <View key={`empty-${index}`} style={styles.calendarCell} />;
                }
                const isPast =
                  calendarYear === today.getFullYear() &&
                  calendarMonthIndex === today.getMonth() &&
                  day < today.getDate();
                const dateValue = formatFlightDate(
                  calendarYear,
                  calendarMonthIndex,
                  day,
                );
                const selected = dateValue === criteria.date;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${day} ${calendarMonthLabel} ${calendarYear}`}
                    accessibilityState={{ selected, disabled: isPast }}
                    disabled={isPast}
                    key={`day-${day}`}
                    onPress={() => {
                      updateCriteria({ date: dateValue });
                      setDateCalendarVisible(false);
                    }}
                    style={[
                      styles.calendarCell,
                      styles.calendarDay,
                      selected && styles.selectedDay,
                      isPast && styles.disabledDay,
                    ]}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        selected && styles.selectedDayText,
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <ActionButton
              variant="outline"
              onPress={() => setDateCalendarVisible(false)}
            >
              Fermer
            </ActionButton>
          </View>
        </View>
      </Modal>
      {searchError ? <Copy style={styles.error}>{searchError}</Copy> : null}
      <ActionButton onPress={showResults}>Voir les résultats</ActionButton>
      <ActionButton variant="quiet" href="/payment-summary">Ouvrir mon panier</ActionButton>
      {paymentConfirmation?.statut === "rembourse" ? (
        <Copy style={styles.error}>
          Paiement remboursé automatiquement : {paymentConfirmation.erreur}
        </Copy>
      ) : null}
      {paymentError ? <Copy style={styles.error}>{paymentError}</Copy> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { gap: 16 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  bold: { fontWeight: "700" },
  muted: { color: palette.muted },
  error: { color: "#ff9a9a" },
  success: { color: palette.green },
  link: { color: palette.coral, fontWeight: "700" },
  summaryHeader: { alignItems: "center", gap: 2 },
  routeCodes: { fontSize: 16, fontWeight: "700" },
  summarySub: { color: palette.muted, fontSize: 12 },
  airportPage: { gap: 14, paddingTop: 0 },
  searchBox: { marginTop: 8 },
  airportResult: {
    minHeight: 72,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: palette.line,
  },
  airportCopy: { flex: 1 },
  airportName: { fontWeight: "700" },
  airportCode: { color: palette.coral, fontSize: 17, fontWeight: "700" },
  calendarPage: { flex: 1, gap: 16 },
  calendarFooter: { marginTop: "auto" },
  loadingPage: { flex: 1, justifyContent: "space-between", paddingHorizontal: 0 },
  loadingCenter: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loadingPlane: { color: palette.coral, fontSize: 74 },
  resultsPage: { gap: 14, paddingBottom: 40 },
  flightCard: { padding: 18, borderRadius: 20, backgroundColor: palette.surface, gap: 12 },
  flightTopline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  flightMain: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  flightTiming: { gap: 4, flex: 1 },
  flightTime: { fontSize: 18, fontWeight: "700" },
  price: { color: palette.coral, fontSize: 20, fontWeight: "800" },
  airlineRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  infoCard: { borderRadius: 20, backgroundColor: palette.surface, padding: 18, gap: 10 },
  seatGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  seat: {
    minWidth: 48,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: palette.surfaceDark,
    paddingHorizontal: 8,
  },
  selectedSeat: { backgroundColor: palette.coral },
  selectedSeatText: { color: palette.background, fontWeight: "800" },
  counterRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  counterControls: { flexDirection: "row", alignItems: "center", gap: 16 },
  counterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  classChoices: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  classChoice: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6, backgroundColor: palette.surfaceDark },
  classChoiceSelected: { backgroundColor: palette.coral },
  paymentPage: { gap: 16 },
  emptyState: { flex: 1, justifyContent: "center", gap: 12 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  centerPage: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  celebration: { color: palette.green, fontSize: 64, fontWeight: "800" },
  tripsPage: { gap: 16, paddingBottom: 24 },
  segment: { flexDirection: "row", gap: 10 },
  segmentItem: { flex: 1, padding: 12, alignItems: "center", borderRadius: 14 },
  segmentSelected: { backgroundColor: palette.surface },
  ticketCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 8 },
  profileAvatar: { alignSelf: "center", width: 88, height: 88, borderRadius: 44, backgroundColor: palette.surface, alignItems: "center", justifyContent: "center" },
  profileInitials: { color: palette.coralLight, fontSize: 20, fontWeight: "800" },
  separator: { height: 1, backgroundColor: palette.line, marginVertical: 8 },
  homePage: { flex: 1, paddingTop: 16 },
  pickerOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(0, 0, 0, 0.68)",
  },
  homePickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  homeCalendar: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    padding: 20,
    gap: 16,
    backgroundColor: palette.surface,
  },
  calendarTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  calendarClose: {
    color: palette.muted,
    fontSize: 28,
    lineHeight: 30,
  },
  calendarNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calendarNavButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: palette.surfaceDark,
  },
  calendarNavDisabled: {
    opacity: 0.35,
  },
  calendarNavGlyph: {
    color: palette.text,
    fontSize: 30,
    lineHeight: 34,
  },
  calendarMonth: {
    color: palette.text,
    fontSize: 17,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarCell: {
    width: "14.2857%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayText: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  calendarDay: {
    borderRadius: 50,
  },
  selectedDay: {
    backgroundColor: palette.coral,
  },
  disabledDay: {
    opacity: 0.25,
  },
  calendarDayText: {
    color: palette.text,
    fontSize: 15,
    fontWeight: "600",
  },
  selectedDayText: {
    color: palette.background,
    fontWeight: "800",
  },
  homeDateButton: {
    gap: 4,
  },
  dateHint: {
    color: palette.muted,
    fontSize: 11,
  },
  homeTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  greeting: { fontSize: 30, fontWeight: "300" },
  question: { fontSize: 26, lineHeight: 34, fontWeight: "300" },
  profileButton: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: palette.surface },
  bookingCard: { padding: 18, borderRadius: 22, backgroundColor: palette.surface, gap: 12 },
  bookingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingVertical: 8 },
  bookingField: { flex: 1, gap: 4 },
  fieldValue: { fontWeight: "700", fontSize: 14 },
  alignRight: { alignItems: "flex-end" },
  plane: { color: palette.muted, fontSize: 22 },
});
