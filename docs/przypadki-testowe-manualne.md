# Przypadki testowe dla testera manualnego (TestCase)

**Aplikacja:** Domowa Spiżarnia (pantry-manager)
**Środowisko:** backend `npm start` (port 3001), frontend `npm run dev` (Vite), przeglądarka Chrome/Firefox.
**Konwencja:** każdy przypadek opisany w formacie **Given-When-Then** (Warunki wstępne → Kroki → Oczekiwany rezultat).

**Warunek wstępny wspólny dla wszystkich TC:** backend i frontend są uruchomione, a aplikacja jest otwarta w przeglądarce. Dane są przechowywane w pamięci, więc restart backendu czyści spiżarnię.

Statusy w tabeli: **Świeży** (> 3 dni do terminu), **Kończy się termin** (0–3 dni), **Przeterminowany** (termin minął).
„D” oznacza dzisiejszą datę w dniu wykonywania testu.

---

## TC-01: Dodanie nowego produktu z poprawnymi danymi

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Lista produktów jest pusta. |
| When | 1. W formularzu „Dodaj nowy produkt” wpisz nazwę `Mleko`. 2. Wybierz kategorię `🥛 Nabiał`. 3. Ustaw ilość `2`, jednostkę `l`. 4. Ustaw datę ważności D + 10 dni. 5. Kliknij **+ Dodaj**. |
| Then | Produkt `Mleko` pojawia się w tabeli z ilością `2 l`, kategorią „🥛 Nabiał”, statusem **Świeży** i podpowiedzią „za 10 dni”. Karta „Wszystkie produkty” pokazuje 1, karta „Świeże” pokazuje 1. Formularz zostaje wyczyszczony. |

## TC-02: Status „Kończy się termin” dla produktu z terminem dzisiaj

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Aplikacja jest otwarta. |
| When | Dodaj produkt `Jogurt` (Nabiał, 1 szt.) z datą ważności równą D. |
| Then | Wiersz ma status **Kończy się termin**, a pod datą widnieje „upływa dzisiaj”. Licznik „Kończy się termin” zwiększa się o 1. |

## TC-03: Status „Przeterminowany” dla produktu po terminie

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Aplikacja jest otwarta. |
| When | Dodaj produkt `Szynka` (Mięso, 1 szt.) z datą ważności D − 2 dni. |
| Then | Wiersz ma status **Przeterminowany** i podpowiedź „2 dni po terminie”. Licznik „Przeterminowane” zwiększa się o 1. |

## TC-04: Granica progu: 3 dni i 4 dni do terminu

| Pole | Wartość |
|---|---|
| Priorytet | Średni |
| Given | Aplikacja jest otwarta. |
| When | 1. Dodaj produkt `Ser A` z datą D + 3. 2. Dodaj produkt `Ser B` z datą D + 4. |
| Then | `Ser A` ma status **Kończy się termin** („za 3 dni”), a `Ser B` ma status **Świeży** („za 4 dni”). |

## TC-05: Walidacja: brak wymaganych pól

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Formularz dodawania jest pusty. |
| When | 1. Zostaw puste pole nazwy i datę ważności. 2. Kliknij **+ Dodaj**. |
| Then | Przeglądarka blokuje wysłanie formularza i podświetla pierwsze puste wymagane pole. Do tabeli nie zostaje dodany żaden produkt. |

## TC-06: Walidacja: nazwa złożona z samych spacji

| Pole | Wartość |
|---|---|
| Priorytet | Średni |
| Given | Formularz dodawania jest pusty. |
| When | 1. Wpisz w nazwie trzy spacje. 2. Uzupełnij pozostałe pola poprawnie. 3. Kliknij **+ Dodaj**. |
| Then | Pod formularzem pojawia się komunikat błędu `Product name is required`. Produkt nie zostaje dodany. |

## TC-07: Pobranie danych produktu po kodzie EAN

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Komputer ma dostęp do Internetu (Open Food Facts). |
| When | 1. W polu EAN wpisz `3017620422003`. 2. Kliknij **🔍 Pobierz dane z EAN**. |
| Then | W trakcie zapytania przycisk pokazuje „Szukam...” i jest nieaktywny. Następnie pole nazwy zostaje wypełnione nazwą produktu (np. „Nutella”), a kategoria ustawia się na `🍪 Przekąski`. Produkt nie zostaje jeszcze dodany do listy. |

