# Kochkompass

Rezeptvorschläge, Wochenplan und Einkaufsliste. Die App lernt aus deinen Bewertungen, was dir schmeckt.

## Veröffentlichen (wie Lichtplaner)
1. Neues GitHub-Repo anlegen (z. B. `Kochkompass`, public), alle Dateien dieses Ordners hochladen (Ordner `icons` mitnehmen).
2. Settings → Pages → Branch `main`, Ordner `/ (root)`.
3. Adresse `https://<name>.github.io/Kochkompass/` am iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Nutzung
- **Heute**: Vorschläge mit Trefferquote und Begründung. 👍/👎 lehrt die App sofort. „Reste“ bevorzugt Gerichte mit Zutaten, die du noch hast.
- **Plan**: Wochenplan erzeugen, einzelne Tage sperren (🔒) oder tauschen, den Rest neu würfeln.
- **Einkauf**: Liste aus dem Plan, nach Abteilungen, Vorrat abgezogen, abhakbar, teilbar.
- **Rezepte**: 54 Rezepte, Suche, Filter, Portionen umrechnen, Kochmodus.
  - „＋ Eigenes Rezept“ legt neue Rezepte an. Sie wandern in die Datenbank und fließen in Vorschläge, Plan und Einkaufsliste ein.
  - „✏️ Rezept bearbeiten“ geht bei jedem Rezept. Änderungen an mitgelieferten Rezepten werden gespeichert und ersetzen das Original, mit „↩ Original wiederherstellen“ geht es zurück.
  - Mitgelieferte Rezepte lassen sich ausblenden (unter „Ich“ wieder einblendbar).
  - Eigene Rezepte kommen per Synchronisation auf andere Geräte. Frühere Stände lassen sich unter „Ich“ → „Synchronisation“ wiederherstellen.
- **Ich**: Monatsrückblick, was die App über deinen Geschmack gelernt hat, lange nicht gekochte Lieblingsgerichte und Einstellungen (Ernährung, Zeit & Portionen, Saison & Einkauf, Vorrat & Reste, Verlauf, Synchronisation).

Alle Daten bleiben auf dem Gerät (localStorage). Allergenangaben beruhen auf den Zutaten, ohne Gewähr.

## Synchronisation über GitHub (mehrere Geräte / Personen)

Rezepte, Plan, Einkaufsliste, Vorrat und (optional) Geschmacksprofil lassen sich über eine Datei in einem **privaten** GitHub-Repo abgleichen.

**Einmal einrichten**
1. Auf GitHub ein neues **privates** Repo anlegen, z. B. `Kochkompass-Daten` (mit einer README, damit es nicht leer ist).
2. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   - Repository access: *Only select repositories* → `Kochkompass-Daten`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Token kopieren (wird nur einmal angezeigt).
3. In der App: Tab **Ich** → **Synchronisation** → Repo (`dein-name/Kochkompass-Daten`) und Token eintragen → **Verbinden**.
4. Auf jedem weiteren Gerät (oder für eine zweite Person, die ebenfalls mit dem Token-Zugriff auf das Repo arbeitet) dasselbe eintragen. Am einfachsten: denselben Token benutzen.

**Benutzung**
- Oben rechts der Knopf 🔄 gleicht sofort ab (holt neue Daten und lädt eigene hoch).
- Automatisch passiert das beim Öffnen der App, wenn du zurück in die App wechselst und wenige Sekunden nach jeder Änderung.
- Eigene und angepasste Rezepte werden einzeln zusammengeführt (neuere Änderung gewinnt), Bewertungen werden vereinigt. Plan, Einkaufsliste und Vorrat gelten als Ganzes: Ändern zwei Geräte gleichzeitig, gewinnt die letzte Änderung.
- Der Token bleibt nur auf dem jeweiligen Gerät im Browser. Das Repo muss **privat** bleiben.
