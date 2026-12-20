import { describe, it, expect, beforeEach } from "vitest";
import { ProductService, AppError } from "../../src/services/productService.js";
import { ProductRepository } from "../../src/repositories/productRepository.js";

// Konwencja: AAA (Arrange-Act-Assert)
// Repozytorium działa w pamięci, a data "dzisiaj" jest wstrzykiwana, więc testy są deterministyczne.
describe("ProductService", () => {
  const fixedNow = () => new Date(2026, 11, 17);
  let repository;
  let service;

  const validPayload = (overrides = {}) => ({
    name: "Mleko",
    category: "DAIRY",
    quantity: 2,
    unit: "l",
    expirationDate: "2026-12-30",
    ...overrides
  });

  beforeEach(() => {
    repository = new ProductRepository();
    service = new ProductService(repository, fixedNow);
  });

  it("UT-07: addProduct przycina białe znaki w nazwie i jednostce oraz dodaje status", () => {
    // Arrange
    const payload = validPayload({ name: "  Jogurt  ", unit: " szt. " });

    // Act
    const created = service.addProduct(payload);

    // Assert
    expect(created).toMatchObject({
      id: 1,
      name: "Jogurt",
      unit: "szt.",
      status: "FRESH",
      daysUntilExpiration: 13
    });
  });

  it("UT-08: addProduct odrzuca pustą nazwę błędem 400", () => {
    // Arrange
    const payload = validPayload({ name: "   " });

    // Act
    const act = () => service.addProduct(payload);

    // Assert
    expect(act).toThrow(AppError);
    expect(act).toThrow("Product name is required");
  });

  it("UT-09: addProduct odrzuca nieznaną kategorię", () => {
    // Arrange
    const payload = validPayload({ category: "TOYS" });

    // Act & Assert
    expect(() => service.addProduct(payload)).toThrow("Valid product category is required");
  });

  it.each([0, -1, 1.5, "3"])("UT-10: addProduct odrzuca niepoprawną ilość (%s)", (quantity) => {
    // Arrange
    const payload = validPayload({ quantity });

    // Act
    let error;
    try {
      service.addProduct(payload);
    } catch (e) {
      error = e;
    }

    // Assert
    expect(error).toBeInstanceOf(AppError);
    expect(error.statusCode).toBe(400);
  });

  it("UT-11: addProduct odrzuca datę w formacie innym niż YYYY-MM-DD", () => {
    // Arrange
    const payload = validPayload({ expirationDate: "30.12.2026" });

    // Act & Assert
    expect(() => service.addProduct(payload)).toThrow("Expiration date must be in YYYY-MM-DD format");
  });

  it("UT-12: consumeProduct zmniejsza ilość o podaną wartość", () => {
    // Arrange
    const { id } = service.addProduct(validPayload({ quantity: 5 }));

    // Act
    const result = service.consumeProduct(id, 2);

    // Assert
    expect(result.quantity).toBe(3);
    expect(repository.findById(id).quantity).toBe(3);
  });

  it("UT-13: consumeProduct usuwa produkt po zużyciu ostatniej sztuki", () => {
    // Arrange
    const { id } = service.addProduct(validPayload({ quantity: 1 }));

    // Act
    const result = service.consumeProduct(id, 1);

    // Assert
    expect(result.quantity).toBe(0);
    expect(repository.findById(id)).toBeNull();
  });

  it("UT-14: consumeProduct nie pozwala zużyć więcej niż jest dostępne", () => {
    // Arrange
    const { id } = service.addProduct(validPayload({ quantity: 2 }));

    // Act & Assert
    expect(() => service.consumeProduct(id, 3)).toThrow("Cannot consume more than available quantity");
    expect(repository.findById(id).quantity).toBe(2);
  });

  it("UT-15: getAllProducts filtruje po kategorii i statusie oraz sortuje rosnąco po dacie", () => {
    // Arrange
    service.addProduct(validPayload({ name: "Ser", expirationDate: "2026-12-29" }));
    service.addProduct(validPayload({ name: "Kefir", expirationDate: "2026-12-18" }));
    service.addProduct(validPayload({ name: "Masło", expirationDate: "2026-12-25" }));
    service.addProduct(validPayload({ name: "Chleb", category: "GRAINS", expirationDate: "2026-12-26" }));

    // Act
    const dairyFresh = service.getAllProducts({ category: "DAIRY", status: "FRESH" });

    // Assert
    expect(dairyFresh.map((p) => p.name)).toEqual(["Masło", "Ser"]);
  });

  it("UT-16: getProductById rzuca błąd 404 dla nieistniejącego produktu", () => {
    // Arrange
    const missingId = 999;

    // Act
    let error;
    try {
      service.getProductById(missingId);
    } catch (e) {
      error = e;
    }

    // Assert
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("Product with id 999 was not found");
  });
});
