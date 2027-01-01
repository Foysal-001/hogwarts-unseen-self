# Hogwarts · The Unseen Self

An interactive Sorting Hat journey, Patronus and wand reveal, admission form, and portrait studio. The app runs in the browser. It uses native JavaScript modules, CSS, local fonts, and Canvas. There is no build step or database.

**[Upload to GitHub and deploy to Vercel](DEPLOY.md)**

## Poster studio

Choose from 12 editorial editions and 16 classic layouts. Open **Move or hide text**, select a layer and use the horizontal and vertical sliders. You can drag the text directly. Keep the panel open on a touchscreen while dragging. Hide a layer, hide all text or restore the default placement. Changes to layer positions and visibility stay with the selected layout during the current session. The house crest has separate placement and visibility controls. Free placement can deliberately put text over an image.

![Cinema, Luna, Index and Shutter](docs/prints.jpg)

## Run locally

Extract the ZIP first. On Windows with Python 3 installed, double-click **start-windows.bat**. Keep the terminal open while using the site. Press Ctrl+C to stop.

On macOS or Linux, run `python3 tools/preview.py` from the project folder. Windows users can also run `py -3 tools/preview.py`. If Python is unavailable, serve this folder with a local web server such as VS Code Live Server.

Open the local HTTP address. Opening index.html directly from disk can block module imports and canvas downloads.

## Publish with GitHub Pages

1. Put the **contents** of the extracted folder at the root of your repository. You should see index.html alongside assets, src and styles on the repository's front page. Keep the original filenames and capitalization.
2. Commit to the branch you want to publish, typically main.
3. Under **Settings → Pages → Build and deployment**, choose **Deploy from a branch**. Select that branch and **/(root)**, then save.
4. When the deployment completes, open the published URL. Test the house reveal and a PNG export. Future changes only require committing the files you edited.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Where to edit

| Change | File or folder |
| --- | --- |
| Browser icon | assets/favicon.png |
| Main background and Hogwarts seal | assets/images/castle.webp and seal.webp |
| Site title, metadata and persistent header | index.html |
| Home screen copy and buttons | src/core/home.js |
| New screen or navigation route | src/main.js and src/core/navigation.js |
| Shared UI, preferences and sound | src/core/ |
| Sorting prompts and scoring | src/journey/questions.js and sorting.js |
| Patronus and wand logic | src/journey/patronus.js and wand.js |
| Reveal and dossier | src/journey/reveal.js and dossier.js |
| Admission fields, record drawing, PDF writer | src/admission/form.js and pdf.js |
| Full-size house PNGs | assets/wallpapers/ |
| Personalized wallpaper typography | src/journey/wallpaper.js |
| Poster controls, uploads and exports | src/posters/studio.js |
| Text placement and layer controls | src/posters/layers.js |
| Individual editorial designs | src/posters/layouts/ |
| Editorial order and names | src/posters/editions.js |
| Shared editorial typography and colors | src/posters/editorial.js |
| Original 16 layouts and drawing helpers | src/posters/render.js |
| Illustration names, presets and crop logic | src/posters/catalog.js and photo.js |
| Styles | styles/base.css, interface.css, admission.css, journey.css and posters.css |

## Replace one wallpaper

Replace the matching PNG with the same lowercase filename. The original download uses those exact bytes. The personalized export draws the scene at 1440 × 2560 and adds the house and name. The supplied art is 941 × 1672 per house. A larger canvas does not create extra photographic detail. For future replacements, use a portrait PNG near 9:16 and leave dark space in the lower quarter for the text.

- [Gryffindor](assets/wallpapers/gryffindor.png)
- [Slytherin](assets/wallpapers/slytherin.png)
- [Ravenclaw](assets/wallpapers/ravenclaw.png)
- [Hufflepuff](assets/wallpapers/hufflepuff.png)

Artwork loads by feature. Opening the home page does not fetch these PNGs. The editor loads the selected house's room. Keep images on the same origin to allow canvas export.

## Add a poster

1. Start with src/posters/layouts/spine.js. Copy it into the same directory and give its function and export a new name, for example `lantern`.
2. In src/posters/editions.js add `import { lantern } from './layouts/lantern.js';` and insert `{ name: 'Lantern', subtitle: 'A light in the hall', draw: lantern },` in the editions array.
3. Design on the 600 × 900 logical canvas. Use supplied helpers such as `image(x,y,width,height)`, `mask(path,box)`, `credit` and `notes` to preserve photo and text controls. Call `houseMark(x,y,size)` once so the drag target and placement sliders work. Wrap transforms in g.save() and g.restore().
4. The first item in layoutOrder in catalog.js is the default. Each layout uses the room image unless you set a numeric scene from catalog.js. Thumbnails, the selector and both export sizes use the same renderer.
5. Check a long name, a personal photo, the crest controls and both PNG sizes before committing.

## Verification

The optional test suite needs Python 3, Playwright and Chromium. It runs the site locally and checks desktop and mobile navigation, quiz completion, the admission PDF, the source wallpaper, the personalized image, photo upload and both poster exports.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

The browser keeps form entries, quiz answers and portraits in memory for the current session. No account or upload endpoint is used. Keep personal exports out of the public repository.

## Credits

This is an unofficial fan project. Existing artwork and marks from the supplied project remain with their respective owners. The new common-room scenes were generated separately for this edition. The poster compositions are original. Design references included [MUBI's interview with Dawn Baillie](https://mubi.com/en/notebook/posts/movie-poster-of-the-week-dawn-baillie-s-top-ten-favorite-movie-posters) and [Artifiche's Swiss poster history](https://artifiche.com/en/poster-history/the-postmodern-poster/).

Local Latin font files for Bodoni Moda, Barlow Condensed and DM Sans come from Fontsource. Their license files are included in assets/fonts.
