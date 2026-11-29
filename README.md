# Studia / dane — wersja na GitHub Pages

Aplikacja działa całkowicie w przeglądarce. Nie potrzebuje EXE, Node.js na serwerze, proxy ani płatnego hostingu. Połączenie z internetem jest wymagane do pobierania raportów bezpośrednio z RAD-on.

## Publikacja bez instalowania narzędzi

1. Rozpakuj paczkę ZIP.
2. Utwórz repozytorium GitHub (najprościej publiczne).
3. Wgraj zawartość paczki do głównego katalogu repozytorium. Folder **docs** musi znajdować się bezpośrednio w katalogu głównym, a nie w dodatkowym folderze.
4. Otwórz **Settings → Pages → Build and deployment**.
5. Wybierz **Deploy from a branch**, gałąź **main**, katalog **/docs** i **Save**.
6. Poczekaj na zakończenie publikacji. GitHub pokaże adres strony.

Gotowy katalog docs zawiera wszystkie pliki strony. Ścieżki są względne, więc aplikacja działa również pod adresem użytkownik.github.io/nazwa-repozytorium/.
Nie otwieraj index.html dwuklikiem z dysku — użyj GitHub Pages albo lokalnego serwera HTTP.

## Obsługa

- Zakładka 1: wybierz maksymalnie 150 grup kierunków i zakres lat. Podczas pobierania pozostajesz na tej zakładce, widzisz status i licznik postępu. Po zakończeniu kliknij **Przejdź do tabeli danych**. Przerwane zestawienie może zawierać tylko część grup.
- Zakładka 2: lata są kolumnami, a wskaźniki osobnymi wierszami dla kierunku, uczelni, profilu, płci, formy i poziomu. Nagłówki umożliwiają filtrowanie i sortowanie. CSV zachowuje taki sam układ.
- Zakładka 3: panel ustawień jest szerszy i nie ma własnego paska przewijania. Na mniejszych ekranach przechodzi nad wykres. Cała strona może wymagać przewinięcia.
- Kopiowanie PNG z przezroczystością działa przez schowek przeglądarki. Dostępny jest również eksport PNG/SVG. Nie przeprowadzono końcowego testu PowerPointa.
- Odświeżenie karty usuwa zestawienie z pamięci; wcześniej pobierz CSV.

## Dane

Katalog kierunków jest dołączoną migawką z 28.11.2026. Raporty pobierane są na żądanie bezpośrednio z https://radon.nauka.gov.pl. Zgoda CORS dla obcych domen została sprawdzona 28.11.2026; przyszła zmiana polityki RAD-on może uniemożliwić bezpośrednie pobieranie. Brak danych nie jest zerem. Podsumowania nie oznaczają unikalnych osób.

## Zmiany w kodzie (opcjonalnie)

Wymagany Node.js 22.13+:

```sh
npm install
npm run dev
npm run build
```

Po zmianach wgraj do repozytorium zaktualizowany katalog docs. Gotowej wersji nie trzeba budować samodzielnie.

Dokumentacja publikacji: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Aktualizacja 29.11.2026

Pobieranie maksymalnie 5 kierunków równolegle. Górny panel pokazuje dziennik z lokalną godziną, etapem, zakończeniami i błędami (ostatnie 1000 wpisów, najnowsze na górze). Przycisk pobierania przewija stronę na górę. Lista kierunków rośnie z liczbą wyników, bez pionowego przewijania wewnątrz listy. Zatrzymanie nie uruchamia nowych grup, ale kończy aktywne.

## Rozbudowany dashboard

- W sekcji „Kierunki na wykresie” zaznacz konkretne kierunki. Lista rozróżnia uczelnię, poziom i profil; wyszukiwanie zawęża listę, nie zmienia zaznaczenia.
- Przycisk „Przyjęci i absolwenci — obok siebie” ustawia dwie serie oraz kolumny grupowane: dwa słupki w każdym roku dla sumy zaznaczonych kierunków.
- „Wybrane wskaźniki” pozwala wybrać dowolny zestaw wskaźników.
- „Własne grupy kierunków”: dodaj grupy, nadaj im nazwy, następnie przypisz kierunki do grup za pomocą pól pod nazwami kierunków. Grupa stanowi jedną serię dla wybranego wskaźnika.
- „Własne grupy × wskaźniki”: każda para grupa–wskaźnik jest osobną serią, np. przyjęci i absolwenci dla dwóch grup.
- Nieprzypisane lub odznaczone kierunki nie wchodzą do grup. Kierunek może być przypisany tylko do jednej grupy. Filtry uczelni, poziomu, płci, formy i lat nadal obowiązują.
- Braki danych pozostają brakami; niepełne sumy są sygnalizowane. Ustawienia grup są zachowane przy przełączaniu zakładek, ale nie po odświeżeniu strony.
