import { Link } from "expo-router";
import {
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

function FlightSummaryHeader() {
  return (
    <View style={styles.summaryHeader}>
      <Copy style={styles.routeCodes}>JFK　✈　LFPG</Copy>
      <Copy style={styles.summarySub}>15 Oct · 1 Adulte · Economique</Copy>
    </View>
  );
}

function AirportList({ active }: { active: "departure" | "arrival" }) {
  const isDeparture = active === "departure";
  return (
    <Page contentStyle={styles.airportPage}>
      <Header
        left={
          <Link href="/" asChild>
            <Pressable><Text style={styles.close}>×</Text></Pressable>
          </Link>
        }
      >
        <View style={styles.airportHeader}>
          <View style={styles.airportHeading}>
            <View>
              <Label style={isDeparture ? styles.selectedLabel : undefined}>DÉPART</Label>
              {isDeparture ? null : <Copy style={styles.activeCode}>JFK</Copy>}
            </View>
            <Text style={styles.planeMuted}>✈</Text>
            <View>
              <Label style={!isDeparture ? styles.selectedLabel : undefined}>ARRIVÉE</Label>
              {!isDeparture ? null : <Copy style={styles.activeCode}>LFPG</Copy>}
            </View>
          </View>
        </View>
      </Header>

      <Field
        placeholder={
          isDeparture
            ? "Rechercher une ville, un code icao..."
            : "Search Arrival Airport/City"
        }
        style={styles.searchBox}
        leftIcon
      />
      <Label style={styles.pastLabel}>
        {isDeparture ? "RECHERCHES PRÉCÉDENTES" : "PAST SEARCHES"}
      </Label>
      <AirportResult
        name="John F Kennedy International Airport"
        city="New York,US"
        code="JFK"
        href="/airport-arrival"
      />
      <AirportResult
        name="Aéroport de Paris-Charles de Gaulle"
        city="Paris, FR"
        code="LFPG"
        href="/calendar"
      />
    </Page>
  );
}

function AirportResult({
  name,
  city,
  code,
  href,
}: {
  name: string;
  city: string;
  code: string;
  href: string;
}) {
  return (
    <Link href={href as never} asChild>
      <Pressable style={styles.airportResult}>
        <View style={styles.airportCopy}>
          <Copy numberOfLines={1} style={styles.airportName}>{name}</Copy>
          <Copy style={styles.airportCity}>{city}</Copy>
        </View>
        <Copy style={styles.airportCode}>{code}</Copy>
      </Pressable>
    </Link>
  );
}

export function AirportDepartureScreen() {
  return <AirportList active="departure" />;
}

export function AirportArrivalScreen() {
  return <AirportList active="arrival" />;
}

export function CalendarScreen() {
  const days = [
    "", "", "", "", "1", "2", "3",
    "4", "5", "6", "7", "8", "9", "10",
    "11", "12", "13", "14", "15", "16", "17",
    "18", "19", "20", "21", "22", "23", "24",
    "25", "26", "27", "28", "29", "30", "31",
  ];
  return (
    <Page contentStyle={styles.calendarPage}>
      <Header
        title="Date de départ"
        left={
          <Link href="/" asChild>
            <Pressable><Text style={styles.close}>×</Text></Pressable>
          </Link>
        }
      />
      <View style={styles.weekdays}>
        {"SMTWTFS".split("").map((day, index) => (
          <Label key={`${day}-${index}`} style={styles.weekday}>{day}</Label>
        ))}
      </View>
      <Copy style={styles.month}>Oct 2020</Copy>
      <View style={styles.calendarGrid}>
        {days.map((day, index) => (
          <View key={`${day}-${index}`} style={styles.calendarCell}>
            {day ? (
              <View style={[styles.dayCircle, day === "15" && styles.selectedDay]}>
                <Copy style={styles.dayText}>{day}</Copy>
              </View>
            ) : null}
          </View>
        ))}
      </View>
      <Copy style={styles.month}>Nov 2020</Copy>
      <View style={styles.calendarGrid}>
        {Array.from({ length: 14 }, (_, index) => (
          <View key={index} style={styles.calendarCell}>
            <Copy style={styles.dayText}>{index + 1}</Copy>
          </View>
        ))}
      </View>
      <View style={styles.calendarFooter}>
        <Copy style={styles.selectedDate}>Jeudi 15 octobre 2020</Copy>
        <Copy style={styles.calendarHint}>Le prix peut être impacté par la date</Copy>
        <ActionButton href="/loading">Confirmer</ActionButton>
      </View>
    </Page>
  );
}

export function LoadingScreen() {
  return (
    <Page scroll={false} contentStyle={styles.loadingPage}>
      <FlightSummaryHeader />
      <View style={styles.loadingCenter}>
        <Text style={styles.loadingPlane}>✈</Text>
        <Copy style={styles.loadingTitle}>Attachez vos ceintures !</Copy>
        <Copy style={styles.loadingSub}>Recherche des meilleurs résultats</Copy>
      </View>
      <ActionButton href="/results" variant="quiet" style={styles.loadingAction}>
        Afficher les vols
      </ActionButton>
    </Page>
  );
}

const flightOptions = [
  { award: "LE PLUS RAPIDE", time: "23:45 - 4:30", duration: "15h 15m • Direct", price: "45,168", airline: "United Airlines UA 802", brand: "UA" },
  { award: "LE MOINS CHER", time: "1:55 - 7:00", duration: "15h 35m • Direct", price: "44,760", airline: "Air India AI 101", brand: "AI" },
  { award: "", time: "2:15 - 7:25", duration: "15h 25m • Direct", price: "49,550", airline: "Turkish Airlines", brand: "TK" },
];

function FlightCard({ index }: { index: number }) {
  const flight = flightOptions[index];
  return (
    <Link href="/flight-details" asChild>
      <Pressable style={styles.flightCard}>
        <View style={styles.flightTopline}>
          <Label>JFK - LFPG</Label>
          <Copy style={styles.award}>{flight.award}</Copy>
        </View>
        <View style={styles.flightMain}>
          <View style={styles.flightTiming}>
            <Copy style={styles.flightTime}>{flight.time}</Copy>
            <Copy style={styles.flightDuration}>{flight.duration}</Copy>
          </View>
          <Copy style={styles.flightPrice}>€ {flight.price}</Copy>
        </View>
        <View style={styles.airlineRow}>
          <BrandPlaceholder name={flight.brand} />
          <Copy>{flight.airline}</Copy>
        </View>
      </Pressable>
    </Link>
  );
}

export function ResultsScreen() {
  return (
    <Page contentStyle={styles.resultsPage}>
      <Header backHref="/loading">
        <FlightSummaryHeader />
      </Header>
      <View style={styles.notice}>
        <Copy style={styles.noticeText}>Vérifiez les mesures sanitaires avant de partir</Copy>
        <Copy style={styles.noticeArrow}>➜</Copy>
      </View>
      <Label>20 VOLS DISPONIBLES</Label>
      {flightOptions.map((flight, index) => <FlightCard key={flight.brand} index={index} />)}
      <View style={styles.sortFilter}>
        <Copy style={styles.sortLabel}>Trier</Copy>
        <View style={styles.sortDivider} />
        <Copy style={styles.sortLabel}>Filtrer</Copy>
      </View>
    </Page>
  );
}

function FlightInfoCard({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.flightCard, compact && styles.compactFlightCard]}>
      <View style={styles.flightTopline}>
        <Label>JFK - LFPG</Label>
        <Copy style={styles.award}>LE PLUS RAPIDE</Copy>
      </View>
      <View style={styles.flightMain}>
        <View>
          <Copy style={styles.flightTime}>23:45 - 4:30</Copy>
          <Copy style={styles.flightDuration}>15h 15m · Direct</Copy>
        </View>
        <Copy style={styles.flightPrice}>€ 45,168</Copy>
      </View>
      <View style={styles.airlineRow}>
        <BrandPlaceholder name="AF" />
        <Copy>Air France</Copy>
      </View>
    </View>
  );
}

