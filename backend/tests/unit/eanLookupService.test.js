import { describe, it, expect, vi } from "vitest";
import { EanLookupService } from "../../src/services/eanLookupService.js";

// Konwencja: AAA (Arrange-Act-Assert)
// Klient HTTP jest zastąpiony atrapą (vi.fn), więc testy nie łączą się z Open Food Facts.
function fakeFetchReturning(body, ok = true) {
  return vi.fn().mockResolvedValue({ ok, json: async () => body });
}

describe("EanLookupService", () => {
  it("UT-17: odrzuca kod EAN z literami bez wywołania API", async () => {
    // Arrange
    const fetchClient = vi.fn();
    const service = new EanLookupService(fetchClient);

    // Act
    const act = service.lookupByEan("12AB5678");

    // Assert
    await expect(act).rejects.toMatchObject({ statusCode: 400 });
    expect(fetchClient).not.toHaveBeenCalled();
  });

  it("UT-18: preferuje polską nazwę i mapuje kategorię na DAIRY", async () => {
    // Arrange
    const fetchClient = fakeFetchReturning({
      status: 1,
      product: {
        product_name: "Milk",
        product_name_pl: " Mleko 3,2% ",
        categories_tags: ["en:dairies", "en:milks"]
      }
    });
    const service = new EanLookupService(fetchClient);

    // Act
    const result = await service.lookupByEan(" 5900512300108 ");

    // Assert
    expect(result).toEqual({ ean: "5900512300108", name: "Mleko 3,2%", category: "DAIRY", unit: "szt." });
    expect(fetchClient).toHaveBeenCalledWith(
      "https://world.openfoodfacts.org/api/v2/product/5900512300108.json"
    );
  });

  it("UT-19: zwraca kategorię OTHER i nazwę domyślną, gdy brak danych", async () => {
    // Arrange
    const service = new EanLookupService(fakeFetchReturning({ status: 1, product: {} }));

    // Act
    const result = await service.lookupByEan("12345678");

    // Assert
    expect(result.category).toBe("OTHER");
    expect(result.name).toBe("Nieznany produkt");
  });

  it("UT-20: zwraca błąd 404, gdy Open Food Facts nie zna produktu", async () => {
    // Arrange
    const service = new EanLookupService(fakeFetchReturning({ status: 0 }));

    // Act
    const act = service.lookupByEan("12345678");

    // Assert
    await expect(act).rejects.toMatchObject({ statusCode: 404 });
  });
});
