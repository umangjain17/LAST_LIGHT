# Last Light: A Christmas Village

A 3D browser game. A snowy village has lost its Christmas lights, and you bring them back.

**Play:** https://umangjain17.github.io/LAST_LIGHT/

## Project overview
Last Light is a third-person 3D exploration game that runs in the browser, on desktop and mobile. You walk through a dark, snowy village, help its villagers and watch each district light up as you succeed.

## Objectives
Help three villagers find their lost presents, light their districts and wake the great tree.

## Theme and concept
Christmas: snow, gifts, Santa, reindeer, a village square and a New York inspired district.

## How to play
1. Press **Explore Village**.
2. Follow the gold arrow to a villager and accept the quest.
3. Collect the 3 lost presents, then return to the villager.
4. The district lights up. Repeat for all three villagers.
5. With all three districts lit, the great tree wakes.

Snowball Shot and Santa's Quiz, opened from the menu, are an optional second way to light districts.

- **Snowball Shot:** drag back and release. Land 3 hits in 5 throws.
- **Santa's Quiz:** answer 5 of 7 questions, with 15 seconds for each.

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

## System architecture
The game runs entirely in the browser, with no server or database. `index.html` loads `src/main.js`, which runs the game loop and connects the modules for the world, player, camera, quests, mini games and interface. Three.js draws the 3D scene and HTML elements draw the interface.

## Project structure
```
LAST_LIGHT/
├── index.html          Page and interface
├── css/style.css       Styling
├── src/
│   ├── main.js         Game loop
│   ├── config.js       Shared constants
│   ├── village.js      Village
│   ├── scenery.js      Extra areas
│   ├── city.js         City district
│   ├── palace.js       Santa's palace
│   ├── ski.js          Ski resort
│   ├── horizon.js      Sky
│   ├── player.js       Movement and collision
│   ├── camera.js       Camera
│   ├── quests.js       Villager quests
│   ├── ui.js           HUD
│   ├── audio.js        Sound
│   ├── optimize.js     Mesh merging
│   └── games/          Snowball Shot, Santa's Quiz, shared screen
├── LICENSE
└── README.md
```

## Installation and setup
You need a modern browser, Git, Python 3 and an internet connection (Three.js loads from a CDN).
```
git clone https://github.com/umangjain17/LAST_LIGHT.git
cd LAST_LIGHT
python -m http.server 8000
```
Open http://localhost:8000. There is nothing to install or build.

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
