import type { ReactNode } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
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
  beforeEach(() => {
    mockRegisterClient.mockClear();
  });

  it("rejects missing required fields without calling the registration API", async () => {
    const { getByText } = await render(<RegisterScreen />);

    await fireEvent.press(getByText("Créer mon compte"));

    expect(
      getByText("Le nom et l’adresse e-mail sont obligatoires."),
    ).toBeTruthy();
    expect(mockRegisterClient).not.toHaveBeenCalled();
  });

  it("rejects a password shorter than eight characters", async () => {
    const { getByLabelText, getByText } = await render(<RegisterScreen />);
    await fireEvent.changeText(getByLabelText("NOM"), "Voyageur");
    await fireEvent.changeText(
      getByLabelText("ADRESSE E-MAIL"),
      "voyageur@example.fr",
    );
    await fireEvent.changeText(getByLabelText("MOT DE PASSE"), "short");

    await fireEvent.press(getByText("Créer mon compte"));

    expect(
      getByText("Le mot de passe doit contenir entre 8 et 200 caractères."),
    ).toBeTruthy();
    expect(mockRegisterClient).not.toHaveBeenCalled();
  });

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
