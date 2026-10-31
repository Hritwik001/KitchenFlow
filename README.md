# KitchenFlow Atelier

A working kitchen operations **portfolio demo**, redesigned around a cinematic welcome and a calm editorial workspace. Built with Next.js, React and TypeScript, with original culinary artwork and lightweight CSS motion.

[Explore the public demo](https://kitchenflow-atelier-hritwik.magic-mug-5846.chatgpt.site/) · [Watch the narrated desktop, mobile and tablet walkthrough](demo/kitchenflow-demo.mp4)

![KitchenFlow Atelier welcome](docs/screenshots/01-welcome.jpg)

## Run

Node 22.15+ and npm are required. Python 3 is used only by the convenient static-preview command.

```sh
npm ci
npm run dev
```

For a production export:

```sh
npm run lint
npm test
npm run build
npm start
```

Open `http://localhost:3101` for the exported build. Any static web host can serve `out/`. The public Sites demo retains its identity in `.openai/hosting.json`. This repository now contains the Atelier edition; the previous implementation remains available in Git history.

## Explore

Enter through the welcome or guided tour. Open a ticket, hold/release it, advance through cooking and plating, complete it and recall it from Completed. Create a new ticket; paused stations cannot receive new work. Update preparation or receive stock, then check the overview and service journal. Changes persist on this browser and can be exported as JSON. Reset requires confirmation.

## Project map

- `src/lib/kitchen.ts`: typed state, seed data, validation and domain transitions.
- `src/components/Welcome.tsx`: cinematic entrance.
- `src/app/page.tsx`: workspace views, dialogs, persistence and interactions.
- `src/app/globals.css`: responsive visual system and reduced-motion rules.
- `tests/kitchen.test.mjs`: meaningful transition, validation and serialization tests.
- `docs/RESEARCH-AND-DECISIONS.md`: sources, choices, artwork prompts and limitations.
- `docs/VALIDATION.md`: verification results and remaining proof gaps.

## Scope

Local browser data only. Fictional restaurant, crew and sample tickets. No authentication, multi-user backend, POS or payment integration. The app is designed to demonstrate frontend ownership without representing simulated features as production services. No commercial restaurant outcome or browser performance score is claimed.
