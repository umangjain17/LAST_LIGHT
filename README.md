# Last Light: A Christmas Village

A 3D browser game. A snowy village has lost its Christmas lights, and you bring them back.

**Play:** https://umangjain17.github.io/last-light/

## Objectives
Help three villagers find their lost presents, light their districts and wake the great tree.

## Theme and concept
Christmas: snow, gifts, Santa, reindeer, a village square and a New York inspired district.

## Features and mechanics
- Third-person exploration with a minimap, guide arrow and quick travel
- Gift quests: talk, collect 3 presents, return, and the district lights up
- Snowball Shot: slingshot throws, wind, 3 levels, bonus stars
- Santa's Quiz: 7 questions, 15 seconds each, 5 to win
- Santa's palace with elevators, ski resort, animated Santas, reindeer and taxis
- Live clocks for New York, London, Delhi, Tokyo and Sydney

## Controls
| Action | Desktop | Mobile |
|---|---|---|
| Walk | WASD or arrows | Joystick |
| Talk | E | Talk button |
| Look | Drag, or Q and R | Drag |
| Zoom | Scroll | - |
| Help / Menu | H / Esc | Buttons |

## Tech stack
HTML, CSS, JavaScript (ES modules), Three.js 0.160 from a CDN, Web Audio. No build step.

## Architecture
`src/main.js` runs the game loop and connects the modules.

| Path | Role |
|---|---|
| `index.html`, `css/style.css` | Page and interface |
| `src/config.js` | Shared constants |
| `src/village.js`, `scenery.js`, `city.js` | Village, extra areas, city |
| `src/palace.js`, `ski.js`, `horizon.js` | Palace, ski resort, sky |
| `src/player.js`, `camera.js` | Movement, collision, camera |
| `src/quests.js`, `src/games/` | Quests and mini games |
| `src/ui.js`, `audio.js`, `optimize.js` | HUD, sound, mesh merging |

## Run locally
```
python -m http.server 8000
```
Open http://localhost:8000. An internet connection is needed for Three.js.

## Screenshots
<img width="1917" height="900" alt="village" src="https://github.com/user-attachments/assets/dfdbbd1f-5305-4e40-8ec7-3c9eeb5f40ac" />

<img width="897" height="720" alt="snowball" src="https://github.com/user-attachments/assets/9223d142-7879-46c7-876c-e24bf38835ac" />

<img width="925" height="507" alt="quiz" src="https://github.com/user-attachments/assets/b4176288-b6fd-41d1-8bdb-d13c1a3885dc" />


## Credits and references
- Code generated with Claude (Anthropic), directed and tested by Umang
- [Three.js](https://threejs.org)
- Rye font from Google Fonts; Algerian where installed on the device
- Quiz layout idea referenced from TopBinz

## License
MIT. See `LICENSE`.
