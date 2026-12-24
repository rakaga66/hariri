<!-- Written by tools/skill.mjs. Change the source, not this file -->
# Films in Hariri

Videos written as code, and finished clips turned into code.

In this file: Your first film · Scenes and time · Your own video · Following a voice · One film, many versions · Motion graphics · Checking before you export · Starting from a finished clip · What a film cannot do

A film is a video you write in the same language as your pages. Every picture is worked out from its own frame number, so the same code always gives the same video, and changing one word changes one word.

You need [ffmpeg](https://ffmpeg.org) and Chrome or Edge on your computer. Hariri finds them by itself. Nothing is sent to the internet.

## Your first film

```sh
hariri new my-film --from film
cd my-film
hariri film play
```

The page plays the film as you write it, and follows every save. It is for looking and may be a little late with a heavy clip on a busy computer. The exported file is made frame by frame, so nothing in it is late.

```hariri
theme
  brand #1f6f54
  paper #f4f3ee
  ink #16191b

motion settle
  from shift 0 80px opacity 0
  to shift 0 opacity 1

film lamp(name text = "Cedar desk lamp", price text = "240 SAR")
  size 1080 1920
  fps 30

  scene 2s pad 8
    h1 name size 3.6rem lead 1.15

  scene 2500ms dissolve 300ms pad 8
    h2 name size 2.4rem lead 1.2
    text price size 4rem weight 700 color brand play settle 500ms ease soft after 200ms
```

`play` opens a preview: space plays, the arrow keys move one frame, and saving the file updates the picture. When it looks right:

```sh
hariri film check
hariri film export
```

The video is written to `films/lamp.mp4`.

## Scenes and time

Scenes follow each other. The number after `scene` is its length. Inside a scene, time starts at zero:

| Word | What it does |
|---|---|
| `after 200ms` | The element appears at this moment |
| `until 1500ms` | It leaves at this moment |
| `play motion 500ms` | Moves once, from the moment it appears |
| `enter rise`, `exit fade` | Moves as it arrives and as it leaves |
| `clock` | Seconds since the scene began, for your own sums |
| `ending(4f)` | Four frames before the scene ends |
| `6f` | Six frames. Use it anywhere a time goes |

Time can be calculated: `after (300ms * i)`. `clock` is read in the scene itself, so give it to a view as a value: `Counter(clock)`.

How a scene arrives:

| Word | What it does |
|---|---|
| nothing | A plain cut |
| `dissolve 6f` | Melts out of the scene before it |
| `via push 7f up` | Pushes it away: `up`, `down`, `left` or `right`, after the time |
| `via blinds 6f` | Opens in strips |
| `via blocks 6f` | Opens in squares |

`clock` starts with the arrival, so a number that counts is already moving while the scene comes in. To wait for it, start later: `max(clock - 0.3, 0)`.

`over` holds what stays on top of every scene, such as a logo. It is drawn above them wherever you write it.

```hariri
film count
  size 1080 1920
  fps 30
  over
    small "example.com" pin bottom 60px size 34px
  scene 2s bg paper
    text "{(clock * 50).round}" size 12rem weight 700
  scene 2s via push 7f bg brand
    for word, i in ["Fast", "Quiet", "Yours"]
      text word size 6rem weight 700 color paper after (200ms * i)
```

## Your own video

```hariri part
scene dissolve 200ms
  footage "footage/talk.mp4" from 1s to 4s zoom 1 1.08
  captions 4
```

| Word | What it does |
|---|---|
| `from 1s to 4s` | The part to use. A scene with no length takes the length of its footage |
| `speed 1.5` | Faster or slower |
| `zoom 1 1.08` | Moves in slowly. Your picture stays sharp |
| `aim .5 .3` | The point that stays in view when the shape is different, and the point the zoom goes to |
| `volume .4`, `mute` | Its sound |
| `words "footage/talk.json"` | The time of each word, for `captions` and for safe cuts |
| `place 40px 80px width 600px` | A smaller window instead of the whole picture |

A video keeps the look it was filmed with. You change its colour only by writing so: `bright contrast saturate gray hue tint curve`. To make sure nobody does it by mistake, list your files under `keepLook` in `hariri.json`.

## Following a voice

Write the voice once and give each scene the words that are said in it. The film then takes its times from the voice:

```hariri part
film story
  size 1080 1920
  fps 30
  voice "sound/voice.wav" words "sound/words.json"

  scene says "the first computer bug"
    for w in said()
      text w.text after w.at
  scene says "was a real moth" via push 7f
    h1 "MOTH" after moment("moth")
```

`words.json` is what Whisper and similar programs write: `[{"word": "the", "start": 0.2, "end": 0.35}]`, in seconds. Hariri does not listen to the voice. It reads this file.

If a word is missing from a scene, or is written differently, the compiler shows you the word (F021). If a cut lands inside a word, it says which one (F006).

`sound "sound/hit.wav" at 1.2s volume .6` adds an effect. `duck .3` on a sound lowers it while the voice speaks. `loudness -14` sets the level of the whole film.

## One film, many versions

What goes between the brackets after the name of a film can be given when you export it:

```sh
hariri film export lamp --set name="Walnut lamp" --set price="310 SAR"
hariri film export lamp --with walnut.json --out films/walnut.mp4
hariri film export lamp --theme night
```

`--set`, `--with` and `--theme` work with `play`, `check`, `frame` and `sheet` too. The name of the theme is added to the name of the file: `films/lamp-night.mp4`.

A theme is a set of colours. The first has no name, and the others change what they need:

```hariri part
theme
  brand #1f6f54
  paper #f4f3ee
  ink #16191b

theme night
  brand #d9a441
  paper #15181a
  ink #f1efe8
```

## Motion graphics

`hariri new my-story --from story` gives you a seven second story film with a kit of ready parts in `kit.hariri`: a big word with light behind it, words that open out of a block, a frame that finds something in the picture, a wall of light bulbs, a network of dots, torn and turned pictures. They are written in Hariri, so open the file and change them.

Sizes: one `rem` is the short side of the picture divided by 24, so in a film of 1080 by 1920 it is 45px, and `size 6rem` is 270px. Written this way, the film keeps its look when you change `size`. `px` is a real pixel of the video. A step, as in `pad 4`, is a quarter of a `rem`.

To put something at the edge of the picture, write `pin`, once for each edge: `pin bottom 90px pin start 60px`. For the middle of that edge add `hcenter`: `pin bottom 90px hcenter`.

Some words made for this:

| Word | What it does |
|---|---|
| `backdrop invert 1` | Changes what is behind the element. Also `blur`, `gray`, `shift`, `split` |
| `blend screen` | Mixes with what is behind. Also `add multiply overlay difference darken` |
| `blurred 40px blend add` | On a copy of a word behind the word: light around the letters. `Big` in the kit does it |
| `pattern dots 9px 2px` | Dots or lines over an area |
| `crop 0 50% 0 0` | Hides part of the element |
| `feather 80px` | Fades its edges |
| `turn 20 -10` | Tilts it away from the viewer |
| `fit (700px)` | Makes a line smaller when it is wider than this |
| `noise(i, 3)` | A number from 0 to 1 that looks random and never changes |

## Checking before you export

| Command | What it looks at |
|---|---|
| `hariri film check` | The code, the lengths, missing files, cuts inside a word and sounds that stop too early. It takes a moment |
| `hariri film check --text` | The same, then it draws every frame and warns about words that leave the picture, go too fast to read, break in the middle, or have something drawn over them |
| `hariri film sheet` | One page with twelve pictures of the film. `--count 24` for more |
| `hariri film frame lamp 1.5s 40f` | Pictures of these moments |
| `hariri film export` | Writes the video, then warns about black frames, more than three flashes in a second, and sound that is too loud |

Make your own rules in `hariri.json`. A warning then becomes an error, and the command says it failed:

```json
{
  "film": {
    "safeArea": [60, 220, 140, 420],
    "readFrames": 8,
    "noBlack": true,
    "noFlashing": true,
    "longestStill": 2,
    "wholeWords": true,
    "quietCuts": true,
    "longestSound": 3,
    "keepLook": ["footage/me.mp4"]
  }
}
```

| Rule | What it asks for |
|---|---|
| `safeArea` | Words stay this many pixels away from the left, top, right and bottom. Passing outside for a moment, as when they slide in, is fine |
| `readFrames` | Words stay for this many frames or more |
| `noBlack` | No black first picture, and no black frames between two pictures, however many |
| `noFlashing` | No more than three flashes in one second |
| `longestStill` | Something moves at least this often, in seconds |
| `wholeWords`, `quietCuts` | The sound of a clip or of a voice never stops inside a word, or while the voice is still going. A picture may change while the voice goes on |
| `longestSound` | No effect is heard for longer than this, in seconds |
| `keepLook` | The colours of these files are never changed. `*` stands for any name. A layer over them, such as a box behind words, is allowed |

## Starting from a finished clip

```sh
hariri read clip.mp4 my-version
cd my-version
hariri film play mine
```

`read` measures the clip frame by frame and writes a project with two films:

* `copy` is the clip itself, cut into its scenes. Delete a scene, move it, or put another picture in it.
* `mine` has the same timing, changes, camera moves, colours and places of words, empty for your own.

The colours are a `theme` at the top of the file, so one change reaches every scene. `READ.md` has a table of all the scenes, and the `read` folder has three pictures of each one and the numbers of every frame.

It is arithmetic on the pixels. No model is used and nothing leaves your computer, so the same clip always gives the same numbers. What it cannot tell you: what the words say, the name of the font, what is spoken, and what was under the words. A fade to black or white is written as a scene of one plain colour between two dissolves. When a measure does not add up, it writes "not sure" and leaves it to your eye.

When your version is ready, see how close it is:

```sh
hariri compare clip.mp4 films/mine.mp4
```

Use it on clips you own or may use.

## What a film cannot do

Coming from an editing program, this is what you will find:

| What you are used to | Here |
|---|---|
| Cuts, speed, zoom, windows, layers, dissolves, pushes | The same, to the frame |
| Keyframes and easing curves | `motion` and `ease curve`, with the four numbers other programs show |
| Words one by one with the voice, captions | The same, from a file with the time of each word. Hariri does not listen to the voice itself |
| Blending modes, blur, inverted areas, grain, lines | The same |
| Glow, echoes, torn pictures, glitches | Built from copies of the layer, as in `kit.hariri`. Close to a plug-in, not the same pixels |
| Saturation, hue, tint | The formulas of the web. The numbers of another program give a slightly different colour |
| Volume, fades, lowering under the voice, loudness | The same |
| Removing silences from a recording | Do it before, or cut by hand with `from` and `to` |
| Motion blur, tracking, green screen, a 3D camera, plug-ins | Not here |

* It cannot read stores, the visitor, the network, the time or a random number (S024). Give it values as inputs.
* HDR video has to be changed to normal colours before you use it.
* `play` shows the film as your computer can draw it and may skip frames. The exported file has every frame.