export function FlightDetailsScreen() {
  return (
    <Page contentStyle={styles.detailsPage}>
      <Header title="Détails du vol" backHref="/results" />
      <View style={styles.timeline}>
        <View style={styles.timelineDot} />
        <View style={styles.timelineLine} />
        <View style={styles.timelineContent}>
          <Copy style={styles.locationTitle}>John F. Kennedy International Airport</Copy>
          <Copy style={styles.locationTime}>Départ : 10:38, Jeudi 15 octobre</Copy>
          <FlightInfoCard compact />
          <Copy style={styles.locationTitle}>Aéroport de Paris-Charles de Gaulle</Copy>
          <Copy style={styles.locationTime}>Arrivée : 14:35, Jeudi 15 octobre</Copy>
        </View>
      </View>
      <View style={styles.infoCard}>
        <Copy style={styles.cardHeading}>Que fait l’équipage pour assurer votre sécurité ?</Copy>
        {["L’équipage porte des protections", "Lingettes nettoyantes disponibles", "Kit d’urgence"].map((item) => (
          <Copy key={item} style={styles.checkLine}>●　{item}</Copy>
        ))}
      </View>
      <View style={styles.infoCard}>
        <Copy style={styles.cardHeading}>Le point écologie</Copy>
        <View style={styles.planePlaceholder}><Text style={styles.planePlaceholderText}>✈</Text></View>
        <Copy>Vous allez voler avec un Airbus A330</Copy>
        <View style={styles.separator} />
        <Copy style={styles.locationTime}>Emission de CO2 sur ce vol :</Copy>
        <View style={styles.co2Row}><Copy style={styles.flightTime}>364 kg</Copy><Copy style={styles.greenText}>-22% de la moyenne</Copy></View>
      </View>
      <View style={styles.infoCard}>
        <Copy style={styles.cardHeading}>Les points en plus</Copy>
        <Copy>Average legroom (31 in)</Copy>
        <Copy>In-seat USB outlet</Copy>
        <Copy>On-demand video</Copy>
      </View>
      <View style={styles.stickyFooter}>
        <View><Label>PRIX TOTAL</Label><Copy>€ 45,168　ⓘ</Copy></View>
        <ActionButton href="/passenger" style={styles.footerButton}>Continuer</ActionButton>
      </View>
    </Page>
  );
}

