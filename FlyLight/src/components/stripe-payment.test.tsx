import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { describe, expect, it, jest } from "@jest/globals";
import StripePayment from "./stripe-payment.native";

const mockInitPaymentSheet = jest.fn<
  () => Promise<{ error: null }>
>();
const mockPresentPaymentSheet = jest.fn<
  () => Promise<{ error: { code: string; message: string } | null }>
>();

jest.mock("@stripe/stripe-react-native", () => ({
  PaymentSheetError: { Canceled: "Canceled" },
  StripeProvider: ({ children }: { children: React.ReactNode }) => children,
  useStripe: () => ({
    initPaymentSheet: mockInitPaymentSheet,
    presentPaymentSheet: mockPresentPaymentSheet,
  }),
}));

jest.mock("expo-linking", () => ({
  createURL: () => "flylight://",
}));

describe("Stripe PaymentSheet", () => {
  it("treats user cancellation as retryable and does not call onError", async () => {
    mockInitPaymentSheet.mockResolvedValue({ error: null });
    mockPresentPaymentSheet.mockResolvedValue({
      error: { code: "Canceled", message: "Annulation utilisateur" },
    });
    const onCreateIntent = jest.fn(async () => ({
      payment_intent_id: "pi-test",
      client_secret: "pi_secret_test",
      cle_publique: "pk_test_example",
      montant_centimes: 1000,
      montant: 10,
      devise: "EUR",
      billets: [1],
    }));
    const onPaid = jest.fn(async () => {});
    const onError = jest.fn();

    const { getByRole } = await render(
      <StripePayment
        onCreateIntent={onCreateIntent}
        onPaid={onPaid}
        onError={onError}
      />,
    );

    await fireEvent.press(getByRole("button", { name: "Payer par carte" }));
    await waitFor(() => expect(mockInitPaymentSheet).toHaveBeenCalled());
    await waitFor(() =>
      expect(getByRole("button", { name: "Continuer avec Stripe" })).toBeTruthy(),
    );

    await fireEvent.press(
      getByRole("button", { name: "Continuer avec Stripe" }),
    );

    await waitFor(() => expect(mockPresentPaymentSheet).toHaveBeenCalled());
    expect(onError).not.toHaveBeenCalled();
    expect(onPaid).not.toHaveBeenCalled();
  });
});
