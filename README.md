# Shotcaller

Shotcaller is a small, browser-based tactics game. Watch magnets move across a coach's whiteboard, then decide which of the three zones they are attacking. It uses plain HTML, CSS, and JavaScript; there are no libraries or packages to install.

## How to play

Choose a mode from the start screen. Each game has eight rounds, with a short countdown before the first one. Watch the magnets, then answer before the three-second timer runs out. The board reveals the target during the replay.

### Solo

- Tap or click zone A, B, or C on the board, or press `A`, `B`, or `C` on a keyboard.
- A correct answer earns 100 points plus a speed bonus of up to 100 points. A wrong answer or timeout earns no points.
- The Solo Rival Coach uses five kinds of movement trick during the first five rounds: Late Turn, Decoy Turn, Split, Blackout, and Straight. Their order is shuffled. Later rounds favor tricks associated with missed or slower reads from this game.
- Magnet movement speeds up a little after correct answers and slows down a little after wrong answers, within set limits.
- The final screen shows the score, correct answers, round marks, average answer time, and a scouting report based on this game.

### Duel

Two people watch the same round and answer independently. On a keyboard, they share these keys:

| Player | Zone A | Zone B | Zone C |
| --- | --- | --- | --- |
| Player 1 | `A` | `S` | `D` |
| Player 2 | `J` | `K` | `L` |

Each player can lock in one answer per round. The other player cannot see that answer until both answers are revealed during the replay. Both players get the same scoring rule as Solo, and the final screen shows their scores, round marks, and the winner (or a tie).

On a touch screen, each player gets their own row of large A, B, and C buttons. Either player may tap while the other is choosing.

## Run the game

1. Download or open this project folder on your computer.
2. Open `index.html` in a recent web browser. You can double-click the file, or open it from WebStorm and use your browser.
3. Choose Solo or Duel and play. Use the speaker icon in the board's corner to mute or enable the generated sound effects. The board adapts to portrait and landscape screens.

There is no build step, server, or dependency installation required. Keep `style.css`, `game.js`, and the bundled font files alongside `index.html` so the page can load them locally.

## Project files

- `index.html` — page structure and game screens.
- `style.css` — whiteboard appearance and responsive layout.
- `game.js` — rounds, movement, answers, scoring, and sound effects.
- `PermanentMarker-Regular.ttf` and `Permanent_Marker/` — bundled local font files used for the handwritten title style.
- `LICENSE` — MIT license for the project.
- `LICENSE.txt` — existing license for the bundled font; kept separate from the project license.

## Tools

The project was made with JetBrains WebStorm, JetBrains Air, and Junie.

## License

The project is provided under the MIT License; see `LICENSE`. The bundled font has its own license in `LICENSE.txt`.