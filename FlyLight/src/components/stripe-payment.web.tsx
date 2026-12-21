import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { StripePaymentProps } from "./stripe-payment";
import { palette } from "./booking-ui";

export default function StripePayment(_props: StripePaymentProps) {
  const [message, setMessage] = useState(
    "Le paiement par carte est disponible dans l’application iOS ou Android.",
  );
  return (
    <View style={{ gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setMessage("Ouvrez FlyLight sur un appareil iOS ou Android pour payer.")}
        style={{
          minHeight: 52,
          borderRadius: 17,
          paddingHorizontal: 20,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: palette.surface,
        }}
      >
        <Text style={{ color: palette.text, fontSize: 17, fontWeight: "700" }}>
          Paiement mobile requis
        </Text>
      </Pressable>
      <Text accessibilityRole="alert" style={{ color: palette.muted }}>
        {message}
      </Text>
    </View>
  );
}