export function PassengerScreen() {
  return (
    <Page contentStyle={styles.passengerPage}>
      <Header title="Détails du vol" backHref="/results" />
      <View style={styles.passportNotice}><Copy style={styles.passportNoticeText}>ⓘ　Ces détails doivent correspondre avec votre passeport</Copy></View>
      <View style={styles.genderRow}>
        <Copy>◯　Male</Copy><Copy style={styles.checkedGender}>●　Female</Copy>
      </View>
      <View style={styles.formRow}>
        <Field label="PRÉNOM" value="Samantha" style={styles.halfField} />
        <Field label="NOM" value="Ruth" style={styles.halfField} />
      </View>
      <Field label="MAIL" value="samantha.r@gmail.com" />
      <Copy style={styles.helperText}>Votre ticket sera aussi envoyé par mail</Copy>
      <Field label="NUMÉRO DE TÉLÉPHONE" value="🇮🇳 +91 　96443 45332" />
      <View style={styles.formRow}>
        <Field label="NATIONALITÉ" value="Indian　⌄" style={styles.halfField} />
        <Field label="NAISSANCE" value="25/09/1985" style={styles.halfField} />
      </View>
      <Label style={styles.sectionLabel}>PASSPORT</Label>
      <Field label="NUMÉRO" value="B 4534546" />
      <View style={styles.formRow}>
        <Field label="PAYS D’ÉMISSION" value="Indian　⌄" style={styles.halfField} />
        <Field label="EXPIRE LE" value="25/09/2030" style={styles.halfField} />
      </View>
      <View style={styles.stickyFooter}>
        <View><Label>PRIX TOTAL</Label><Copy>€ 45,168　ⓘ</Copy></View>
        <ActionButton href="/payment-summary" style={styles.footerButton}>Continuer</ActionButton>
      </View>
    </Page>
  );
}

