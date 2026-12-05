import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ActionButton,
  BottomTabs,
  Copy,
  Label,
  Page,
  palette,
} from "@/components/booking-ui";

function BookingField({
  href,
  label,
  value,
  placeholder,
  align = "left",
}: {
  href: string;
  label: string;
  value?: string;
  placeholder?: string;
  align?: "left" | "right";
}) {
  return (
    <Link href={href as never} asChild>
      <Pressable
        style={StyleSheet.flatten([
          styles.field,
          align === "right" && styles.alignRight,
        ])}
      >
        <Label>{label}</Label>
        <Copy style={[styles.fieldValue, !value && styles.placeholder]}>
          {value || placeholder}
        </Copy>
      </Pressable>
    </Link>
  );
}

export default function BookingHomeScreen() {
  return (
    <Page contentStyle={styles.content} footer={<BottomTabs active="book" />}>
      <View style={styles.top}>
        <Link href="/profile" asChild>
          <Pressable style={styles.avatar}><Text style={styles.avatarText}>SR</Text></Pressable>
        </Link>
      </View>
      <Copy style={styles.greeting}>Bonjour Rupert</Copy>
      <Copy style={styles.question}>Ou voulez-vous aller ?</Copy>
      <View style={styles.bookingCard}>
        <View style={styles.tripTypes}>
          <Copy style={styles.activeTrip}>Aller simple</Copy>
          <Copy style={styles.mutedTrip}>Multi destination</Copy>
        </View>
        <View style={styles.returnRow}>
          <Copy style={styles.mutedTrip}>Ajouter un retour</Copy>
          <View style={styles.returnCircle} />
        </View>
        <View style={styles.fieldRows}>
          <View style={styles.row}>
            <BookingField href="/airport-departure" label="DÉPART" placeholder="Choisir une ville" />
            <Text style={styles.plane}>✈</Text>
            <BookingField href="/airport-arrival" label="ARRIVÉE" value="LFPG" align="right" />
          </View>
          <View style={styles.row}>
            <BookingField href="/calendar" label="DATE DU VOYAGE" value="Mardi 4 Octobre" />
            <BookingField href="/calendar" label="DATE DU RETOUR" placeholder="Select Date" align="right" />
          </View>
          <View style={styles.row}>
            <BookingField href="/passenger" label="VOYAGEURS" value="1 Adulte" />
            <BookingField href="/passenger" label="CLASSE" value="Economique" align="right" />
          </View>
        </View>
        <View style={styles.directRow}>
          <View style={styles.checked}><Text style={styles.check}>✓</Text></View>
          <Copy style={styles.directLabel}>Afficher seulement les vols directs</Copy>
        </View>
      </View>
      <ActionButton href="/airport-departure" style={styles.searchButton}>Rechercher</ActionButton>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 8,
  },
  top: {
    height: 62,
    justifyContent: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: palette.coralLight,
    fontSize: 13,
    fontWeight: "700",
  },
  greeting: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "300",
  },
  question: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "300",
    marginBottom: 8,
  },
  bookingCard: {
    backgroundColor: palette.surface,
    borderRadius: 22,
    padding: 20,
    gap: 6,
  },
  tripTypes: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  activeTrip: {
    color: palette.coral,
    fontSize: 17,
    fontWeight: "700",
  },
  mutedTrip: {
    color: palette.muted,
    fontSize: 16,
    fontWeight: "700",
  },
  returnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  returnCircle: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: "#c5c6cb",
    borderRadius: 11,
  },
  fieldRows: {
    marginHorizontal: -20,
  },
  row: {
    minHeight: 78,
    borderTopWidth: 1,
    borderColor: "#3a3d45",
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
  },
  field: {
    flex: 1,
    gap: 4,
  },
  alignRight: {
    alignItems: "flex-end",
  },
  fieldValue: {
    fontWeight: "700",
    fontSize: 15,
  },
  placeholder: {
    color: palette.muted,
  },
  plane: {
    color: "#4b4e56",
    fontSize: 22,
    fontWeight: "800",
  },
  directRow: {
    minHeight: 48,
    borderTopWidth: 1,
    borderColor: "#3a3d45",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 8,
  },
  checked: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: palette.coral,
    justifyContent: "center",
    alignItems: "center",
  },
  check: {
    color: palette.background,
    fontSize: 13,
    fontWeight: "900",
  },
  directLabel: {
    fontSize: 14,
  },
  searchButton: {
    marginTop: 2,
    minHeight: 64,
    backgroundColor: palette.surface,
  },
});
