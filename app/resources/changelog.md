# Ember Aviation changelog

## 0.05

- **Callsign styles.** For a three-letter callsign such as GIA, choose how flights are numbered when you add or edit the aircraft:
  - **Running numbers:** GIA101, GIA102, GIA103 and so on.
  - **Random, matched to who is flying:** tick the styles you want (GIA1, GIA21, GIA101, GIA1001, GIA23F, GIA3FY, GIA45FG) and each flight gets a fitting one:
    - A president or prime minister flies as GIA1 on every leg they're aboard.
    - Ministers, royals, delegations and VIP charter clients get numbers like GIA344.
    - Company flights get callsigns like GIA23F.
    - Sports teams and tours get callsigns like GIA45FG.
    - Empty positioning and ferry legs get numbers like GIA1001.
  - If a style you didn't tick would fit best, the next best ticked style is used.
- **Group the fleet.** The Fleet page can now group aircraft by **Operator** or **Type** (or not at all). Each group shows how many aircraft it has, the types or operators in it and its total hours, and you can fold a group away to keep a big fleet tidy. Your choice is remembered.
- **Restart button after updates.** When an update has downloaded, a banner asks you to restart now or later, instead of the app restarting on its own. If you choose Later, a "Restart to update" button stays in the status bar and in Settings.

## 0.04

- **A new tablet-style home screen.** Ember Aviation now opens on a home screen with glass app icons over an Ember wallpaper: Requests, Trips, Fleet, Logbook, Money, Career, Overview, Find flights, Add aircraft, SimBrief, X-Plane and Settings. Red badges show new requests and live trips.
  - Widgets at the top show your next flight (or what to do next), the selected aircraft with its callsign and where it is (tap the arrows to switch aircraft), and this month's pay and your progress to the next rank.
  - A status bar shows the date, time, X-Plane connection and new requests. A dock at the bottom keeps Home, Requests, Trips, Fleet, Money and Settings one tap away.
  - Each section opens in a glass window. Tap Home or press Esc to go back.
  - The SimBrief icon opens your next booked leg in SimBrief.
- **A callsign for each aircraft.** When you add or edit an aircraft, enter its callsign:
  - Three letters, such as **GIA**, give it running flight numbers: GIA101, GIA102 and so on. You can choose the first number.
  - Anything else, such as **PKGHG**, is used as it is on every leg.
  - Leave it empty to use the choice in Settings.
  - The callsign also goes to SimBrief and shows on the fleet card.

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
