# Ember Aviation changelog

## 0.03

- **Every business aircraft type.** About 70 types, from the Vision Jet, TBM, PC-12 and King Airs through the Citations, Phenoms, Learjets, Hawkers, Challengers, Falcons, Gulfstreams and Globals to the ACJ319neo, ACJ320neo, BBJ, BBJ MAX, ACJ330neo and BBJ 787. Each has its own cruise speed, range, seats, take-off and landing distances, fuel burn and charter rate.
- **Routes fit the aircraft.** Every leg is checked against the type's range, the take-off distance at the departure airport (shorter for short legs, longer at high airports) and the landing distance at the destination with the 60% safety factor. Each request shows its tightest runway, so you can see why a big jet won't go into Lugano but a PC-24 will.
- **Choose the number of legs.** The new picker next to "Find requests" asks for 1 to 8 legs, or any number.
- **Company and type of operation for each aircraft.** Name the company (for example Halden Capital or the Government of Ireland) and choose how it flies: charter operator, corporate flight department, government / state, private owner, sports team or music tour. Clients, passengers, reasons and destinations follow it: ministers to capitals, summits and state visits for a government jet; your own executives for a corporate one; the squad to away fixtures for a sports team.
- **Airports everywhere.** The airport list has grown from about 3,000 to almost 12,000, covering every airport in the world with a runway of 800 m or more, each with its elevation and local time zone.

## 0.02

- **X-Plane live connection.** Ember Aviation now connects to X-Plane 12's built-in web API (port 8086) and follows your flight: off blocks at the departure airport, take-off, touchdown and on blocks at the destination.
- **Landing rate detection.** Your touchdown rate (and g) is measured automatically and shown as soon as you land: smooth, good, firm or hard.
- **Legs log themselves.** Park at the destination and the leg is logged with the real block time, landing rate and fuel used. If you land somewhere else, the app tells you and leaves the leg for you to log. You can switch automatic logging off.
- **Live panel and status.** The Trips page shows a live panel (phase, altitude, ground speed, vertical speed, last landing), and the top bar shows whether X-Plane is connected.
- **Settings slide out.** Settings now open in a panel from the side (the ⚙ button, the menu or the X-Plane status), with the new X-Plane options at the top.
- **What's new.** After every update this pop-up shows what changed since the version you had.
- Version numbers now start from 0.01.

## 0.01

- First release: fly any private jet (any registration, type and home base) on charters for random clients, with a logbook, ranks, achievements, a route map, your earnings and the company's money. Updates install themselves from GitHub.
