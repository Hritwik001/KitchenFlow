# KitchenFlow Atelier — redesign decisions

30 October 2026. This full product redesign supersedes the earlier incremental visual scope. The original KitchenFlow domain and six-module idea remain; the UI and domain transitions were rebuilt.

## Direction

An editorial chef's command room: cinematic culinary welcome; warm ivory operational surfaces; olive, herb and parchment palette; expressive serif headlines paired with restrained sans-serif data. Original AI-generated chef and ingredient artwork gives the experience a coherent culinary identity. The welcome uses a brief image reveal and staggered copy entrance. Operational interactions use small transform/opacity transitions, not continuous decorative motion. Reduced-motion preferences disable transitions and animations.

## Research used

- [Toast KDS](https://pos.toasttab.com/hardware/kitchen-display-system): readable routing, visible allergy/modifier information, timers and recall are practical kitchen concerns. Applied as named stations, persistent allergy notes, timestamps and completed-ticket recall. This project does not integrate with Toast.
- [Toast platform guide](https://dev.toasttab.com/doc/platformguide/platformKDSOverview.html): differentiates prep and expediter workflows. Applied as station filtering and a shared pass; multi-device real-time operation is not implemented.
- [Linear's UI redesign](https://linear.app/now/how-we-redesigned-the-linear-ui): disciplined hierarchy, alignment and reduced visual noise. Applied as consistent navigation, panel headers, shared spacing and constrained status colors; no Linear visual assets were copied.
- [web.dev animation guide](https://web.dev/articles/animations-guide): prefer transforms and opacity and investigate rendering work. Applied to entrance/hover/dialog motion and reduced-motion behavior. This is a design choice, not evidence of measured frame-rate performance.

## Implemented scope

Welcome, guided tour, overview, four-stage ticket board, searchable station filters, ticket details, create/hold/release/advance/complete/recall, priority changes, preparation checklist, stock receiving, station pause/resume, timestamp-based metrics, last 100 service events, JSON export, reset with confirmation, keyboard quick actions, modal focus containment, phone/tablet/desktop layouts and versioned local persistence.

The data model and transitions are isolated in `src/lib/kitchen.ts`; the artwork-led entrance is a separate component. The main workspace remains a large component and should be further divided as production scope grows.

## Honest limits

This is a functioning frontend portfolio demo, not a production restaurant deployment. Data is kept in the visitor's browser. There is no account system, server-enforced tenancy, POS connection, team synchronization, automatic recipe deduction, offline conflict resolution or verified restaurant outcome. Other tabs receive storage updates and newer revisions are detected before saves, but simultaneous cross-tab writes are not transactionally serialized. Clearing site storage removes the demo. Export is a backup/download; import is not implemented.

All people, restaurant identity and ticket data are fictional. The chef portrait and pantry imagery are generated illustrations in a photographic style. The chef's quote is demo character copy, not a customer testimonial. Artwork is animated through image/layout transitions; it is not a talking or rigged 3D character.

## Performance discipline

No animation library, 3D engine or remote runtime image service was added. Hero is a local WebP (120,998 bytes); ingredient art is one WebP sprite used through CSS background positioning. Native CSS handles motion. The production build statically exports. Do not advertise Lighthouse, Core Web Vitals, INP or frame-rate scores: no device-controlled browser performance trace was collected in this pass.

Next production stage: transactional shared storage and authorization; real-world workflow validation with a kitchen operator; formal accessibility review; repeatable browser/device performance profiling; then a final production case study. Do not claim a 98/100 profile score or competitive superiority from this redesign alone.

## Original image prompts and provenance

Generated using the built-in image-generation tool. Project assets: `public/art/chef-welcome.webp` and `public/art/pantry.webp`; source PNGs retained in `docs/art/`.

Chef prompt: “Create an original high-end editorial culinary photograph for KitchenFlow, a premium chef operations web application. Wide landscape composition. Right two thirds: a welcoming professional male chef in a textured ivory chef jacket and dark olive apron, standing in an atmospheric open restaurant kitchen, warm copper pendant light, gentle confident smile looking at camera, holding a beautiful hand-crafted ceramic plate with finely plated seasonal food. Left third: quiet deeply shadowed olive-black kitchen space, suitable for overlay text. Sophisticated cinematic restaurant magazine photography, realistic skin, natural hands, subtle steam, beautiful chiaroscuro, analog grain, warm ivory and olive, restrained burnt orange highlights. Welcoming and calm, not a stock corporate photo. No text, no logos, no watermark. Image will be a wide immersive welcome hero; face and plate must remain inside right half with generous edge space.”

Pantry prompt: “High-end editorial food still-life image, a precise seamless 2 by 2 contact sheet of four equally sized separate rectangular photographs, absolutely no borders, no text. Top left: one beautiful raw marbled ribeye steak on natural ivory butcher paper, warm stone surface. Top right: assorted wild mushrooms on a muted olive sage linen cloth, soft window light. Bottom left: a ball of creamy burrata opened slightly on a handmade off-white ceramic plate, a tiny basil leaf, warm ivory background. Bottom right: dark chocolate shards and cacao powder on warm taupe parchment. Each subject centered in its own quarter, generous negative space, consistent overhead perspective and soft editorial lighting across all four photos. Quiet sophisticated artisanal restaurant pantry aesthetic, realistic tactile ingredients, restrained colors, no utensils crossing panel boundaries. Landscape total canvas, equal quadrants. No logos or watermarks.”
