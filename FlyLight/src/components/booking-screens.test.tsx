import { render } from "@testing-library/react-native";
import { describe, expect, it, jest } from "@jest/globals";
import {
  AirportArrivalScreen,
  AirportDepartureScreen,
} from "./booking-screens";

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

describe("airport selection screens", () => {
  it("shows departure search and recent airports", async () => {
    const { getByPlaceholderText, getByText } = await render(
      <AirportDepartureScreen />,
    );

    expect(
      getByPlaceholderText("Rechercher une ville, un code icao..."),
    ).toBeTruthy();
    expect(getByText("John F Kennedy International Airport")).toBeTruthy();
    expect(getByText("Aéroport de Paris-Charles de Gaulle")).toBeTruthy();
  });

  it("shows the arrival search field", async () => {
    const { getByPlaceholderText } = await render(<AirportArrivalScreen />);

    expect(
      getByPlaceholderText("Search Arrival Airport/City"),
    ).toBeTruthy();
  });
});
