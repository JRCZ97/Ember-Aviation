# Ember Aviation

A Windows desktop app (Neutralino) for flight-simulator business-jet flying: any registration, any aircraft type, any home base; random charter clients; a pilot career with logbook, ranks and earnings. A spin-off of Ember Group Services for Ember Aviation.

- **Download:** [`download/EmberAviation-Windows.zip`](download/EmberAviation-Windows.zip). Unzip and run `Ember Aviation.exe`.
- **Updates:** the app reads `update/update_manifest.json` from this repository and installs `update/resources.neu` when the version is newer (size and SHA-256 are checked).
- **Build:** `npm i -g @neutralinojs/neu`, bump `version` and `DISPLAYVER` in `app/neutralino.config.json`, add a CHANGELOG entry, then `scripts/build.sh "notes"` and commit `update/` and `download/`.
