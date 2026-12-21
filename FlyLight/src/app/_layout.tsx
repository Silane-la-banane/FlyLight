import { useEffect } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { router, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActionButton, Copy, Page, palette } from "@/components/booking-ui";
import { BookingProvider, useBooking } from "@/context/booking-context";

export default function RootLayout() {
  return (
    <BookingProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </BookingProvider>
  );
}

function RootNavigator() {
  const {
    authStatus,
    authError,
    paymentConfirmation,
    role,
    retrySessionRestore,
    logout,
  } = useBooking();
  const segments = useSegments();
  const firstSegment = String(segments[0] ?? "");
  const isAuthScreen = firstSegment === "login" || firstSegment === "register";

  useEffect(() => {
    if (authStatus === "signedOut" && !isAuthScreen) router.replace("/login");
    if (authStatus === "signedIn" && isAuthScreen) {
      router.replace(
        paymentConfirmation?.statut === "paye"
          ? "/confirmation"
          : paymentConfirmation?.statut === "en_cours"
            ? "/processing"
            : "/",
      );
    }
    if (
      authStatus === "signedIn" &&
      (firstSegment === "" || firstSegment === "index") &&
      paymentConfirmation?.statut === "paye"
    ) {
      router.replace("/confirmation");
    } else if (
      authStatus === "signedIn" &&
      (firstSegment === "" || firstSegment === "index") &&
      paymentConfirmation?.statut === "en_cours"
    ) {
      router.replace("/processing");
    }
  }, [authStatus, firstSegment, isAuthScreen, paymentConfirmation]);

  if (authStatus === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={palette.coral} size="large" />
        <Copy>Vérification de votre session…</Copy>
      </View>
    );
  }

  if (authStatus === "unavailable") {
    return (
      <Page contentStyle={styles.recovery}>
        <Copy style={styles.title}>Service temporairement indisponible</Copy>
        <Copy>{authError ?? "Impossible de vérifier votre session."}</Copy>
        <ActionButton onPress={() => void retrySessionRestore()}>
          Réessayer
        </ActionButton>
        <ActionButton
          variant="outline"
          onPress={() => {
            void logout().catch((error: unknown) =>
              Alert.alert(
                "Déconnexion",
                error instanceof Error ? error.message : "La session locale a été effacée.",
              ),
            );
          }}
        >
          Se déconnecter
        </ActionButton>
      </Page>
    );
  }

  if (authStatus === "signedIn" && role !== "client") {
    return (
      <Page contentStyle={styles.recovery}>
        <Copy style={styles.title}>Profil non pris en charge</Copy>
        <Copy>
          Cette version de FlyLight est destinée aux voyageurs. Les comptes compagnie et aéroport ne sont pas encore pris en charge.
        </Copy>
        <ActionButton
          variant="outline"
          onPress={() => {
            void logout().catch((error: unknown) =>
              Alert.alert(
                "Déconnexion",
                error instanceof Error ? error.message : "La session locale a été effacée.",
              ),
            );
          }}
        >
          Se déconnecter
        </ActionButton>
      </Page>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.background },
        animation: "fade",
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: palette.background,
  },
  recovery: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
});