## TC-08: Niepoprawny kod EAN

| Pole | Wartość |
|---|---|
| Priorytet | Średni |
| Given | Formularz dodawania jest pusty. |
| When | 1. W polu EAN wpisz `12AB`. 2. Kliknij **🔍 Pobierz dane z EAN**. |
| Then | Pojawia się komunikat `EAN code must contain between 8 and 14 digits`. Pola formularza pozostają bez zmian. |

## TC-09: Zużycie jednej sztuki produktu (-1)

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Na liście jest produkt `Mleko` z ilością `3 l`. |
| When | Kliknij przycisk **-1** w wierszu `Mleko`. |
| Then | Ilość zmienia się na `2 l`. Pozostałe dane produktu są bez zmian. |

## TC-10: Zużycie ostatniej sztuki usuwa produkt

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Na liście jest produkt `Jajka` z ilością `1 szt.` i jest to jedyny produkt. |
| When | Kliknij przycisk **-1** w wierszu `Jajka`. |
| Then | Produkt znika z tabeli, pojawia się komunikat „Brak produktów spełniających kryteria”, a karta „Wszystkie produkty” pokazuje 0. |

## TC-11: Edycja istniejącego produktu

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Na liście jest produkt `Masło` (Nabiał, 1 szt., data D + 10). |
| When | 1. Kliknij **Edytuj** w wierszu `Masło`. 2. Sprawdź, że nagłówek formularza brzmi „Edytuj produkt: Masło”, a pole EAN jest ukryte. 3. Zmień ilość na `4` i datę na D + 1. 4. Kliknij **Zapisz zmiany**. |
| Then | Wiersz `Masło` pokazuje `4 szt.` i status **Kończy się termin**. Formularz wraca do trybu „Dodaj nowy produkt”. |

## TC-12: Anulowanie edycji

| Pole | Wartość |
|---|---|
| Priorytet | Niski |
| Given | Na liście jest produkt `Masło`. |
| When | 1. Kliknij **Edytuj** w wierszu `Masło`. 2. Zmień nazwę na `Margaryna`. 3. Kliknij **Anuluj edycję**. |
| Then | Formularz wraca do trybu dodawania z pustymi polami. W tabeli produkt nadal nazywa się `Masło`. |

## TC-13: Usunięcie produktu

| Pole | Wartość |
|---|---|
| Priorytet | Wysoki |
| Given | Na liście są produkty `Chleb` i `Sok`. |
| When | Kliknij **Usuń** w wierszu `Chleb`. |
| Then | `Chleb` znika z tabeli, `Sok` pozostaje. Licznik „Wszystkie produkty” zmniejsza się o 1. Po odświeżeniu strony (F5) `Chleb` nadal nie występuje. |

## TC-14: Wyszukiwanie po nazwie (bez rozróżniania wielkości liter)

| Pole | Wartość |
|---|---|
| Priorytet | Średni |
| Given | Na liście są produkty `Mleko`, `Mleko owsiane` i `Chleb`. |
| When | W polu „Szukaj po nazwie...” wpisz `MLEKO`. |
| Then | W tabeli widoczne są tylko `Mleko` i `Mleko owsiane`. Po wyczyszczeniu pola wyszukiwania ponownie widać wszystkie 3 produkty. |

## TC-15: Filtrowanie po kategorii i statusie

| Pole | Wartość |
|---|---|
| Priorytet | Średni |
| Given | Na liście są: `Ser` (Nabiał, przeterminowany), `Kefir` (Nabiał, świeży), `Sok` (Napoje, przeterminowany). |
| When | 1. Wybierz kategorię „Nabiał”. 2. Wybierz status „Przeterminowane”. |
| Then | Tabela pokazuje tylko `Ser`. Po ustawieniu obu filtrów na „Wszystkie…” widoczne są wszystkie 3 produkty. |

## TC-16: Sortowanie listy po dacie ważności

| Pole | Wartość |
|---|---|
| Priorytet | Niski |
| Given | Dodano kolejno produkty z datami D + 20, D − 1 i D + 2. |
| When | Spójrz na kolejność wierszy w tabeli. |
| Then | Produkty są posortowane rosnąco po dacie ważności: najpierw D − 1, potem D + 2, na końcu D + 20. |


