import { useState } from "react";
import { Link, router } from "expo-router";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ActionButton, Copy, Field, Header, Label, Page, palette } from "@/components/booking-ui";
import {
  RegistrationFlowError,
  useBooking,
} from "@/context/booking-context";

const WEEKDAYS = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const FIRST_BIRTH_YEAR = 1900;

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateParts(value: string): [number, number, number] | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
}

export function LoginScreen() {
  const { login, authError } = useBooking();
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await login(mail.trim(), password);
      router.replace("/");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Connexion impossible.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page contentStyle={styles.page}>
      <View style={styles.brand}>
        <Label>FLYLIGHT</Label>
        <Copy style={styles.title}>Bon retour parmi nous</Copy>
        <Copy style={styles.subTitle}>Connectez-vous pour rechercher et réserver un vol.</Copy>
      </View>
      <Field
        label="ADRESSE E-MAIL"
        value={mail}
        onChangeText={setMail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Field
        label="MOT DE PASSE"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
      />
      {error || authError ? <Copy style={styles.error}>{error ?? authError}</Copy> : null}
      <ActionButton disabled={busy} onPress={() => void submit()}>
        {busy ? "Connexion…" : "Se connecter"}
      </ActionButton>
      <View style={styles.registerLine}>
        <Copy>Pas encore de compte ?</Copy>
        <Link href="/register" asChild>
          <Pressable accessibilityRole="link">
            <Copy style={styles.link}>Créer un compte</Copy>
          </Pressable>
        </Link>
      </View>
    </Page>
  );
}

