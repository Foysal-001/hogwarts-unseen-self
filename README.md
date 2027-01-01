# Hogwarts · The Unseen Self

*Which house will call you home?*

In this interactive Hogwarts experience, every student begins beneath the Sorting Hat. Their choices shape a magical identity that becomes the starting point for a personal portrait.

![Four house portraits in the Cinema, Luna, Index and Shutter layouts](docs/prints.jpg)

*Gryffindor in Cinema · Slytherin in Luna · Ravenclaw in Index · Hufflepuff in Shutter*

## The experience

**The Sorting Hat** presents a series of dilemmas. Earlier answers influence which questions appear next. At the house reveal, the Hat recalls a specific choice and explains what it suggests about the student.

**The Patronus and wand** complete the profile. A second sequence of questions reveals a guardian, while the traits behind the sorting inform the wand’s wood, core, length and flexibility.

**The student dossier** brings the results together. Students can revisit their answers, replay each reveal and carry their profile into the portrait studio.

A separate **admission form** opens directly from the home screen. It creates an illustrated school record with a personal reference number and the Hogwarts seal.

## Portrait studio

The studio features **28 layouts** across two collections. The 12 editorial designs explore typography, negative space and photographic composition. The 16 classic layouts draw on school registers, correspondence and archival prints.

![Eight editorial portraits showing photographic masks, vertical lettering, silhouettes and house colours](docs/editorial.jpg)

Each composition pairs a personal photograph or illustration with the student’s name, house crest and magical profile. Text and crest placement can vary by layout, so a portrait can move between a full student record and a minimal photographic print.

## House artwork

Each house has its own illustration, from the firelit stonework of Gryffindor Tower to the autumn light of the Hufflepuff greenhouse.

| Gryffindor | Slytherin | Ravenclaw | Hufflepuff |
| :---: | :---: | :---: | :---: |
| ![Firelit tower at dusk](assets/wallpapers/gryffindor.png) | ![Underwater windows beneath the Black Lake](assets/wallpapers/slytherin.png) | ![Moonlit tower and brass armillary sphere](assets/wallpapers/ravenclaw.png) | ![Castle seen through a greenhouse arch at sunrise](assets/wallpapers/hufflepuff.png) |

## Technical design

The site uses HTML, CSS and native JavaScript modules. The journey, admission records and portrait studio are separate components. Each editorial layout has its own drawing function, and a shared Canvas renderer keeps the preview and final print consistent.

- **Rendering** — Portraits use a 2:3 canvas with output sizes of 1080 × 1620 and 2400 × 3600 pixels.
- **Performance** — Artwork loads as each feature opens. The crest moves independently of the portrait, keeping the underlying image in place during adjustments.
- **Privacy** — Quiz answers, form entries and personal photographs stay in browser memory for the session. The site processes them locally.
- **Accessibility** — The quiz supports keyboard navigation, and the experience includes a reduced-motion setting.

---

Created by [Foysal](https://github.com/Foysal-001). An unofficial fan project inspired by the world of Harry Potter.

The site uses Bodoni Moda, Barlow Condensed and DM Sans via Fontsource. [Font licences](assets/fonts/) are included in the repository. Existing artwork and marks belong to their respective owners.
