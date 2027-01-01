# Shotcaller

Shotcaller is a small, browser-based tactics game. Call which of the three zones magnets are attacking while they move across a coach's whiteboard. It uses plain HTML, CSS, and JavaScript; there are no libraries or packages to install.

## How to play

Choose a mode from the start screen, or open **How to Play** for four still picture cards: The Goal, Call Early, Spot the Fake, and Controls. Solo has eight rounds; Duel has five rounds using the difficulty from Solo rounds 1, 3, 4, 6, and 7. Both modes have a short countdown before the first round. Call a zone any time while the magnets move or during the 1.5 seconds after they vanish. Each player gets one locked call per round, and the board reveals the target during a quick replay.

### Solo

- Tap or click zone A, B, or C on the board, or press `A`, `B`, or `C` on a keyboard.
- The call value starts at 200 points, falls to 50 as the magnets vanish, then reaches 0 over the next 1.5 seconds. A correct call earns that value, multiplied by your streak: one correct call gives x1, two in a row give x1.5, and three or more give x2.
- A wrong call loses 100 points (or the remaining score if it is lower); your score never goes below zero. No call earns 0 and resets the streak.
- After a Solo call, the play pauses briefly, then quickly finishes and reveals the target. An incorrect call causes a small board shake; streaks get a larger celebration and rising synthesized sounds build tension during movement.
- Solo round 1 is always Straight and shows two brief hints. Late Turn, Decoy Turn, Split, and Blackout are shuffled into rounds 2–5; the Rival Coach records each call and shares a true timing finding before round 6.
- A wrong call explains the real play, such as a late turn, a decoy split, a blackout, or a straight route.
- In rounds 6–8, simple counts favor tricks that caused misses or slower calls. Early callers may see turns after their usual call time; players who mostly wait or miss calls see Straight plays more often. A trick never appears three rounds in a row, and turns still leave at least 0.4 seconds of visible movement.
- Magnet movement speeds up a little after correct answers and slows down a little after wrong answers, within set limits.
- The final screen shows the score, correct answers, round marks, average answer time, and a scouting report based only on this game: calling style, best read, biggest weakness, slowest zone, and one tip.
- After a Solo match, the score and scouting report always appear first. If a positive score qualifies for the top ten, choose **Enter your initials** to save three letters using the keyboard or on-screen alphabet; saved scores remain in this browser when local storage is available.
- Use the **Leaderboard** button on the start screen to view the saved scores. The start screen alternates the sample play and leaderboard after 20 seconds without input; press a key or tap to return to the menu.
- The How to Play cards return to the menu with **Play**. If left open without input, they return to the menu after 60 seconds.

### Duel

Two people watch five rounds and answer independently. The difficulty steps match Solo rounds 1, 3, 4, 6, and 7, and turns start appearing from Duel round 3. On a keyboard, players share these keys:

| Player | Zone A | Zone B | Zone C |
| --- | --- | --- | --- |
| Player 1 | `A` | `S` | `D` |
| Player 2 | `J` | `K` | `L` |

Each player can lock in one answer per round; the screen only says “Locked in” and does not show the choice. The play continues until both players have called or the call window ends, then both choices are revealed together. Each player gets the same call-value, penalty, and streak scoring as Solo, and the final screen shows their scores, round marks, and the winner (or a tie).

On a touch screen, each player gets their own row of large A, B, and C buttons. Either player may tap while the other is choosing.

## Run the game

1. Download or open this project folder on your computer.
2. Open `index.html` in a recent web browser. You can double-click the file, or open it from WebStorm and use your browser.
3. Choose Solo or Duel and play. Use the speaker icon in the board's corner to mute or enable the generated sound effects. The board adapts to portrait and landscape screens.

There is no build step, server, or dependency installation required. Keep `style.css`, `game.js`, and the bundled font files alongside `index.html` so the page can load them locally.

## Booth controls

- Results, initials entry, and the Get Ready countdown return to the start screen after 20 seconds without input. The match data is cleared, but saved leaderboard scores remain.
- Staff can press `Ctrl+Shift+L` and confirm on screen to clear the leaderboard for this browser.
- The game uses local files and browser storage only. It makes no internet requests after the page and its local files have loaded; if browser storage is blocked, play continues with scores held in memory for the current page session.

## Project files

- `index.html` — page structure and game screens.
- `style.css` — whiteboard appearance and responsive layout.
- `game.js` — rounds, movement, answers, scoring, and sound effects.
- `Permanent_Marker/PermanentMarker-Regular.ttf` — the local handwritten font used by the game.
- `Permanent_Marker/FONT-LICENSE.txt` — Apache License 2.0 for the bundled font only.
- `LICENSE` — MIT License for the Shotcaller project, copyright Ezeh Donald, 2026.

## Tools

The project was made with JetBrains WebStorm, JetBrains Air, and Junie.

## License

Shotcaller’s code and project files are provided under the MIT License in `LICENSE`. The bundled Permanent Marker font is separately provided under the Apache License 2.0; see `Permanent_Marker/FONT-LICENSE.txt`.