# Roll For Init: The Office Dungeon

A solo browser game inspired by [Earlio’s office-printer d20](https://www.tiktok.com/@earlioessen/video/7717426151261490463). The writing, art, and additional incidents are original to this project.

Pick one of six office incidents and roll a d20. Each face has its own authored opening, for **120 distinct starting paths**. Then make three choices. Your rolls and your Fix, Heat, and Credit scores determine one of six endings. The spoiler-free logbook is stored in your browser.

## Run it

No framework or dependency install. From this directory:

```sh
python3 -m http.server 8000 --directory dist
node --test
```

Open `http://localhost:8000` after starting the server. The game source is in `dist/`; that directory is also ready for any static web host.

- `dist/tickets.mjs`: opening tables and scene writing
- `dist/engine.mjs`: pure game rules
- `dist/game.mjs`: browser interface, rolls, and logbook
- `dist/index.html` and `dist/style.css`: page, original vector art, and responsive styles

Nothing is sent to a server when you play. Your logbook is browser-local.