export function PaymentSummaryScreen() {
  return (
    <Page contentStyle={styles.paymentPage}>
      <Header title="Résumé et paiement" backHref="/passenger" />
      <View style={styles.infoCard}>
        <View style={styles.summaryRoutes}>
          <View><Label>DEPART</Label><Copy style={styles.flightTime}>JFK</Copy><Copy>New York,US</Copy><Copy style={styles.locationTime}>10:38, Jeu 15 oct</Copy></View>
          <Text style={styles.planeMuted}>✈</Text>
          <View style={styles.alignRight}><Label>ARRIVÉE</Label><Copy style={styles.flightTime}>LFPG</Copy><Copy>Paris, FR</Copy><Copy style={styles.locationTime}>14:35, Jeudi 15 oct</Copy></View>
        </View>
        <View style={styles.separator} />
        <View style={styles.airlineRow}><BrandPlaceholder name="UA" /><View><Copy style={styles.bold}>United Airline UA 802</Copy><Copy style={styles.locationTime}>15h 15m · Direct</Copy></View></View>
        <View style={styles.separator} />
        <Label>VOYAGEUR</Label><Copy style={styles.bold}>Samantha Ruth</Copy><Copy>samantha.r@gmail.com</Copy>
      </View>
      <View style={styles.paymentTitle}><Text style={styles.lockIcon}>▣</Text><Label>MÉTHODE DE PAIEMENT</Label></View>
      <View style={styles.paymentMethods}>
        <View style={styles.cardBrands}>
          <Text style={styles.cardCheck}>●</Text><Text style={styles.mastercard}>●●</Text><Text style={styles.visa}>VISA</Text><Text style={styles.amex}>AMEX</Text>
        </View>
        {["EMI", "UPI", "Wallets", "Net Banking"].map((method) => (
          <View key={method} style={styles.paymentMethod}><Text style={styles.radio}>◯</Text><Copy>{method}</Copy></View>
        ))}
      </View>
      <Copy style={styles.terms}>En continuant, vous acceptez la <Copy style={styles.coralText}>politique de confidentialité</Copy> et les <Copy style={styles.coralText}>conditions d’utilisation</Copy></Copy>
      <View style={styles.stickyFooter}>
        <View><Label>PRIX TOTAL</Label><Copy style={styles.bold}>€ 45,168</Copy></View>
        <ActionButton href="/card-payment" style={styles.footerButton}>Continuer</ActionButton>
      </View>
    </Page>
  );
}

export function CardPaymentScreen() {
  return (
    <Page contentStyle={styles.cardPaymentPage}>
      <Header title="Payer par carte" backHref="/payment-summary" />
      <Field label="NUMÉRO DE CARTE" value="5242 5408 0056 4487" right={<Text style={styles.mastercard}>●●</Text>} />
      <Field label="NOM DU DÉTENTEUR" value="Samantha Ruth" />
      <View style={styles.formRow}>
        <Field label="EXPIRE LE" value="09/26" style={styles.halfField} />
        <Field label="CVV" value="544" style={styles.halfField} />
      </View>
      <View style={styles.cardPaymentFooter}>
        <View><Label>PRIX TOTAL</Label><Copy style={styles.bold}>€ 45,168　ⓘ</Copy></View>
        <ActionButton href="/processing" style={styles.footerButton}>Payer</ActionButton>
      </View>
    </Page>
  );
}

export function ProcessingScreen() {
  return (
    <Page scroll={false} contentStyle={styles.processingPage}>
      <View style={styles.processingGraphic}><View style={styles.orbit}><Text style={styles.orbitPlane}>✈</Text></View></View>
      <View style={styles.processingText}>
        <Copy style={styles.bold}>Paiement en cours</Copy>
        <Copy style={styles.locationTime}>Nous interrogeons votre banque</Copy>
      </View>
      <ActionButton href="/confirmation" variant="quiet">Terminer la démonstration</ActionButton>
    </Page>
  );
}

export function ConfirmationScreen() {
  return (
    <Page
      scroll={false}
      contentStyle={styles.confirmationPage}
      footer={<BottomTabs active="book" />}
    >
      <Link href="/" asChild><Pressable style={styles.confirmClose}><Text style={styles.close}>×</Text></Pressable></Link>
      <View style={styles.confirmCenter}>
        <Text style={styles.celebration}>🎉</Text>
        <Copy style={styles.confirmTitle}>Et voilà !</Copy>
        <Copy style={styles.confirmTitle}>Réservation confirmée</Copy>
        <Copy style={styles.confirmSub}>Une copie a été envoyé par mail</Copy>
      </View>
    </Page>
  );
}

