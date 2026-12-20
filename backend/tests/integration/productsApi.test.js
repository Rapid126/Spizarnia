import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

// Konwencja: AAA (Arrange-Act-Assert)
// Testy integracyjne: prawdziwy stos Express (routing -> kontroler -> serwis -> repozytorium -> middleware błędów)
// wywoływany przez HTTP (supertest). Zastąpione są tylko zegar i klient HTTP do Open Food Facts.
describe("REST API /api/products", () => {
  const fixedNow = () => new Date(2026, 11, 17);
  let fetchClient;
  let app;

  const product = (overrides = {}) => ({
    name: "Mleko",
    category: "DAIRY",
    quantity: 3,
    unit: "l",
    expirationDate: "2026-12-30",
    ...overrides
  });

  beforeEach(() => {
    fetchClient = vi.fn();
    app = createApp({ getCurrentDate: fixedNow, fetchClient });
  });

  it("IT-01: GET /api/products zwraca pustą listę dla nowej spiżarni", async () => {
    // Arrange (pusta aplikacja z beforeEach)

    // Act
    const response = await request(app).get("/api/products");

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("IT-02: POST /api/products tworzy produkt i zwraca 201 z wyliczonym statusem", async () => {
    // Arrange
    const payload = product({ expirationDate: "2026-12-19" });

    // Act
    const response = await request(app).post("/api/products").send(payload);

    // Assert
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      id: 1,
      name: "Mleko",
      status: "EXPIRING_SOON",
      daysUntilExpiration: 2
    });
  });

  it("IT-03: POST /api/products z błędnymi danymi zwraca 400 i komunikat błędu", async () => {
    // Arrange
    const payload = product({ quantity: 0 });

    // Act
    const response = await request(app).post("/api/products").send(payload);

    // Assert
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Quantity must be an integer greater than or equal to 1" });
  });

  it("IT-04: utworzony produkt jest dostępny przez GET /api/products/:id", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product());

    // Act
    const response = await request(app).get(`/api/products/${created.body.id}`);

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toEqual(created.body);
  });

  it("IT-05: GET /api/products/:id dla nieistniejącego produktu zwraca 404", async () => {
    // Arrange
    const missingId = 123;

    // Act
    const response = await request(app).get(`/api/products/${missingId}`);

    // Assert
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Product with id 123 was not found");
  });

  it("IT-06: GET /api/products filtruje po kategorii i statusie przez query string", async () => {
    // Arrange
    await request(app).post("/api/products").send(product({ name: "Stary ser", expirationDate: "2026-12-01" }));
    await request(app).post("/api/products").send(product({ name: "Świeży ser", expirationDate: "2027-01-10" }));
    await request(app).post("/api/products").send(product({ name: "Sok", category: "BEVERAGES", expirationDate: "2026-12-01" }));

    // Act
    const response = await request(app).get("/api/products").query({ category: "DAIRY", status: "EXPIRED" });

    // Assert
    expect(response.status).toBe(200);
    expect(response.body.map((p) => p.name)).toEqual(["Stary ser"]);
  });

  it("IT-07: PUT /api/products/:id aktualizuje produkt i przelicza status", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product());

    // Act
    const response = await request(app)
      .put(`/api/products/${created.body.id}`)
      .send(product({ name: "Mleko owsiane", expirationDate: "2026-12-10" }));

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: created.body.id, name: "Mleko owsiane", status: "EXPIRED" });
  });

  it("IT-08: PATCH /api/products/:id/consume zmniejsza ilość (domyślnie o 1)", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product({ quantity: 3 }));

    // Act
    const response = await request(app).patch(`/api/products/${created.body.id}/consume`);

    // Assert
    expect(response.status).toBe(200);
    expect(response.body.quantity).toBe(2);
  });

  it("IT-09: zużycie ostatnich sztuk usuwa produkt z listy", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product({ quantity: 2 }));

    // Act
    const consumeResponse = await request(app)
      .patch(`/api/products/${created.body.id}/consume`)
      .query({ amount: 2 });
    const listResponse = await request(app).get("/api/products");

    // Assert
    expect(consumeResponse.body.quantity).toBe(0);
    expect(listResponse.body).toEqual([]);
  });

  it("IT-10: PATCH consume z ilością większą niż stan zwraca 400 i nie zmienia produktu", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product({ quantity: 1 }));

    // Act
    const response = await request(app)
      .patch(`/api/products/${created.body.id}/consume`)
      .query({ amount: 5 });
    const after = await request(app).get(`/api/products/${created.body.id}`);

    // Assert
    expect(response.status).toBe(400);
    expect(after.body.quantity).toBe(1);
  });

  it("IT-11: DELETE /api/products/:id usuwa produkt (204), a ponowne usunięcie daje 404", async () => {
    // Arrange
    const created = await request(app).post("/api/products").send(product());

    // Act
    const firstDelete = await request(app).delete(`/api/products/${created.body.id}`);
    const secondDelete = await request(app).delete(`/api/products/${created.body.id}`);

    // Assert
    expect(firstDelete.status).toBe(204);
    expect(secondDelete.status).toBe(404);
  });

  it("IT-12: GET /api/products/ean/:code zwraca dane produktu z Open Food Facts", async () => {
    // Arrange
    fetchClient.mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 1,
        product: { product_name: "Nutella", categories_tags: ["en:spreads", "en:sweet-spreads"] }
      })
    });

    // Act
    const response = await request(app).get("/api/products/ean/3017620422003");

    // Assert
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ean: "3017620422003", name: "Nutella", category: "SNACKS", unit: "szt." });
  });

  it("IT-13: GET /api/products/ean/:code zwraca 502, gdy zewnętrzne API nie odpowiada poprawnie", async () => {
    // Arrange
    fetchClient.mockResolvedValue({ ok: false, json: async () => ({}) });

    // Act
    const response = await request(app).get("/api/products/ean/3017620422003");

    // Assert
    expect(response.status).toBe(502);
    expect(response.body.error).toBe("Failed to fetch product data from Open Food Facts");
  });

  it("IT-14: GET /api/products/ean/:code z niepoprawnym kodem zwraca 400", async () => {
    // Arrange
    const invalidCode = "123";

    // Act
    const response = await request(app).get(`/api/products/ean/${invalidCode}`);

    // Assert
    expect(response.status).toBe(400);
    expect(fetchClient).not.toHaveBeenCalled();
  });
});
