import { describe, it, expect } from "vitest";
import { ProductRepository } from "../../src/repositories/productRepository.js";

// Konwencja: AAA (Arrange-Act-Assert)
describe("ProductRepository", () => {
  it("UT-21: nadaje kolejne identyfikatory i resetuje je po clear()", () => {
    // Arrange
    const repository = new ProductRepository();
    repository.create({ name: "A" });
    repository.create({ name: "B" });

    // Act
    repository.clear();
    const afterClear = repository.create({ name: "C" });

    // Assert
    expect(afterClear.id).toBe(1);
    expect(repository.findAll()).toHaveLength(1);
  });

  it("UT-22: update i delete zwracają null/false dla nieistniejącego id", () => {
    // Arrange
    const repository = new ProductRepository();

    // Act
    const updated = repository.update(42, { name: "X" });
    const deleted = repository.delete(42);

    // Assert
    expect(updated).toBeNull();
    expect(deleted).toBe(false);
  });
});
