import { describe, it, expect } from "vitest";
import {
  calculateDaysUntilExpiration,
  determineExpirationStatus,
  EXPIRATION_STATUS
} from "../../src/domain/expirationCalculator.js";

// Konwencja: AAA (Arrange-Act-Assert)
describe("expirationCalculator", () => {
  const today = new Date(2026, 11, 17); // 2026-12-17 (czas lokalny)

  it("UT-01: liczy dodatnią liczbę dni do upływu terminu", () => {
    // Arrange
    const expirationDate = "2026-12-27";

    // Act
    const days = calculateDaysUntilExpiration(expirationDate, today);

    // Assert
    expect(days).toBe(10);
  });

  it("UT-02: zwraca ujemną liczbę dni dla produktu po terminie", () => {
    // Arrange
    const expirationDate = "2026-12-15";

    // Act
    const days = calculateDaysUntilExpiration(expirationDate, today);

    // Assert
    expect(days).toBe(-2);
  });

  it("UT-03: poprawnie liczy dni przez przełom roku", () => {
    // Arrange
    const expirationDate = "2027-01-02";

    // Act
    const days = calculateDaysUntilExpiration(expirationDate, today);

    // Assert
    expect(days).toBe(16);
  });

  it("UT-04: zwraca EXPIRED, gdy termin minął wczoraj", () => {
    // Arrange
    const expirationDate = "2026-12-16";

    // Act
    const status = determineExpirationStatus(expirationDate, today);

    // Assert
    expect(status).toBe(EXPIRATION_STATUS.EXPIRED);
  });

  it.each([
    ["2026-12-17", 0],
    ["2026-12-20", 3]
  ])("UT-05: zwraca EXPIRING_SOON na granicach przedziału 0–3 dni (%s, %i dni)", (expirationDate) => {
    // Arrange (dane z tabeli parametrów)

    // Act
    const status = determineExpirationStatus(expirationDate, today);

    // Assert
    expect(status).toBe(EXPIRATION_STATUS.EXPIRING_SOON);
  });

  it("UT-06: zwraca FRESH, gdy do terminu zostały 4 dni (pierwszy dzień poza progiem)", () => {
    // Arrange
    const expirationDate = "2026-12-21";

    // Act
    const status = determineExpirationStatus(expirationDate, today);

    // Assert
    expect(status).toBe(EXPIRATION_STATUS.FRESH);
  });
});
