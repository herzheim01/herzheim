HERZHEIM – ADMIN DASHBOARD

Enthaltene Dashboard-Seiten:
- admin/index.html: Dashboard-Übersicht
- admin/pages.html: Texteditor für alle sieben öffentlichen Seiten
- admin/puppies.html: Angebotsverwaltung (Datensätze lokal erfassen)
- admin/breeds.html: Rasseverwaltung; neue Rassen erscheinen auf available-breeds.html
- admin/testimonials.html: Kundenstimmen; neue Stimmen erscheinen auf testimonials.html
- admin/messages.html: lokale Kontaktformular-Eingänge
- admin/media.html: Startseiten-Slider verwalten
- admin/settings.html: Marken- und Kontaktdaten
- admin/users.html: Hinweise zum Administratorzugang

WICHTIG – AKTUELLER TECHNISCHER UMFANG
Dies ist ein statischer HTML/CSS/JavaScript-Prototyp. Dashboard-Daten werden in localStorage des gerade verwendeten Browsers gespeichert. Damit sind Änderungen NICHT automatisch für andere Besucher, Geräte oder Browser sichtbar. Die Kontaktanfragen landen ebenfalls nur lokal im Browser des Besuchers und werden nicht an den Administrator übertragen. Für einen echten Live-CMS-Betrieb müssen die Speicherfunktionen an eine zentrale API und Datenbank angeschlossen werden. Außerdem braucht es eine serverseitige Anmeldung, Rollen-/Rechteprüfung, sichere Datei-Uploads, Spam-Schutz und Datenschutzkonzept.

BETRIEB
Die Website über einen Webserver öffnen (nicht per file://), da der Seiteneditor HTML-Dateien per fetch lädt. Startseite: index.html. Dashboard: admin/index.html.
