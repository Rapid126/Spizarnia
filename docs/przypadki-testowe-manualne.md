# Przypadki testowe dla testera manualnego (TestCase)

**Aplikacja:** Domowa Spiżarnia (pantry-manager)
**Środowisko:** backend `npm start` (port 3001), frontend `npm run dev` (Vite), przeglądarka Chrome/Firefox.
**Konwencja:** każdy przypadek ma tabelę z wierszami: ID, Tytuł, Priorytet, Warunki początkowe, Kroki testowe, Oczekiwany rezultat.

**Warunek wstępny wspólny dla wszystkich TC:** backend i frontend są uruchomione, a aplikacja jest otwarta w przeglądarce. Dane są przechowywane w pamięci, więc restart backendu czyści spiżarnię.

Statusy w tabeli: **Świeży** (> 3 dni do terminu), **Kończy się termin** (0–3 dni), **Przeterminowany** (termin minął).
„D” oznacza dzisiejszą datę w dniu wykonywania testu.

---

## TC001: Dodanie nowego produktu z poprawnymi danymi

| **ID** | TC001 |
|---|---|
| **Tytuł** | Dodanie nowego produktu z poprawnymi danymi |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Lista produktów jest pusta. |
| **Kroki testowe** | 1. W formularzu „Dodaj nowy produkt” wpisz nazwę `Mleko`.<br>2. Wybierz kategorię `🥛 Nabiał`.<br>3. Ustaw ilość `2`, jednostkę `l`.<br>4. Ustaw datę ważności D + 10 dni.<br>5. Kliknij **+ Dodaj**. |
| **Oczekiwany rezultat** | Produkt `Mleko` pojawia się w tabeli z ilością `2 l`, kategorią „🥛 Nabiał”, statusem **Świeży** i podpowiedzią „za 10 dni”. Karta „Wszystkie produkty” pokazuje 1, karta „Świeże” pokazuje 1. Formularz zostaje wyczyszczony. |

## TC002: Status „Kończy się termin” dla produktu z terminem dzisiaj

| **ID** | TC002 |
|---|---|
| **Tytuł** | Status „Kończy się termin” dla produktu z terminem dzisiaj |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Aplikacja jest otwarta. |
| **Kroki testowe** | 1. Dodaj produkt `Jogurt` (Nabiał, 1 szt.) z datą ważności równą D. |
| **Oczekiwany rezultat** | Wiersz ma status **Kończy się termin**, a pod datą widnieje „upływa dzisiaj”. Licznik „Kończy się termin” zwiększa się o 1. |

## TC003: Status „Przeterminowany” dla produktu po terminie

| **ID** | TC003 |
|---|---|
| **Tytuł** | Status „Przeterminowany” dla produktu po terminie |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Aplikacja jest otwarta. |
| **Kroki testowe** | 1. Dodaj produkt `Szynka` (Mięso, 1 szt.) z datą ważności D − 2 dni. |
| **Oczekiwany rezultat** | Wiersz ma status **Przeterminowany** i podpowiedź „2 dni po terminie”. Licznik „Przeterminowane” zwiększa się o 1. |

## TC004: Granica progu: 3 dni i 4 dni do terminu

| **ID** | TC004 |
|---|---|
| **Tytuł** | Granica progu: 3 dni i 4 dni do terminu |
| **Priorytet** | Średni |
| **Warunki początkowe** | Aplikacja jest otwarta. |
| **Kroki testowe** | 1. Dodaj produkt `Ser A` z datą D + 3.<br>2. Dodaj produkt `Ser B` z datą D + 4. |
| **Oczekiwany rezultat** | `Ser A` ma status **Kończy się termin** („za 3 dni”), a `Ser B` ma status **Świeży** („za 4 dni”). |

## TC005: Walidacja: brak wymaganych pól

| **ID** | TC005 |
|---|---|
| **Tytuł** | Walidacja: brak wymaganych pól |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Formularz dodawania jest pusty. |
| **Kroki testowe** | 1. Zostaw puste pole nazwy i datę ważności.<br>2. Kliknij **+ Dodaj**. |
| **Oczekiwany rezultat** | Przeglądarka blokuje wysłanie formularza i podświetla pierwsze puste wymagane pole. Do tabeli nie zostaje dodany żaden produkt. |

## TC006: Walidacja: nazwa złożona z samych spacji

| **ID** | TC006 |
|---|---|
| **Tytuł** | Walidacja: nazwa złożona z samych spacji |
| **Priorytet** | Średni |
| **Warunki początkowe** | Formularz dodawania jest pusty. |
| **Kroki testowe** | 1. Wpisz w nazwie trzy spacje.<br>2. Uzupełnij pozostałe pola poprawnie.<br>3. Kliknij **+ Dodaj**. |
| **Oczekiwany rezultat** | Pod formularzem pojawia się komunikat błędu `Product name is required`. Produkt nie zostaje dodany. |

## TC007: Pobranie danych produktu po kodzie EAN

| **ID** | TC007 |
|---|---|
| **Tytuł** | Pobranie danych produktu po kodzie EAN |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Komputer ma dostęp do Internetu (Open Food Facts). |
| **Kroki testowe** | 1. W polu EAN wpisz `3017620422003`.<br>2. Kliknij **🔍 Pobierz dane z EAN**. |
| **Oczekiwany rezultat** | W trakcie zapytania przycisk pokazuje „Szukam...” i jest nieaktywny. Następnie pole nazwy zostaje wypełnione nazwą produktu (np. „Nutella”), a kategoria ustawia się na `🍪 Przekąski`. Produkt nie zostaje jeszcze dodany do listy. |

