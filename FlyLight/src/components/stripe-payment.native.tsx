import { useEffect, useState } from "react";
import { PaymentSheetError, StripeProvider, useStripe } from "@stripe/stripe-react-native";
import * as Linking from "expo-linking";
import { ActivityIndicator, View } from "react-native";
import { ActionButton, Copy, palette } from "./booking-ui";
import type { StripePaymentProps } from "./stripe-payment";
import { STRIPE_PUBLISHABLE_KEY } from "@/constants/config";
import type { PaymentIntent } from "@/services/api/types";

export default function StripePayment(props: StripePaymentProps) {
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [loading, setLoading] = useState(false);

  const begin = async () => {
    setLoading(true);
    try {
      setIntent(await props.onCreateIntent());
    } catch (error) {
      props.onError(error instanceof Error ? error.message : "Impossible de préparer le paiement.");
    } finally {
      setLoading(false);
    }
  };

  if (!intent) {
    return (
      <ActionButton disabled={loading} onPress={() => void begin()}>
        {loading ? "Préparation du paiement…" : "Payer par carte"}
      </ActionButton>
    );
  }

  const publishableKey = intent.cle_publique ?? STRIPE_PUBLISHABLE_KEY;
  if (!publishableKey.startsWith("pk_")) {
    return (
      <Copy style={{ color: "#ff9a9a" }}>
        Configuration Stripe publique invalide. Contactez le support.
      </Copy>
    );
  }
  return (
    <StripeProvider
      key={publishableKey}
      publishableKey={publishableKey}
      urlScheme="flylight"
    >
      <PaymentSheetCheckout intent={intent} {...props} />
    </StripeProvider>
  );
}

function PaymentSheetCheckout({
  intent,
  onPaid,
  onError,
}: StripePaymentProps & { intent: PaymentIntent }) {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [setupAttempt, setSetupAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void initPaymentSheet({
      merchantDisplayName: "FlyLight",
      paymentIntentClientSecret: intent.client_secret,
      allowsDelayedPaymentMethods: false,
      returnURL: Linking.createURL(""),
    })
      .then(({ error }) => {
        if (!active) return;
        if (error) {
          setSetupError(error.message);
          onError(error.message);
        } else {
          setReady(true);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error
            ? error.message
            : "Impossible d’ouvrir le formulaire de paiement.";
          setSetupError(message);
          onError(message);
        }
      });
    return () => {
      active = false;
    };
  }, [initPaymentSheet, intent.client_secret, onError, setupAttempt]);

  const pay = async () => {
    setLoading(true);
    try {
      const { error } = await presentPaymentSheet();
      if (error) {
        if (error.code !== PaymentSheetError.Canceled) onError(error.message);
        return;
      }
      await onPaid();
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Impossible de confirmer le paiement.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <ActionButton
        disabled={!ready || loading}
        onPress={() => void pay()}
        style={{ opacity: ready ? 1 : 0.6 }}
      >
        {loading ? "Paiement en cours…" : "Continuer avec Stripe"}
      </ActionButton>
      {!ready ? (
        setupError ? (
          <ActionButton
            variant="outline"
            onPress={() => {
              setReady(false);
              setSetupError(null);
              onError("");
              setSetupAttempt((attempt) => attempt + 1);
            }}
          >
            Réessayer de préparer le paiement
          </ActionButton>
        ) : (
          <View style={{ alignItems: "center", gap: 8 }}>
            <ActivityIndicator color={palette.coral} />
            <Copy>Préparation du formulaire sécurisé…</Copy>
          </View>
        )
      ) : null}
    </View>
  );
}
