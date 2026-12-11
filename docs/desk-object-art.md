# Desk object artwork

The 40 keepsakes and the Visitor Badge use the same art in play and in the
unlisted Content Library. The Art board there places Professional, Cartoon,
and Pencil Drawn side by side. No artwork affects item IDs, odds, unlocks,
inventory, or existing saves.

## Changing an illustration

`dist/desk-art/objects/` contains four transparent WebP sheets per desk style.
Each cell is 176 × 176 px; the first three sheets have four columns and three
rows, and the last has three columns and two rows. Its last cell is empty.
`dist/keepsake-illustrations.mjs` lists the item IDs in row order and defines
the crop used by the desk and library. Keep that ordering stable when updating a
sheet. Leave padding in every cell and check it on both charcoal and light paper
at small size, not just in a full-size preview.

The studio pass used generated cutouts: tactile used-office props for
Professional, inked cel art for Cartoon, and graphite plus colored-pencil
hatching for Pencil Drawn. Individual cells were visually reviewed and cropped
before the sheets were packed for the browser.
