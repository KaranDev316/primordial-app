# Credits and licenses

The code is under the MIT license (`LICENSE`). The game text, figures, badges, icons and screenshots are under Creative Commons Attribution 4.0 (`LICENSE-CONTENT`), to the extent copyright applies to AI-generated pictures. To give credit, name "Primordial by Kushal Raj Roy and contributors" and link to this repository. The items below that belong to others keep their own licenses.

- **three.js r128** (3D engine), MIT License. Copy: `Primordial/Web/LICENSE-three.txt`.
- **Baloo 2** and **Nunito** fonts, SIL Open Font License 1.1. Copies: `Primordial/Web/fonts/OFL-*.txt`.
- **Science content** based on Marco Fondi, *Bioinformatics of Genome Evolution: From Ancestral to Modern Metabolism*, Firenze University Press, 2011 (ISBN 978-88-6655-045-7). The game paraphrases ideas from the book; it does not reproduce its text or figures.
- Further sources are listed in the game under Field guide > Sources.
- **Music and sound effects** are synthesized by the game itself (`Primordial/Web/js/audio.js`).
- Game design, code and art: Kushal Raj Roy.

## Pictures

The figures and badges in `Primordial/Web/assets/images/` were made with an AI image generator and supplied by the project owner. The transduction figure was later retouched to remove mitochondria and other compartments that bacteria don't have; the first version is kept in `docs/media/find-the-mistake.jpg` for the puzzle in the README. The CRISPR figure was retouched to remove a strand of DNA that ran from one bacterium into the next, and the lysogeny figure to remove two round compartments in the cell wall. In the research station figure, only the lab was generated; the family tree and the spots in the dishes were drawn by code. Known mistakes in each figure are listed in `FIGS` in `js/content.js` and shown in the game.

The story pictures (`cast_*.webp` and `ch*_*.webp`) were also made with an AI image generator and supplied by the project owner. They were cropped, resized and cleaned up. In several pictures the round nuclei were turned into soft clouds, because bacteria have no nucleus. The "died out" picture of Chapter 1 was darkened by hand, and one of Grudge's scars was removed in two Chapter 2 pictures, because it looked like a face. The floating food was removed from the Chapter 1 background, because the game draws it, and the bubbles from two Chapter 3 pictures, because the oxygen makers arrive later. The 3D cells, phages, giants, plants and landscapes are drawn by code in `Primordial/Web/js/life.js` and `world.js`.
