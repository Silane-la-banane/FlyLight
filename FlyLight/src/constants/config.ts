export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "https://api.flylights.space";

export const STRIPE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ??
  "pk_test_51UjQfZKOR3BetSs03duGEO9Sut3seSLrGxSJAJvPefBDjGhBLr4XsLUKFY6unJjq8NH82VzFOImqMyF1OEIIPneu00EMlvuiQT";
