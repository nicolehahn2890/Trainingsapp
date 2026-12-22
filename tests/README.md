# Tests der Peach-App

Browser-Tests mit Playwright (Chromium, iPhone-Breite 390 px). Sie laufen gegen die echte
`index.html` mit simulierten Trainingsdaten in `localStorage` — deine echten Daten auf dem
iPhone werden dabei nie beruehrt.

**Vor jedem Deploy ausfuehren:** `sh tests/run.sh` (am Ende muss `ALLE TESTS GRUEN` stehen).

| Datei | Prueft |
|---|---|
| `b-stance.test.js` | B-Stance RDL statt Single-Leg RDL (23.10.2026): neue Uebung mit Stern und Tipp in Glute & Hams, Single-Leg RDL nicht mehr in der Auswahl, alter Eintrag bleibt an seiner Zeile, kein Vorschlag im neuen Zyklus (seit 05.12.2026 mit der Variante B-Stance RDL Maschine) |
| `b-stance-varianten.test.js` | B-Stance in vier Varianten (05.12.2026): Maschine / Belt Squat / KH / LH mit Stern und eigenem Tipp an der Stelle der allgemeinen, alter Name in RETIRED; Umbenennung alter Eintraege (exercise + base, alte Zyklen), Einstellung und Notiz auf die Maschine, Vorwert laeuft weiter, Konflikt bei vorhandener Einstellung, Backup-Import, Idempotenz, keine Kopie ohne betroffene Daten |
| `badge-zeile.test.js` | Badge und ✓ stehen immer in der 2. Zeile unter der Uebungsauswahl (390 und 430 px), keine Leerzeile ohne Badge |
| `flex-woche.test.js` | 3 oder 4 Tage pro Woche: 3-Tage-Plan V3 (62 Saetze, Partnerzeilen, Tag B nur 2x Glute Max), Uebernahme in beide Richtungen, Vorwerte/Steigerung/Auto-Satz/Uebersicht ueber beide Wochenarten, Rueckfrage beim Umstellen, alter 3-Tage-Plan (Marker 2) und alte Zyklen unveraendert, Tempo |
| `gesamtcheck.test.js` | Grosser Durchlauf: Konsistenz-Audit (Uebungen, Tipps, Plaene, Partnerzeilen, max. 2x Glute Max pro Tag, Beinbeuger 1x/Woche), Update eines realistischen Altstands ohne Datenverlust, alle 288 Ansichten, kompletter Zyklus mit gemischten 3/4-Tage-Wochen bis Woche 12 und Uebergang, Layout 390/430 px, Backup-Rundreise |
| `glute-max-48.test.js` | Glute Max 4-8 statt 8-12 (4 Tage Tag D, 3 Tage Tag C, 07.10.2026): Plaene + Partnerzeile, trainierte 8-12-Wochen behalten ihren Bereich (r0) inkl. Anzeige/Vorwert/Badge, neue Wochen 4-8 (Vorwert, Rep-Farben), 3/4-Tage-Wechsel, nur einmal, alter Zyklus unberuehrt, Backup-Import |
| `glute-med.test.js` | Mehr Glute Med (04.10.2026): 4-Tage Tag A mit 2. Glute-Med-Zeile ohne 3-Tage-Partner, 3-Tage Tag A/B mit 3 Saetzen (je 10/Woche); Umrechnung trainierter 3-Tage-Wochen (s0, Zusatzsaetze, nur einmal), alter Plan + 4-Tage-Wochen unberuehrt, Backup-Import, Vorbelegung im neuen Zyklus ohne Dopplung |
| `funktion.test.js` | Rendering aller 288 Ansichten, Layout, Eingaben, Saetze, Badges, Vergleichslogik, Auto-Zusatzsatz, Navigation, Tipps, Uebersicht, Backup, Robustheit |
| `hersteller.test.js` | Leg Curls liegend / Beinstrecker mit Panatta und Precor, Leg Curls sitzend nur Precor; alte Namen bleiben erhalten, werden in neuen Zyklen nicht vorgeschlagen |
| `planwechsel.test.js` | Alte Zyklen behalten ihren Plan, neue Zyklen den neuen, Uebernahme der Uebungen, Reihenfolge, Leg Curls nur unter Beinbeuger |
| `trap-bar.test.js` | Trap Bar Deadlift in Glute & Hams (24.11.2026): Uebung mit Tipp (Stand + Ausfuehrung, Po-Fokus), ohne Stern, 12 Optionen in der Auswahl (seit 05.12.2026), Auswahl/Gewicht/Reps gespeichert, Vererbung + Vorwert in Woche 2, Plan unveraendert |
| `ueberkopfmaschine.test.js` | Ueberkopfmaschine nach Hersteller (27.11.2026): Panatta + Precor in der Auswahl, alter Name in RETIRED, Umbenennung alter Eintraege, Einstellung und Notiz auf Precor (migUeberkopf), Backup-Import, Idempotenz |
| `uebungswechsel.test.js` | Uebungswechsel ab Woche 2: "Nur diese Woche" / "Ab jetzt im Zyklus", Label, Abbrechen, keine Frage in Woche 1 / bei leerer Vorwoche / gleicher Uebung, naechster Zyklus nimmt die Standard-Uebung |
| `verlauf-planwechsel.test.js` | Echter Verlauf: 4 Tage Z1 W1-3 -> 3 Tage Z1 W1-12 -> 4 Tage Z2 |
| `verlauf-woche1-2.test.js` | Woche 1 und 2 zeigen denselben Vorwert (gleicher Rep-Bereich zuerst) |
| `vorwert-vorwoche.test.js` | Gleiche Uebung im gleichen Bereich an zwei Tagen: Tag B vergleicht mit Tag B, Tag C mit Tag C der Vorwoche (nie mit der aktuellen Woche), auch nach ausgefallener Woche, im neuen Zyklus und ueber 3/4-Tage-Partnerzeilen |
| `vorwert-zyklusstart.test.js` | Woche 1 eines neuen Zyklus nach Training an anderen Tagen: Vorwert bleibt im gleichen Rep-Bereich aus dem Zyklus davor (nicht Tag A 4-8, nicht das eben getippte Gewicht der Zeile darueber), eigene Einheit zaehlt nie, Woche 2 gegen Woche 1, Plan-Wechsel-Regel unveraendert |
| `rex-maskottchen.test.js` | Rex als Maskottchen + Rexy-Look (23.10.2026, Kit-Werte seit Version -07): Basis-Tokens des Designsystems unveraendert, Schriften Bowlby One SC + Inter, Wortmarke PEACH (gelbes Schild, pinker Versatz), Sanduhr-Rex als gerahmte Kachel im Kopf (112/104/84 px, Kopf max. 200 px auf 375/390), Kopf rosa mit tuerkisen Knoepfen, Seite hellrosa, Bloecke in Kit-Creme, Tagesfarben (A Kit-Lila) + Pill-Schrift, Fokus-Zeile ohne Deckkraft, Rexy-Kategorie-/Status-Farben, Stern-Scheibe in Kit-Gold, Fokus-Ring ink, Rex-Moment "Training geschafft" erscheint live am kompletten Tag, Gesicht wechselt pro Training (Puh/Happy/Love/Wink, stabil beim Neuzeichnen, nie zweimal hintereinander), Woche 12 Banner mit Wow-Rex und bei komplettem Tag zusaetzlich "Training geschafft" (Ausnahme), Wochen-Karte ohne Bild (Woche 1 ohne Karte), Uebersicht ohne Bild mit tuerkisen Vorwochen + Zugewinn-Pill, theme-color, Rexy-App-Icon 180x180 (?v=rexy), Manifest bleibt display:browser, 375/390/430 px ohne Ueberlauf |
| `randfaelle.test.js` | Fixes aus der Code-Pruefung 02.10.2026: Vorwert gleicher Bereich ueber 3/4-Tage-Wochen, Uebernahme bei altem 3-Tage-Plan, Backup-Import ohne Neustart richtig, Beinbeuger-Umstellung 2 -> 3 Saetze (s0), unlesbare Daten beim Umschalten |
| `steigerung.test.js` | Hinweis "Gewicht steigern" nach der Peach-Regel, nicht beim Vorblaettern mit leerer Vorwoche, weg sobald die Uebung fertig ist |
| `tag-a-erweiterung.test.js` | 4-Tage Tag A mit 2x Glute Med, ohne Beinbeuger (seit 04.10.2026): Wochen aus allen drei frueheren Fassungen (7er mit Beinbeuger, 8er, 7er vom 02.10.) werden per Kategorie einsortiert, neue Zeile bleibt frei, Beinbeuger-Werte geparkt (kein Verlust), Tag C Beinbeuger 3 Saetze |
| `bugcheck-1111.test.js` | Bugcheck 11.11.2026: Wdh.-Badge erst bei vollstaendigen Saetzen, Felder speichern bei jedem Tastendruck (nichts landet in der naechsten Woche), Auto-Satz abwaehlbar, geleerte Zeile bleibt leer, Zusatzsatz ueber ausgelassene Woche, Notiz-Entwurf, assistiert 0 kg, Gewichts-Schreibweisen, kaputte Eintraege/Daten, Zyklus ueber "+" hinzufuegen |
| `design-lesbarkeit.test.js` | Design-Feinschliff 22.12.2026 (375/390/430 px): alle Uebungsnamen vollstaendig, Aufklappliste in Kartenbreite, 5 Saetze in einer Zeile, Kontrast von Auto-Satz-Hinweis und "(zuletzt xx)", Platzhalter passt, kein Ueberlauf |
| `gewicht-mittelwert.test.js` | Gewichtsspanne zaehlt mit dem Mittelwert (14.11.2026): 106 nach "105-107" ist gleiches Gewicht (Reps entscheiden), darueber/darunter mehr/weniger, Spanne gegen Spanne, assistiert, bisherige Rahmen-Faelle, Badge live, Uebersicht mit gleicher Zahl |
| `tag-b-erweiterung.test.js` | 4-Tage Tag B (2. Ruecken, 2. Schulter, ohne Arme): Einsortierung aller frueheren Aufteilungen, Arm-Werte bleiben gespeichert, Vorbelegung ohne Dopplung |

Voraussetzung: Node.js mit `playwright` (in Claude-Cloud-Sessions vorinstalliert).
Blockierte Google Fonts (Sandbox-Netz) sind kein Fehler — gezaehlt werden nur echte JS-Exceptions.
