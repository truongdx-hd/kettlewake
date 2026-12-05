# kettlewake

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/truongdx-hd/kettlewake/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/truongdx-hd/kettlewake/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Kettlewake** is a space exploration game about a copper kettle that flies on its own steam. The suns of the Saucer Reach are going out. You have sixty days to find the four verses of the Waking Tune, work out where the Pilot Light is hiding, and whistle it awake.

![Under steam past Old Marm](screenshots/1-flight.jpg)

- Water is fuel, for speeding up and for slowing down. Drifting is free but costs days.
- Suns warm the boiler. The Cold between them freezes it.
- Blow the whistle and worlds sing back. The ones that sing a tune are hiding a verse.
- Fourteen worlds hold 28 finds. Many change the next leg: a bigger tank, a second spout, a chart to three more worlds.
- The tune and the Pilot Light's hiding place change every voyage.

W or the mouse makes steam, A and D turn, S brakes, Space whistles, E lands, Tab opens the almanac, M mutes.

`npm test` checks the rules and flies a plain autopilot to the ending from eight different seeds. `node tools/take-screenshots.mjs` takes the screenshots in a real browser.

## Run it

```sh
python3 -m http.server 8080 -d game
# then open http://localhost:8080
```

Fonts: Caprasimo and Alegreya Sans, SIL Open Font License 1.1.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dp5e49tx&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
