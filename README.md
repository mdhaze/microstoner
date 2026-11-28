# MicroStoner

MicroStoner is a phone-friendly personal log for writing down small doses of THC and cannabis products and the way you rate the hours afterward.

Every dose and check-in stays in this browser (`localStorage`). There is no account and no cloud sync.

**Personal log only.** Not medical advice, not a diagnosis, and not a recommendation to use cannabis. Laws differ by place. The app stores notes you type. It does not help you obtain cannabis, and it does not choose a dose for you.

## Install and run

You need Node.js 20.19 or newer, or Node.js 22.12 or newer.

```bash
git clone https://github.com/mdhaze/microstoner.git
cd microstoner
npm install
npm run dev
```

Open the URL Vite prints. On this computer that is usually [http://localhost:5173](http://localhost:5173).

On a phone, join the same Wi-Fi and open the Network URL Vite prints. From the browser menu, add MicroStoner to the home screen. The web app manifest supplies the name and icon. There is no offline cache yet, so the first open needs a connection to the dev server.

Check types, lint, and the production build:

```bash
npm run lint
npm run build
npm run preview
```

## Stack

Vite, React, and TypeScript, with plain CSS. Personal data stays in `localStorage` under the key `microstoner.doses.v1`.

That is one install and one dev command, with no database server and no paid service. TypeScript keeps the dose and check-in records consistent as the log grows. Vite serves the app on your computer and, on the same Wi-Fi, on your phone.

Fonts (Fraunces and Outfit) are installed with the app, so the layout does not depend on a third-party font host at runtime.

## What you can do

- Log a dose: product name, form (edible, tincture, vape, or flower), THC mg, CBD mg, and the time you took it.
- Log as many check-ins as you want on 0–10 scales for mood, focus, anxiety, pain, sleep, and energy, plus a note. A scale stays blank until you choose to rate it. A new rating starts at 5, so a zero is something you set on purpose.
- Read a timeline for each dose: the dose, then each check-in, with how long after or before the dose it was.
- Compare doses filtered by product and form. Each card shows the milligrams beside your ratings. Anxiety and pain run toward more discomfort. The page does not name a minimum effective dose.
- Edit a dose or a check-in, delete a check-in, or delete a dose.
- Load a clearly labeled sample log, or remove those sample entries. A new browser starts empty.

Clearing site data for this origin deletes the log. There is no backup.

## Product plan

### v1 includes

- An on-device dose log and multiple effect check-ins per dose
- A timeline for each dose
- A comparison view that puts dose size next to your own ratings, with product and form filters
- An always-visible disclaimer: personal log only, not medical advice, not a diagnosis, and not a recommendation to use cannabis
- Empty states, delete, and an optional labeled sample
- A web app manifest so the app can be added to a phone home screen

### Deliberately left out

- Accounts, cloud sync, and any backend
- A calculated minimum effective dose, or any medical conclusion. The comparison is there so you can look.
- Reminders, push notifications, and an offline service worker
- Product databases, strain catalogs, lab-report parsing, and photos
- Export and import. The log can still be wiped if browser data is cleared.
- Multi-device sync and shared logs

## Scales

| Scale | 0 | 10 | How to read a higher number |
| --- | --- | --- | --- |
| Mood | Low | Great | You felt better |
| Focus | Scattered | Locked in | More focus |
| Anxiety | Calm | Very anxious | More anxiety, not a better result |
| Pain | None | Severe | More pain, not a better result |
| Sleep | Poor | Restful | More restful sleep |
| Energy | Drained | Wired | More energy, which you may or may not want |

## Scripts

- `npm install` installs dependencies.
- `npm run dev` starts the dev server, usually at http://localhost:5173.
- `npm run lint` runs oxlint.
- `npm run build` typechecks and writes `dist/`.
- `npm run preview` serves the production build locally.