export function RegisterScreen() {
  const { registerClient } = useBooking();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [mail, setMail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [choosingYear, setChoosingYear] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [offerSignIn, setOfferSignIn] = useState(false);
  const today = new Date();
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const calendarDays = Array.from(
    { length: 42 },
    (_, index) => {
      const day = index - firstWeekday + 1;
      return day > 0 && day <= dayCount ? day : null;
    },
  );
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoForward = visibleMonth.getTime() < currentMonth.getTime();
  const selectedParts = dateParts(dateNaissance);
  const selectedDateLabel = selectedParts
    ? new Date(
        selectedParts[0],
        selectedParts[1],
        selectedParts[2],
      ).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Choisir une date";
  const monthLabel = new Date(Date.UTC(year, month, 15)).toLocaleDateString(
    "fr-FR",
    { month: "long", timeZone: "UTC" },
  );

  const openCalendar = () => {
    const baseDate = selectedParts
      ? new Date(selectedParts[0], selectedParts[1], 1)
      : new Date(today.getFullYear(), today.getMonth(), 1);
    setVisibleMonth(baseDate);
    setChoosingYear(false);
    setCalendarVisible(true);
  };

  const submit = async () => {
    setError(null);
    setOfferSignIn(false);
    if (nom.trim().length === 0 || !mail.trim()) {
      setError("Le nom et l’adresse e-mail sont obligatoires.");
      return;
    }
    if (password.length < 8 || password.length > 200) {
      setError("Le mot de passe doit contenir entre 8 et 200 caractères.");
      return;
    }
    const parsedBirthDate = dateNaissance
      ? new Date(`${dateNaissance}T00:00:00.000Z`)
      : null;
    if (
      dateNaissance &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(dateNaissance) ||
        !parsedBirthDate ||
        Number.isNaN(parsedBirthDate.getTime()) ||
        parsedBirthDate.toISOString().slice(0, 10) !== dateNaissance)
    ) {
      setError("La date de naissance doit utiliser le format AAAA-MM-JJ.");
      return;
    }

    setBusy(true);
    try {
      await registerClient({
        nom: nom.trim(),
        mail: mail.trim(),
        mot_de_passe: password,
        ...(prenom.trim() ? { prenom: prenom.trim() } : {}),
        ...(telephone.trim() ? { telephone: telephone.trim() } : {}),
        ...(dateNaissance ? { date_naissance: dateNaissance } : {}),
      });
      router.replace("/");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Inscription impossible.");
      setOfferSignIn(
        reason instanceof RegistrationFlowError && reason.phase === "connexion",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page contentStyle={styles.page}>
      <Header title="Créer un compte" backHref="/login" />
      <Copy style={styles.title}>Voyagez avec FlyLight</Copy>
      <Field label="NOM" value={nom} onChangeText={setNom} autoComplete="family-name" />
      <Field label="PRÉNOM (FACULTATIF)" value={prenom} onChangeText={setPrenom} autoComplete="given-name" />
      <Field
        label="ADRESSE E-MAIL"
        value={mail}
        onChangeText={setMail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
        label="TÉLÉPHONE (FACULTATIF)"
        value={telephone}
        onChangeText={setTelephone}
        keyboardType="phone-pad"
      />
      <View style={styles.dateField}>
        <Label>DATE DE NAISSANCE</Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sélectionner la date de naissance"
          onPress={openCalendar}
          style={styles.dateFieldButton}
        >
          <Copy style={selectedParts ? undefined : styles.datePlaceholder}>
            {selectedDateLabel}
          </Copy>
          <Text style={styles.calendarGlyph}>▦</Text>
        </Pressable>
      </View>
      <Modal
        visible={calendarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarVisible(false)}
      >
        <View style={styles.calendarOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer le calendrier"
            onPress={() => setCalendarVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.calendarDialog}>
            <View style={styles.calendarTitleRow}>
              <Copy style={styles.calendarTitle}>Date de naissance</Copy>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer le calendrier"
                onPress={() => setCalendarVisible(false)}
                hitSlop={8}
              >
                <Text style={styles.calendarClose}>×</Text>
              </Pressable>
            </View>
            <View style={styles.calendarNavigation}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois précédent"
                disabled={year === FIRST_BIRTH_YEAR && month === 0}
                onPress={() => setVisibleMonth(new Date(year, month - 1, 1))}
                style={styles.calendarNavButton}
              >
                <Text style={styles.calendarNavGlyph}>‹</Text>
              </Pressable>
              <View style={styles.calendarMonthTitle}>
                <Copy style={styles.calendarMonth}>{monthLabel}</Copy>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Choisir l’année"
                  onPress={() => setChoosingYear((value) => !value)}
                >
                  <Copy style={styles.calendarYear}>{year}⌄</Copy>
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mois suivant"
                disabled={!canGoForward}
                onPress={() => setVisibleMonth(new Date(year, month + 1, 1))}
                style={[
                  styles.calendarNavButton,
                  !canGoForward && styles.calendarNavDisabled,
                ]}
              >
                <Text style={styles.calendarNavGlyph}>›</Text>
              </Pressable>
            </View>
            {choosingYear ? (
              <ScrollView style={styles.yearList} showsVerticalScrollIndicator>
                {Array.from(
                  { length: today.getFullYear() - FIRST_BIRTH_YEAR + 1 },
                  (_, index) => today.getFullYear() - index,
                ).map((candidateYear) => (
                  <Pressable
                    accessibilityRole="button"
                    key={candidateYear}
                    onPress={() => {
                      setVisibleMonth(new Date(candidateYear, month, 1));
                      setChoosingYear(false);
                    }}
                    style={[
                      styles.yearOption,
                      candidateYear === year && styles.selectedYearOption,
                    ]}
                  >
                    <Copy
                      style={
                        candidateYear === year
                          ? styles.selectedYearText
                          : undefined
                      }
                    >
                      {candidateYear}
                    </Copy>
                  </Pressable>
                ))}
              </ScrollView>
            ) : (
              <>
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
                    const isFuture =
                      year > today.getFullYear() ||
                      (year === today.getFullYear() &&
                        month > today.getMonth()) ||
                      (year === today.getFullYear() &&
                        month === today.getMonth() &&
                        day > today.getDate());
                    const selected = dateNaissance === isoDate(year, month, day);
                    return (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${day} ${monthLabel} ${year}`}
                        accessibilityState={{ selected, disabled: isFuture }}
                        disabled={isFuture}
                        key={`day-${day}`}
                        onPress={() => {
                          setDateNaissance(isoDate(year, month, day));
                          setCalendarVisible(false);
                        }}
                        style={[
                          styles.calendarCell,
                          styles.calendarDay,
                          selected && styles.selectedDay,
                          isFuture && styles.futureDay,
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
                <Copy style={styles.calendarHint}>
                  Les dates futures ne sont pas disponibles.
                </Copy>
              </>
            )}
            <ActionButton
              variant="outline"
              onPress={() => setCalendarVisible(false)}
            >
              Fermer
            </ActionButton>
          </View>
        </View>
      </Modal>
      <Field
        label="MOT DE PASSE"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
      {error ? <Copy style={styles.error}>{error}</Copy> : null}
      {offerSignIn ? (
        <ActionButton variant="outline" href="/login">
          Se connecter
        </ActionButton>
      ) : null}
      <ActionButton disabled={busy} onPress={() => void submit()}>
        {busy ? "Création du compte…" : "Créer mon compte"}
      </ActionButton>
      <Link href="/login" asChild>
        <Pressable accessibilityRole="link">
          <Copy style={styles.link}>J’ai déjà un compte</Copy>
        </Pressable>
      </Link>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 36,
  },
  brand: {
    gap: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700",
  },
  subTitle: {
    color: palette.muted,
  },
  registerLine: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  link: {
    color: palette.coral,
    fontWeight: "700",
    textAlign: "center",
  },
  error: {
    color: "#ff9a9a",
  },
  dateField: {
    minHeight: 72,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: palette.surface,
    gap: 4,
  },
  dateFieldButton: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  datePlaceholder: {
    color: palette.muted,
  },
  calendarGlyph: {
    color: palette.coral,
    fontSize: 20,
  },
  calendarOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(0, 0, 0, 0.68)",
  },
  calendarDialog: {
    width: "100%",
    maxWidth: 380,
    maxHeight: "90%",
    borderRadius: 24,
    padding: 20,
    gap: 16,
    backgroundColor: palette.surface,
  },
  calendarTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  calendarMonthTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  calendarMonth: {
    fontSize: 17,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  calendarYear: {
    color: palette.coral,
    fontSize: 17,
    fontWeight: "800",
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
  futureDay: {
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
  calendarHint: {
    color: palette.muted,
    fontSize: 13,
  },
  yearList: {
    maxHeight: 340,
  },
  yearOption: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  selectedYearOption: {
    backgroundColor: palette.surfaceDark,
  },
  selectedYearText: {
    color: palette.coral,
    fontWeight: "800",
  },
});