## TC008: Niepoprawny kod EAN

| **ID** | TC008 |
|---|---|
| **Tytuł** | Niepoprawny kod EAN |
| **Priorytet** | Średni |
| **Warunki początkowe** | Formularz dodawania jest pusty. |
| **Kroki testowe** | 1. W polu EAN wpisz `12AB`.<br>2. Kliknij **🔍 Pobierz dane z EAN**. |
| **Oczekiwany rezultat** | Pojawia się komunikat `EAN code must contain between 8 and 14 digits`. Pola formularza pozostają bez zmian. |

## TC009: Zużycie jednej sztuki produktu (-1)

| **ID** | TC009 |
|---|---|
| **Tytuł** | Zużycie jednej sztuki produktu (-1) |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Na liście jest produkt `Mleko` z ilością `3 l`. |
| **Kroki testowe** | 1. Kliknij przycisk **-1** w wierszu `Mleko`. |
| **Oczekiwany rezultat** | Ilość zmienia się na `2 l`. Pozostałe dane produktu są bez zmian. |

## TC010: Zużycie ostatniej sztuki usuwa produkt

| **ID** | TC010 |
|---|---|
| **Tytuł** | Zużycie ostatniej sztuki usuwa produkt |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Na liście jest produkt `Jajka` z ilością `1 szt.` i jest to jedyny produkt. |
| **Kroki testowe** | 1. Kliknij przycisk **-1** w wierszu `Jajka`. |
| **Oczekiwany rezultat** | Produkt znika z tabeli, pojawia się komunikat „Brak produktów spełniających kryteria”, a karta „Wszystkie produkty” pokazuje 0. |

## TC011: Edycja istniejącego produktu

| **ID** | TC011 |
|---|---|
| **Tytuł** | Edycja istniejącego produktu |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Na liście jest produkt `Masło` (Nabiał, 1 szt., data D + 10). |
| **Kroki testowe** | 1. Kliknij **Edytuj** w wierszu `Masło`.<br>2. Sprawdź, że nagłówek formularza brzmi „Edytuj produkt: Masło”, a pole EAN jest ukryte.<br>3. Zmień ilość na `4` i datę na D + 1.<br>4. Kliknij **Zapisz zmiany**. |
| **Oczekiwany rezultat** | Wiersz `Masło` pokazuje `4 szt.` i status **Kończy się termin**. Formularz wraca do trybu „Dodaj nowy produkt”. |

## TC012: Anulowanie edycji

| **ID** | TC012 |
|---|---|
| **Tytuł** | Anulowanie edycji |
| **Priorytet** | Niski |
| **Warunki początkowe** | Na liście jest produkt `Masło`. |
| **Kroki testowe** | 1. Kliknij **Edytuj** w wierszu `Masło`.<br>2. Zmień nazwę na `Margaryna`.<br>3. Kliknij **Anuluj edycję**. |
| **Oczekiwany rezultat** | Formularz wraca do trybu dodawania z pustymi polami. W tabeli produkt nadal nazywa się `Masło`. |

## TC013: Usunięcie produktu

| **ID** | TC013 |
|---|---|
| **Tytuł** | Usunięcie produktu |
| **Priorytet** | Wysoki |
| **Warunki początkowe** | Na liście są produkty `Chleb` i `Sok`. |
| **Kroki testowe** | 1. Kliknij **Usuń** w wierszu `Chleb`. |
| **Oczekiwany rezultat** | `Chleb` znika z tabeli, `Sok` pozostaje. Licznik „Wszystkie produkty” zmniejsza się o 1. Po odświeżeniu strony (F5) `Chleb` nadal nie występuje. |

## TC014: Wyszukiwanie po nazwie (bez rozróżniania wielkości liter)

| **ID** | TC014 |
|---|---|
| **Tytuł** | Wyszukiwanie po nazwie (bez rozróżniania wielkości liter) |
| **Priorytet** | Średni |
| **Warunki początkowe** | Na liście są produkty `Mleko`, `Mleko owsiane` i `Chleb`. |
| **Kroki testowe** | 1. W polu „Szukaj po nazwie...” wpisz `MLEKO`. |
| **Oczekiwany rezultat** | W tabeli widoczne są tylko `Mleko` i `Mleko owsiane`. Po wyczyszczeniu pola wyszukiwania ponownie widać wszystkie 3 produkty. |

## TC015: Filtrowanie po kategorii i statusie

| **ID** | TC015 |
|---|---|
| **Tytuł** | Filtrowanie po kategorii i statusie |
| **Priorytet** | Średni |
| **Warunki początkowe** | Na liście są: `Ser` (Nabiał, przeterminowany), `Kefir` (Nabiał, świeży), `Sok` (Napoje, przeterminowany). |
| **Kroki testowe** | 1. Wybierz kategorię „Nabiał”.<br>2. Wybierz status „Przeterminowane”. |
| **Oczekiwany rezultat** | Tabela pokazuje tylko `Ser`. Po ustawieniu obu filtrów na „Wszystkie…” widoczne są wszystkie 3 produkty. |

## TC016: Sortowanie listy po dacie ważności

| **ID** | TC016 |
|---|---|
| **Tytuł** | Sortowanie listy po dacie ważności |
| **Priorytet** | Niski |
| **Warunki początkowe** | Dodano kolejno produkty z datami D + 20, D − 1 i D + 2. |
| **Kroki testowe** | 1. Spójrz na kolejność wierszy w tabeli. |
| **Oczekiwany rezultat** | Produkty są posortowane rosnąco po dacie ważności: najpierw D − 1, potem D + 2, na końcu D + 20. |
