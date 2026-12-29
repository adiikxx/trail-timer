# Trail timer

A Pomodoro focus timer you can sink into. While you work, a small hiker walks a long trail through a 3D miniature landscape. When the focus time is over, the hiker goes into a hut and rests by the fire, and so do you.

It runs in the browser on Windows and Mac, works offline, and needs no account and no installation.

**[Play it in your browser](https://adiikxx.github.io/trail-timer/)**, or download it below. After the first visit the page opens faster and also works without internet. A new version arrives by itself.

![The hiker and the dog in an autumn valley, with a steam train on a viaduct behind them](docs/pictures/v6-walk.jpg)

## Start walking

1. Download [`trail-timer.html`](../../releases/latest/download/trail-timer.html), the newest version.
2. Open it with a double click in a current version of Chrome, Edge, Safari or Firefox.
3. Write down what the hike is for, and press Start.

It is a single file, so you can keep it on your desktop or on a USB stick.

## What it does

- **Focus and breaks.** 50 minutes of focus, 10 minutes of break and 3 rounds by default. All three can be changed under Session.
- **One long journey.** Nine regions, from a snowy valley and a sea coast to cherry orchards, red rock and the northern lights. You continue where you stopped last time.
- **Your own hiker.** Choose female or male, the skin tone and the hair. Every region hides one small thing to find, such as a scarf, a feather or a walking stick, and the hiker can wear it.
- **Your own dog.** Choose a Bernese, a Labrador, a golden retriever, a border collie, a husky or a terrier, a coat, and a scarf, a harness or a collar in your colour. Give the dog a name, and the trail uses it.
- **Real breaks.** The hiker rests in a house with a fire, the dog and a hot drink: tea, cocoa or coffee. Every region has its own house and its own room, and a souvenir from every region you visited stands on the shelf. A soft light helps you breathe slowly.
- **A goal for every hike.** You name it before you set off, and it stays with you on the way.
- **Sticky notes.** Tasks and thoughts have a place at the bottom left, in handwriting, with bullet points, tick boxes, bold, italic and a highlighter. Their colour suits the region you are in, such as blue in the snow or pink under the cherry trees, and you can pick another one for each note. The key N catches a thought while you walk and keeps it for the break. A switch under Session turns the notes on or off.
- **A trail journal.** Every finished focus round becomes a postcard of the place you reached. A look back shows the last week, without scores or streaks.
- **Life along the way.** Other hikers, groups, riders, carriages and sleighs pass by or walk with you for a while. Some sit down at your campfire, and now and then a rider offers a lift. The trail runs past wheat fields, streams, windmills and a lighthouse, a steam train crosses a far viaduct, and weather and daylight change.
- **A living camera.** It sways, looks around, dives into the fields and turns to the people you meet. A switch under Session keeps it still.
- **Cinematic mode.** A wide picture with black bars, film shots, reflections in the water, light beams between the trees and softer shadows. It steps down by itself when the computer gets slow.
- **Lofi music.** The app writes and plays its own lofi: mellow piano, warm guitar, soft drums and a little vinyl crackle. Every song is new and lasts about three minutes, and every region has its own mood. It uses no samples and no recordings, and like the rest of the app it is under the MIT licence, so you can use it in your videos.
- **Sound.** Steps, wind, water, birds and the fire are made live in the browser. There are no audio files. A mixer sets how loud each part is.
- **A calm screen.** The controls fade away while you work, and the clock shows only the minutes until the last one begins.
- **Take it along.** Save your journey, journal, hiker, dog and notes to a file, and load it on another computer.
- **A first walk while it loads.** The loading screen is a small paper landscape at sunrise, in the colours of the region you are in. The hiker and the dog are already on their way.
- **Your real sky, if you like.** A switch under Session matches the light in the scene to the time of day where you are.

| Sticky notes in the colour of the place | A train at night |
| --- | --- |
| ![A blue note in the snow, a sea green one at the coast, a pink one under cherry trees and a lilac one on the moor](docs/pictures/v9-notes.jpg) | ![A lit train on a viaduct above a snowy valley](docs/pictures/v6-train.jpg) |

![A Bernese, a Labrador with a grey muzzle, a golden retriever, a blue merle collie, a husky and a terrier walk beside the hiker](docs/pictures/v11-dogs.jpg)

| Your dog, in the Hiker panel |
| --- |
| ![The hiker with a black Labrador in an orange harness, and the panel with breeds, coats and colours](docs/pictures/v11-dog.jpg) |

![A steam train leaves a stone gallery and crosses a viaduct in the snow, while the hiker gets a lift from a rider](docs/pictures/v12-train.jpg)

| Company at the campfire | A lift from a rider |
| --- | --- |
| ![Two hikers and the dog at a campfire under cherry trees](docs/pictures/v6-fire.jpg) | ![The hiker behind a rider on a brown horse](docs/pictures/v6-lift.jpg) |

| Your hiker and the things they found | Cinematic mode |
| --- | --- |
| ![The panel with skin tone, hair and nine finds](docs/pictures/v5-hiker.jpg) | ![A wide film picture with black bars](docs/pictures/v5-cinema.jpg) |

| The loading screen, in the colours of four regions |
| --- |
| ![A hiker and a dog walk through a paper landscape at sunrise, in teal, pink, gold and blue](docs/pictures/v8-loading.jpg) |

| Arriving in Blossom Vale | A break on Fjord Road | Souvenirs over the fire |
| --- | --- | --- |
| ![A half-timbered house at night](docs/pictures/v4-hut.jpg) | ![A painted wooden room with a fire](docs/pictures/v4-room.jpg) | ![A half-timbered room with small souvenirs on the shelf](docs/pictures/v6-shelf.jpg) |

## Controls

| Key | What it does |
| --- | --- |
| Space | Start, pause or resume |
| F | Full screen |
| C | Cinematic mode on or off |
| N | Catch a thought on a sticky note |
| Ctrl or Cmd with B, I or U | Bold, italic or underlined, inside a note |
| Esc | Close a panel, or leave a text field |
| Left and right arrows | Move by one minute, when the trail bar is selected |
| Page up and page down | Move by five minutes, when the trail bar is selected |
| Home and End | Jump to the start or the end, when the trail bar is selected |

You can also drag the small trail bar under the clock, like the bar of a video.

## Graphics

The timer needs WebGL 2. It picks a quality level by itself and lowers it when the computer gets slow. You can set Low, Medium, High or Ultra yourself under Session. Ultra gives every view the rich light of cinematic mode and denser grass, without the black bars and film shots. Ultra and cinematic mode need the most power, so a computer with a separate graphics card shows them best.

Ultra and cinematic mode also have these effects:

- **Surfaces.** Stones in the path and drifts in the snow have real depth (parallax occlusion mapping), with normal maps, roughness maps and procedural noise on wood, stone, plaster, wool and fur. Corners get soft shade from ambient occlusion.
- **Light.** The sun shines through leaves, skin and snow (translucency and subsurface scattering), edges catch a fine rim light, and rays fall between the trees.
- **Water.** Lakes and rivers show a true mirror image. Rain, footsteps, paws and fish make rings that spread and meet.
- **Air.** Fog lies in banks over the ground, smoke and steam have volume and shade, and hot air shimmers over fires, chimneys and the canyon.
- **Camera.** Riders, trains and quick camera moves get a short motion blur, each object on its own, while the hiker stays sharp. Lamps, windows and flames glow at night.

With reduced motion switched on in the system, the motion blur and the shimmer stay off.

![A red barn between autumn trees in evening fog, on the Ultra level](docs/pictures/v10-barn.jpg)

| Rain rings in the puddles | Evening above the clouds |
| --- | --- |
| ![The hiker and the dog walk past puddles with rings from the rain](docs/pictures/v10-rain.jpg) | ![A tent and a campfire on a summit above a sea of clouds](docs/pictures/v10-fire.jpg) |

## Privacy

Your settings, hiker, dog, goals, notes, journey and journal stay in your own browser. The timer has no server and no tracking, and the offline file sends nothing anywhere. The online page comes from GitHub Pages and loads nothing from other places. This also means that two computers, or two browsers, each keep their own journey. To move it, open Journey, save it to a file and load that file on the other computer. The file holds your notes and postcards, so share it only with people who may read them.

## Versions

Every version is kept as a ready file and as source code.

| Version | Ready file | Source code | What changed |
| --- | --- | --- | --- |
| 12 | [trail-timer.html](releases/version-12/trail-timer.html) | tag `v12.0.0` | Original lofi music, trains that leave a real tunnel, and more natural movements |
| 11 | [trail-timer.html](releases/version-11/trail-timer.html) | tag `v11.0.0` | Your own dog, with a name, and the full rate of fast screens on Ultra |
| 10 | [trail-timer.html](releases/version-10/trail-timer.html) | tag `v10.0.0` | New effects on the Ultra level |
| 9 | [trail-timer.html](releases/version-9/trail-timer.html) | tag `v9.0.0` | Notes in the colours of each region |
| 8 | [trail-timer.html](releases/version-8/trail-timer.html) | tag `v8.0.0` | The loading screen |
| 7 | [trail-timer.html](releases/version-7/trail-timer.html) | tag `v7.0.0` | The Ultra graphics level |
| 6 | [trail-timer.html](releases/version-6/trail-timer.html) | tag `v6.0.0` | Sticky notes, a steam train, company at the fire, lifts, and a journey you can take along |
| 5 | [trail-timer.html](releases/version-5/trail-timer.html) | tag `v5.0.0` | Your own hiker, nine finds, cinematic mode and new clocks |
| 4 | [trail-timer.html](releases/version-4/trail-timer.html) | tag `v4.0.0` | The living camera, fields and streams, houses and rooms for every region |
| 3 | [trail-timer.html](releases/version-3/trail-timer.html) | tag `v3.0.0` | The journey, hut breaks, goals, the journal and the dog |
| 2 | [trail-timer.html](releases/version-2/trail-timer.html) | tag `v2.0.0` | Glass controls, a realistic hiker, company on the trail |
| 1 | [trail-timer.html](releases/version-1/trail-timer.html) | tag `v1.0.0` | The first walk, with three trails |

The [changelog](CHANGELOG.md) has the details, and the commit of each version shows every changed line.

| Version 1 | Version 2 | Version 3 | Version 4 | Version 5 | Version 6 |
| --- | --- | --- | --- | --- | --- |
| ![Version 1](docs/pictures/v1-walk.jpg) | ![Version 2](docs/pictures/v2-walk.jpg) | ![Version 3](docs/pictures/v3-start.jpg) | ![Version 4](docs/pictures/v4-walk.jpg) | ![Version 5](docs/pictures/v5-walk.jpg) | ![Version 6](docs/pictures/v6-walk.jpg) |

## Work on the code

The code is plain JavaScript with [three.js](https://threejs.org), so nothing has to be installed. Open `src/index.html` in a browser to run it.

To check the timer logic (needs Node.js):

```sh
node src/timer.test.js
```

To build the single offline file and the online folder (needs Python 3):

```sh
python3 src/build.py
```

This writes `trail-timer.html` and an `online` folder next to `src`. The online folder loads three.js from a public CDN and can go on any static web host.

The newest version in `releases` goes online by itself after every push to `main`. For the online page, `src/page/build.py` splits the single file into parts that the browser keeps:

```sh
python3 src/page/build.py trail-timer.html site
```

| Part of `src` | What it holds |
| --- | --- |
| `app.js`, `index.html` | Controls, panels, saving |
| `timer.js`, `journey.js`, `journal.js` | Focus rounds, the way through the regions, postcards |
| `notes.js`, `week.js`, `pack.js` | Sticky notes, the look back, saving and loading a file |
| `world.js`, `regions.js`, `flora.js`, `houses.js` | Landscape, regions, plants, houses |
| `rail.js`, `tracks.js` | The viaduct and the train, footprints |
| `rich.js`, `water.js` | The Ultra surfaces, the ripples and the mirror images |
| `scene.js`, `room.js`, `decor.js`, `shelf.js`, `post.js`, `materials.js` | Weather, events, the rooms, souvenirs, lens and light |
| `director.js` | The camera |
| `body.js`, `rig.js`, `motion.js`, `sculpt.js` | The hiker and how they move |
| `kit.js` | The choices for the hiker and the nine finds |
| `breeds.js` | The six dogs: their shapes, ears, coats and colours |
| `traffic.js`, `horse.js`, `vehicles.js`, `dog.js` | Everyone else on the trail |
| `glass.js`, `sound.js`, `sun.js` | Glass controls, sound, the real sky |
| `lofi.js` | The instruments and the song writer for the music |
| `loader/` | Draws the landscape of the loading screen and writes it into `index.html` |
| `page/` | The online page that opens faster and works offline, and its picture for link previews |

## Licence

You can use, change and share this project under the [MIT licence](LICENSE). The timer includes three.js under its own MIT licence, and the fonts Caveat, Dancing Script (changed and renamed) and the digits of Big Shoulders Display under the SIL Open Font License. The texts are in [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