export function TripsScreen() {
  return (
    <Page
      scroll={false}
      contentStyle={styles.tripsPage}
      footer={<BottomTabs active="trips" />}
    >
      <View style={styles.segment}><View style={styles.segmentSelected}><Copy style={styles.coralText}>A venir</Copy></View><Copy>Passé</Copy></View>
      {[false, true].map((ticket) => (
        <View key={String(ticket)} style={styles.ticketCard}>
          <View style={styles.summaryRoutes}>
            <View><Label style={styles.ticketLabel}>DÉPART</Label><Copy style={styles.ticketCode}>JFK</Copy><Copy style={styles.ticketMuted}>New York,US</Copy><Copy style={styles.ticketMuted}>10:38, Jeu 15 oct</Copy></View>
            <Text style={styles.ticketPlane}>✈</Text>
            <View style={styles.alignRight}><Label style={styles.ticketLabel}>ARRIVÉE</Label><Copy style={styles.ticketCode}>LFPG</Copy><Copy style={styles.ticketMuted}>Paris, FR</Copy><Copy style={styles.ticketMuted}>14:35, Jeu 15 oct</Copy></View>
          </View>
          {ticket ? (
            <>
              <View style={styles.ticketDivider} />
              <View style={styles.ticketTriples}><View><Label>PORTE</Label><Copy style={styles.ticketCode}>C2</Copy></View><View><Label>VOL</Label><Copy style={styles.ticketCode}>UA 902Y</Copy></View><View><Label>SIÈGE</Label><Copy style={styles.ticketCode}>14E</Copy></View></View>
              <View style={styles.ticketDivider} />
              <View style={styles.summaryRoutes}><View><Label>VOYAGEUR</Label><Copy style={styles.ticketCode}>Samantha Ruth</Copy></View><View style={styles.alignRight}><Label>CLASSE</Label><Copy style={styles.ticketCode}>Economique</Copy></View></View>
              <View style={styles.ticketDivider} />
              <View style={styles.summaryRoutes}><View><Label>NUMÉRO DE TICKET</Label><Copy style={styles.ticketCode}>01672721252926</Copy></View><View style={styles.qrPlaceholder}><Text style={styles.qrText}>▦▦▦</Text></View></View>
            </>
          ) : null}
        </View>
      ))}
    </Page>
  );
}

export function ProfileScreen() {
  return (
    <Page contentStyle={styles.profilePage}>
      <Header title="Compte" backHref="/" />
      <View style={styles.profilePhoto}>
        <Text style={styles.profileInitials}>SR</Text>
        <View style={styles.cameraBadge}>
          <Text style={styles.cameraBadgeText}>▣</Text>
        </View>
      </View>
      <Copy style={styles.changePhoto}>Changer de photo</Copy>
      <Copy style={styles.uploadHint}>JPG or PNG, 5 MB max</Copy>
      <View style={styles.separator} />
      <Label>INFORMATIONS PERSONNELLES</Label>
      <View style={styles.formRow}><Field label="PRÉNOM" value="Samantha" style={styles.halfField} /><Field label="NOM" value="Ruth" style={styles.halfField} /></View>
      <Field label="MAIL" value="samantha.r@gmail.com" />
      <Field label="NUMÉRO DE TÉLÉPHONE" value="🇮🇳 +91  96443 45332" />
      <Field label="DEVISE" value="EURO - €" />
      <ActionButton>Sauvegarder</ActionButton>
      <View style={styles.separator} />
      <ActionButton variant="outline">↪　Se déconnecter</ActionButton>
    </Page>
  );
}

