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

## Druga seria i Instant Painting

Przy stałym kroku i seedzie 42 brzeg akwareli stał się wyraźniejszy, choć w miniaturze miejscami tworzy jednolity kontur. W impasto pasma farby przecinają się i ujawniają grzbiety. W geometrii pierwszej serii obie dominanty były bliskie; w drugiej gest oszczędny rozdziela mniejsze masy, a wybuch buduje większe koło i klin. Zachowane obie plansze w renders.

Instant analizuje całe wejście lokalnie w OfflineAudioContext. Test przez główną stronę, panel malarza i przycisk eksportu porównał dwa syntetyczne WAV oraz osobno dwa prywatne pliki. Odtwarzacz pozostał zatrzymany. Wariant źródła zmienił paletę, grupowanie łuków i pozycję dominanty; powtórzenie drugiego źródła dało pikselowo identyczne 4K. Obecna analiza dzieli całość na 360 przedziałów. W długich utworach uśrednianie energii osłabia precyzję rytmu; kolejny etap powinien wykrywać transjenty w krótkich oknach przed agregacją do fraz. Dwa nagrania i ich plansza porównawcza są poza repozytorium. Testy Instant dotyczą geometrii w Chromium. Live nadal korzysta z silnika 7.2. Następne wymagane testy: wszystkie techniki na pliku i Live na trzech źródłach, obciążenie na Safari/iPad oraz niezależna weryfikacja podglądu.

## Live 8 i Liquid z analizą fraz

Stan wejściowy GitHub 7b9e575. Zachowane oba wejścia Instant, obsługa dekodowania i oznaczenie podglądu. Live gromadzi próbki gestu w kroku 50 ms, co 12 próbek maluje przez wybrany silnik na warstwie i składa ją na płótnie 4K. Warstwa robocza Live ma 1280 × 720. Źródła audio dostarczają energię i paletę. Przy długim wstrzymaniu karty zaległość zegara jest ograniczana.

Testy Chromium: pięć silników Live z eksportem na syntezatorze; osobno Flow na syntezatorze, pliku i kontrolowanym mikrofonie; pięć technik Instant na tonalnym WAV. Sześć trybów wizualizacji i powrót do zatrzymanego płótna zachowały identyczne piksele. W tym teście GPU było wyłączone. Wybór pliku na iPhonie i wydajność fizycznego iPada pozostają do sprawdzenia.

Liquid w Instant wybiera dwie oddalone sekcje z ośmiu równych przedziałów na podstawie energii sterującej gestem. Ich pozycje czasowe sterują położeniem, kątem i rozstawem mas. Test dwóch pełnych plików poza repozytorium: w pierwszym dominanta biegnie stromo ku górze, w drugim układa się niemal poziomo. Powtórny eksport drugiego utworu był pikselowo identyczny. Krawędzie i bryły pozostają uproszczone, szczególnie przejście mokre-na-mokre; brak akceptacji artystycznej.

## Kandydat do oceny

Piętnaście kombinacji Live w Chromium: pięć technik na pliku, kontrolowanym wejściu mikrofonowym i syntezatorze. Każdy przypadek przeszedł przez przycisk eksportu, sprawdzenie 3840 × 2160 i zróżnicowania pikseli. Julia przeszła przez program WebGL ANGLE/SwiftShader i gl.drawArrays; odczyt bezpośrednio po rysowaniu wykazał 256 wartości składowych koloru, gl.getError() = 0. Test sześciu widoków zachował piksele zatrzymanego obrazu. Jest to programowy renderer WebGL. Desktopowy MiniBrowser WebKitGTK nie uzyskał połączenia z monitorem wirtualnym Xorg w dostępnym środowisku.

Powtórz test przez CHROMIUM=/tmp/chromium python studies/test_sources.py. Oryginalne dwa prywatne pliki przeanalizowano w całości w Instant, przy zatrzymanym odtwarzaczu; drugi plik uzyskał powtarzalny eksport. Osiem sekcji energetycznych nadal ogranicza różnorodność kompozycji. Nowa warstwa farby wnika poza własny obrys wyłącznie na poprzednio zwilżonym obszarze. Dwie próby różnią się również nakładaniem warstw i odległością od przeciwwagi. Materia wciąż jest wyraźnie bardziej płaska niż w referencji Homera.
