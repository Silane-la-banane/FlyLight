import type { ReactNode } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { describe, expect, it, jest } from "@jest/globals";
import { RegisterScreen } from "./auth-screens";

const mockRegisterClient = jest.fn();

jest.mock("@/context/booking-context", () => ({
  useBooking: () => ({ registerClient: mockRegisterClient }),
}));

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  router: { replace: jest.fn() },
}));

describe("RegisterScreen", () => {
  it("lets a user choose a past birth date from the calendar", async () => {
    const { getByRole, getByText } = await render(<RegisterScreen />);
    await fireEvent.press(
      getByRole("button", { name: "Sélectionner la date de naissance" }),
    );
    await fireEvent.press(
      await waitFor(() => getByRole("button", { name: "Choisir l’année" })),
    );

    const now = new Date();
    const birthYear = now.getFullYear() - 18;
    await fireEvent.press(await waitFor(() => getByText(String(birthYear))));

    const monthName = new Date(
      Date.UTC(birthYear, now.getMonth(), 15),
    ).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" });
    await fireEvent.press(
      await waitFor(() =>
        getByRole("button", {
          name: `12 ${monthName} ${birthYear}`,
        }),
      ),
    );

    const selectedDate = new Date(
      birthYear,
      now.getMonth(),
      12,
    ).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    expect(await waitFor(() => getByText(selectedDate))).toBeTruthy();
  });
});