const styles = StyleSheet.create({
  airportPage: {
    gap: 20,
    paddingTop: 0,
  },
  airportHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  airportHeading: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  close: {
    color: palette.text,
    fontSize: 38,
    lineHeight: 40,
    fontWeight: "600",
  },
  selectedLabel: {
    color: palette.text,
  },
  activeCode: {
    color: palette.coral,
    fontSize: 17,
    fontWeight: "700",
  },
  planeMuted: {
    color: palette.surface,
    fontSize: 27,
    fontWeight: "900",
  },
  headerSpacer: {
    width: 30,
  },
  searchBox: {
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 30,
    height: 72,
    borderRadius: 22,
  },
  pastLabel: {
    marginHorizontal: 4,
  },
  airportResult: {
    minHeight: 74,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 4,
  },
  airportCopy: {
    flex: 1,
  },
  airportName: {
    fontSize: 16,
    fontWeight: "700",
  },
  airportCity: {
    color: palette.muted,
    marginTop: 3,
  },
  airportCode: {
    color: palette.coral,
    fontSize: 17,
    fontWeight: "700",
  },
  calendarPage: {
    flex: 1,
    gap: 18,
  },
  weekdays: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  weekday: {
    width: "14.28%",
    textAlign: "center",
  },
  month: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "400",
    marginTop: 12,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 18,
  },
  calendarCell: {
    width: "14.28%",
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedDay: {
    backgroundColor: palette.surface,
  },
  dayText: {
    textAlign: "center",
  },
  calendarFooter: {
    marginTop: "auto",
    borderTopWidth: 1,
    borderColor: palette.line,
    paddingTop: 14,
    gap: 4,
  },
  selectedDate: {
    textAlign: "center",
    fontSize: 14,
  },
  calendarHint: {
    color: palette.muted,
    textAlign: "center",
    marginBottom: 12,
  },
  loadingPage: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  summaryHeader: {
    alignItems: "center",
    gap: 2,
  },
  routeCodes: {
    fontSize: 16,
    fontWeight: "700",
  },
  summarySub: {
    color: palette.muted,
  },
  loadingCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingPlane: {
    color: palette.coral,
    fontSize: 92,
    marginBottom: 160,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  loadingSub: {
    color: palette.muted,
  },
  loadingAction: {
    marginHorizontal: 24,
  },
  resultsPage: {
    gap: 14,
  },
  notice: {
    minHeight: 180,
    justifyContent: "space-between",
    borderRadius: 22,
    backgroundColor: palette.yellow,
    padding: 24,
  },
  noticeText: {
    color: "#22242a",
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "400",
  },
  noticeArrow: {
    color: "#9b895d",
    fontSize: 32,
    fontWeight: "900",
  },
  flightCard: {
    padding: 20,
    borderRadius: 22,
    backgroundColor: palette.surface,
    gap: 14,
  },
  flightTopline: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  award: {
    color: palette.coral,
    fontSize: 15,
    fontWeight: "800",
  },
  flightMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flightTiming: {
    gap: 2,
  },
  flightTime: {
    fontSize: 19,
    fontWeight: "700",
  },
  flightDuration: {
    color: "#c5c6cb",
    fontSize: 14,
  },
  flightPrice: {
    color: palette.text,
    fontSize: 28,
    fontWeight: "800",
  },
  airlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sortFilter: {
    position: "absolute",
    bottom: 38,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    gap: 16,
    backgroundColor: palette.surfaceDark,
  },
  sortLabel: {
    color: palette.coral,
    fontWeight: "700",
  },
  sortDivider: {
    height: 22,
    width: 1,
    backgroundColor: palette.line,
  },
  detailsPage: {
    gap: 16,
    paddingBottom: 96,
  },
  timeline: {
    flexDirection: "row",
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    borderColor: palette.surface,
    marginTop: 3,
  },
  timelineLine: {
    position: "absolute",
    top: 20,
    bottom: 16,
    left: 6,
    borderLeftWidth: 2,
    borderStyle: "dashed",
    borderColor: palette.surface,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 16,
    gap: 6,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  locationTime: {
    color: palette.muted,
    fontSize: 13,
  },
  compactFlightCard: {
    padding: 16,
    marginVertical: 10,
    gap: 12,
  },
  infoCard: {
    borderRadius: 20,
    backgroundColor: palette.surface,
    padding: 18,
    gap: 12,
  },
  cardHeading: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: "400",
  },
  checkLine: {
    fontSize: 13,
  },
  planePlaceholder: {
    height: 76,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  planePlaceholderText: {
    color: "#b9d1e2",
    fontSize: 50,
  },
  separator: {
    height: 1,
    backgroundColor: palette.line,
    marginVertical: 8,
  },
  co2Row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  greenText: {
    color: palette.green,
    fontWeight: "700",
  },
  stickyFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.background,
    paddingHorizontal: 24,
  },
  footerButton: {
    width: "45%",
    minHeight: 54,
  },
  passengerPage: {
    gap: 14,
    paddingBottom: 100,
  },
  passportNotice: {
    backgroundColor: palette.green,
    minHeight: 88,
    paddingHorizontal: 20,
    borderRadius: 20,
    justifyContent: "center",
  },
  passportNoticeText: {
    color: "#29352e",
    fontSize: 17,
    lineHeight: 25,
  },
  genderRow: {
    flexDirection: "row",
    gap: 28,
    paddingVertical: 12,
  },
  checkedGender: {
    color: palette.text,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  helperText: {
    color: palette.muted,
    marginTop: -8,
    paddingHorizontal: 8,
  },
  sectionLabel: {
    marginTop: 8,
  },
  paymentPage: {
    gap: 16,
    paddingBottom: 108,
  },
  summaryRoutes: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  alignRight: {
    alignItems: "flex-end",
  },
  bold: {
    fontWeight: "700",
  },
  paymentTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 4,
  },
  lockIcon: {
    color: palette.muted,
    fontSize: 20,
  },
  paymentMethods: {
    borderRadius: 20,
    backgroundColor: palette.surface,
    paddingHorizontal: 20,
  },
  cardBrands: {
    height: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: palette.line,
  },
  cardCheck: {
    color: palette.coral,
    fontSize: 21,
  },
  mastercard: {
    color: "#ed172d",
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -8,
  },
  visa: {
    color: "#eef0f4",
    fontSize: 18,
    fontWeight: "900",
    fontStyle: "italic",
  },
  amex: {
    color: "#3980c5",
    fontSize: 12,
    fontWeight: "900",
    borderWidth: 1,
    borderColor: "#3980c5",
    padding: 3,
  },
  paymentMethod: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderBottomWidth: 1,
    borderColor: palette.line,
  },
  radio: {
    color: "#c4c6cc",
    fontSize: 21,
  },
  terms: {
    marginHorizontal: 8,
    fontSize: 14,
  },
  coralText: {
    color: palette.coral,
    fontWeight: "700",
  },
  cardPaymentPage: {
    gap: 18,
    flex: 1,
  },
  cardPaymentFooter: {
    marginTop: "auto",
    marginHorizontal: -24,
    minHeight: 96,
    borderTopWidth: 1,
    borderColor: palette.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  processingPage: {
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  processingGraphic: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  orbit: {
    width: 145,
    height: 145,
    borderWidth: 4,
    borderColor: palette.surface,
    borderStyle: "dashed",
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  orbitPlane: {
    position: "absolute",
    bottom: 14,
    right: 5,
    color: palette.coral,
    fontSize: 25,
  },
  processingText: {
    alignItems: "center",
    gap: 5,
    marginBottom: 24,
  },
  confirmationPage: {
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 0,
  },
  confirmClose: {
    marginTop: 12,
    alignSelf: "flex-start",
  },
  confirmCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  celebration: {
    fontSize: 46,
    marginBottom: 8,
  },
  confirmTitle: {
    fontSize: 26,
    lineHeight: 36,
    textAlign: "center",
    fontWeight: "400",
  },
  confirmSub: {
    marginTop: 8,
    fontSize: 16,
  },
  tripsPage: {
    flex: 1,
    gap: 12,
    paddingTop: 24,
    paddingBottom: 0,
  },
  segment: {
    alignSelf: "center",
    width: "74%",
    height: 60,
    borderRadius: 18,
    backgroundColor: palette.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  segmentSelected: {
    width: "48%",
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: palette.background,
  },
  ticketCard: {
    backgroundColor: palette.mint,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  ticketLabel: {
    color: "#92b4b1",
  },
  ticketCode: {
    color: "#20282c",
    fontSize: 17,
    fontWeight: "700",
  },
  ticketMuted: {
    color: "#607a7d",
    fontSize: 13,
  },
  ticketPlane: {
    color: "#79aaa8",
    fontSize: 20,
  },
  ticketDivider: {
    height: 1,
    backgroundColor: "#a7d5d2",
    marginVertical: 4,
  },
  ticketTriples: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  qrPlaceholder: {
    width: 48,
    height: 48,
    borderWidth: 3,
    borderColor: "#20282c",
    alignItems: "center",
    justifyContent: "center",
  },
  qrText: {
    color: "#20282c",
    fontSize: 17,
    fontWeight: "900",
  },
  profilePage: {
    gap: 14,
  },
  profilePhoto: {
    alignSelf: "center",
    marginTop: 24,
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: palette.surface,
    borderWidth: 2,
    borderColor: "#58636b",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitials: {
    color: palette.coralLight,
    fontSize: 35,
    fontWeight: "700",
  },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: 2,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBadgeText: {
    color: "#292a2e",
    fontSize: 16,
  },
  changePhoto: {
    color: palette.coral,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  uploadHint: {
    color: palette.muted,
    textAlign: "center",
    marginTop: -10,
  },
});
