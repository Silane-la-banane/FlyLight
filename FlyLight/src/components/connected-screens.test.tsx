import type { ReactNode } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { router } from "expo-router";
import { AirportDepartureScreen, HomeScreen } from "./connected-screens";

const mockSearchAirports = jest.fn<(query: string) => Promise<void>>();
const mockUpdateCriteria = jest.fn();
const mockUseBooking = jest.fn();
const mockSearchParams: { returnTo?: string } = { returnTo: undefined };

jest.mock("@/context/booking-context", () => ({
  useBooking: () => mockUseBooking(),
}));

jest.mock("@/components/stripe-payment", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => mockSearchParams,
}));

describe("HomeScreen flight search", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date("2026-12-01T12:00:00.000Z") });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("edits flight criteria from home and opens results", async () => {
    mockUseBooking.mockReturnValue({
      user: {
        nom: "Voyageur",
        prenom: null,
      },
      criteria: {
        depart: {
          iata: "LYS",
          nom: "Lyon-Saint Exupéry",
          ville: "Lyon",
        },
        arrivee: {
          iata: "CDG",
          nom: "Paris-Charles de Gaulle",
          ville: "Paris",
        },
        date: "2026-12-15",
        classe: "economique",
        voyageurs: 1,
      },
      updateCriteria: mockUpdateCriteria,
      paymentConfirmation: null,
      paymentError: null,
    });

    const { getByRole, getByText } = await render(<HomeScreen />);
    await fireEvent.press(
      getByRole("button", { name: "Modifier l’aéroport de départ" }),
    );
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/airport-departure",
      params: { returnTo: "home" },
    });

    await fireEvent.press(
      getByRole("button", { name: "Modifier l’aéroport d’arrivée" }),
    );
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/airport-arrival",
      params: { returnTo: "home" },
    });

    await fireEvent.press(
      getByRole("button", { name: "Modifier la date de départ" }),
    );
    await fireEvent.press(
      getByRole("button", { name: "20 décembre 2026" }),
    );
    expect(mockUpdateCriteria).toHaveBeenCalledWith({ date: "2026-12-20" });

    expect(getByText("Voir les résultats")).toBeTruthy();

    await fireEvent.press(getByRole("button", { name: "affaires" }));
    expect(mockUpdateCriteria).toHaveBeenCalledWith({ classe: "affaires" });

    await fireEvent.press(getByText("Voir les résultats"));
    expect(router.push).toHaveBeenCalledWith("/loading");
  });

  it("returns to home after selecting an airport from its dedicated page", async () => {
    mockSearchParams.returnTo = "home";
    mockSearchAirports.mockResolvedValue();
    mockUseBooking.mockReturnValue({
      criteria: {
        depart: null,
        arrivee: null,
      },
      updateCriteria: mockUpdateCriteria,
      airports: [
        {
          iata: "NCE",
          nom: "Aéroport de Nice",
          ville: "Nice",
          pays: "France",
        },
      ],
      searchAirports: mockSearchAirports,
    });

    const { getByPlaceholderText, getByText } = await render(
      <AirportDepartureScreen />,
    );
    await fireEvent.changeText(getByPlaceholderText("Ville, nom ou code IATA"), "Nice");
    await waitFor(() => {
      expect(mockSearchAirports).toHaveBeenCalledWith("Nice");
    });
    await fireEvent.press(getByText("Aéroport de Nice"));

    expect(mockUpdateCriteria).toHaveBeenCalledWith({
      depart: {
        iata: "NCE",
        nom: "Aéroport de Nice",
        ville: "Nice",
        pays: "France",
      },
    });
    expect(router.replace).toHaveBeenCalledWith("/");
  });
});
