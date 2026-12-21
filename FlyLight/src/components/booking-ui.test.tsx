import type { ReactNode } from "react";
import { render } from "@testing-library/react-native";
import { describe, expect, it, jest } from "@jest/globals";
import { BottomTabs, Field, Header } from "./booking-ui";

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: ReactNode }) => children,
}));

describe("shared booking controls accessibility", () => {
  it("uses the field label as the input's accessible name", async () => {
    const { getByLabelText } = await render(
      <Field label="Adresse e-mail" value="" onChangeText={() => {}} />,
    );

    expect(getByLabelText("Adresse e-mail")).toBeTruthy();
  });

  it("allows a field to override its visible label for accessibility", async () => {
    const { getByLabelText } = await render(
      <Field
        label="E-MAIL"
        accessibilityLabel="Adresse e-mail"
        value=""
        onChangeText={() => {}}
      />,
    );

    expect(getByLabelText("Adresse e-mail")).toBeTruthy();
  });

  it("labels the back control and exposes the selected navigation tab", async () => {
    const { getByRole } = await render(
      <>
        <Header title="Vol" backHref="/" />
        <BottomTabs active="trips" />
      </>,
    );

    expect(getByRole("button", { name: "Retour" })).toBeTruthy();
    expect(getByRole("tab", { name: "Tickets" }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(getByRole("tab", { name: "Réserver" }).props.accessibilityState).toEqual({
      selected: false,
    });
  });
});
