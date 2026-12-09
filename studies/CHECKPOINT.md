# Studia malarskie 8.0 · etap 1

Baza 937001deca3c754764b022acc576ab0b49dbe64f. Pobrany HTML z produkcji ma tytuł CHROMA Lab 7.2. origin/HEAD wskazuje main. Odczyt konfiguracji Pages przez gh wymaga uwierzytelnienia. W index.html funkcje wl, rgb oraz css realizują odpowiednio stosunek do C4 i składanie oktaw, odcinkowe widmo oraz korekcję gamma. Pięć dotychczasowych technik korzysta z jednej funkcji paintFrame, aktualizacji zależnych od zegara oraz synchronicznego eksportu toDataURL. Fraktale wykorzystują oddzielną ścieżkę WebGL.

## Pierwszy eksport

studies/index.html jest niezależnym wejściem prototypu. Chromium 158.0.8127.0, Canvas 2D, seed 42, statyczna kompozycja bez audio, 3840 × 2160. Dwa eksporty przez przyciski aplikacji mają SHA-256 zdekodowanych pikseli 6084bb26930aab6dfe3cda115480a0110065bd00a5d6895d9b3822db99457823. Oględziny: główne koło trzyma lewą stronę, przecięcie czerwonego klina i linii daje drugi punkt skupienia, dwa drobne koła równoważą prawą stronę. Łuki tworzą dość regularny ornament; w następnej iteracji powiązać ich rozstaw z pauzami gestu.

Test: CHROMIUM=/tmp/chromium python studies/render.py. Zależności Python: playwright i Pillow. Jeśli używasz wersji Chromium dostarczonej z Playwright, pomiń zmienną CHROMIUM.

## Źródła robocze

- Harmonic Geometry: [Composition 8, Guggenheim](https://www.guggenheim.org/teaching-materials/selections-from-the-permanent-collection/vasily-kandinsky-1866-1944-composition-8-komposition-8).
- Action Painting: [MoMA, One](https://www.moma.org/momaorg/shared/flattened_pages/moma_learning/jackson-pollock-one-number-31-1950-1950/).
- Liquid Memory: [Curtis i in.](https://grail.cs.washington.edu/projects/watercolor/).
- Spectral Flow: [Bridson i in.](https://doi.org/10.1145/1276377.1276435).
- Impasto: [Chu i in.](https://www.microsoft.com/en-us/research/publication/detail-preserving-paint-modeling-for-3d-brushes/).

## Kontynuacja

1. Dodać test regresji dokładnego mapowania 7.2 i zweryfikować źródło GitHub Pages przez API.
2. Ustalić dwa identyczne dla pięciu technik szeregi gestów i stały krok czasu. Włączyć je do studium geometrii i czterech nowych architektur, wygenerować dziesięć PNG, planszę i manifest z rewizją.
3. Obejrzeć planszę i poprawić kompozycje przed integracją audio. Następnie wdrożyć Live i Instant, sprawdzić syntetyczne sygnały i prywatne nagranie poza repozytorium. Przeprowadzić testy regresji i Safari na iPadzie oraz przygotować prywatny podgląd.

## Porównanie dziesięciu renderów

Silnik b7547ad. Dwie wspólne sekwencje, 360 próbek, krok 1/60 s, seed 42. Dwadzieścia eksportów przez UI w Chromium. Manifest zawiera sumy pikseli, a comparison.png zestawia pary. Geometria ma czytelną dominantę, ale obie wersje są bliskie. W Action widoczne oddzielenie trzech grup od jednego gestu. Flow zachowuje włókna, przy wybuchu powstaje gęsta środkowa wiązka. Liquid wymaga wyraźniejszej granicy schnięcia i łamanych laserunków; obecny ślad jest miękki. Impasto wymaga złamania równoległych pasów pigmentu i bardziej nieregularnej szerokości szpachli. Następny etap: poprawić te trzy techniki, powtórzyć planszę, dopiero potem podłączyć audio.
