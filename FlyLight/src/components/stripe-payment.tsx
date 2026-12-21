import type { PaymentIntent } from "@/services/api/types";

export interface StripePaymentProps {
  onCreateIntent: () => Promise<PaymentIntent>;
  onPaid: () => Promise<void>;
  onError: (message: string) => void;
}

export default function StripePayment(_props: StripePaymentProps) {
  return null;
}
