# LYNORM website design

How the site looks and moves, and why. The values live in `src/styles/tokens.css`.

## 1. Three concepts

| | A. The True Field | B. The Bench | C. The Miter |
| --- | --- | --- | --- |
| Comes from | The name. A *norma* is the square that proves a corner is true | How the team works | The 45 degree joint in the mark |
| Idea | A field of loose blocks sits slightly out of square. As you scroll it is trued, and the same blocks become a website, a workflow and a film timeline | One object moves along a workbench and each station adds a cut | Every screen is two halves meeting on a 45 degree seam |
| 3D | One field of satin blocks that rearranges itself | A bench, tools, one part | Two large slabs opening and closing |
| Signature | Your pointer is the square: blocks near it turn true | The object finished at the end | The seam closing on each project |
| Phone | Fewer blocks, same story, scene above the text | Bench turned vertical | Seam runs top to bottom |
| Risk | Reading order over a busy scene. Solved by giving text its own ground | Detailed models, heavy files | Feels like a slideshow |
| LYNORM only (30) | 28 | 15 | 23 |
| Clear and usable (25) | 22 | 20 | 18 |
| Smooth on phones (20) | 18 | 11 | 17 |
| Memorable (15) | 13 | 11 | 11 |
| Buildable (10) | 9 | 4 | 8 |
| **Total** | **90** | **61** | **77** |

**Chosen: A, The True Field.** It cannot belong to another agency, because it acts out what the name means. It is also the lightest: one block shape drawn many times, with no model files to download. The brand kit already has a "Wedge field" render, so the world matches what LYNORM has published.

From C we borrow the 45 degree wipe between pages.

It answers the concern about the guidelines' story: the mark does not open and close through the page. It appears once, at the end, when everything is square.

## 2. Scroll story, home page

| Part | 3D scene | Page |
| --- | --- | --- |
| Opening | Loose field, each block a little off. Blocks near the pointer turn true, rise and warm to Signal. A press sends a ring through the field | "Make your business hard to ignore." and two buttons. Centered below 1080 px |
| Leaving the opening | The whole field settles flat and square | Founder record on three 3D plates, numbers count from zero each time they come into view |
| Build | No 3D. The live sites carry the scene, and the frame opens like a page being turned | Web development, with two real client sites at desktop and phone size |
| Automate | No 3D. A chat beside a workflow of connected boxes. The scroll lights one box after another | AI automation, pinned while the steps play |
| Create | Blocks grow in place as film rows above and below the picture, with a two-row sound wave under them | Video editing, with sound on request |
| Middle of the page | A block wall behind the process that lies still until the pointer brings its blocks out, two block people at one desk beside the team, a small block question mark beside the questions | Process, team, questions. Services, projects and reviews stay plain, so the eye can rest |
| Close | Field returns, square and calm. Stem drops, foot slides, wedge sets, then the three parts open a little under the pointer and return | "Don't hesitate. Talk to us any time." |

## 3. Color and themes

| Tone | Story theme (default) | Light theme |
| --- | --- | --- |
| Deep | Lacquer ground, Chalk text | Plaster ground, Lacquer text |
| Oxide | Oxide ground, Chalk text | Chalk ground, Lacquer text |
| Plaster | Plaster ground, Lacquer text | same |
| Chalk | Chalk ground, Lacquer text | same |
| Wine | Always Oxide with Chalk text. AI, projects, team | same |
| Lacquer | Always dark: AI section, footer | same |

Two home page sections do not follow the theme. "Our services" uses the `flip` tone, the opposite of the chosen theme. "From first message to final files" uses `lacquer`, dark in both.

**Home page rhythm:** maroon, chalk, maroon, plaster, orange, plaster, maroon, chalk, oxide, plaster, maroon. A stepped edge joins two colors.

Outside the services section, Signal is for the main button, the wedge and small live marks. Signal buttons use Lacquer text.

## 4. Type and layout

Archivo, one variable file. Headings use width 125 and weight 800. Text uses width 100, weight 400 to 600. Sizes and spacing are in `src/styles/tokens.css` and `src/styles/base.css`.

Shape rules: square corners, 4 px on controls, and a 45 degree cut only on things you can open. Lists are lists, not boxes.

## 5. Motion spec

**Movement word: set.** Things travel, meet their place and stop. No bounce.

| Curve | Value | Use |
| --- | --- | --- |
| `set` | `cubic-bezier(.76, 0, .12, 1)` | Travel, wipes, scene changes |
| `drop` | `cubic-bezier(.16, .84, .24, 1)` | Things entering, headings |
| `touch` | `cubic-bezier(.3, .7, .2, 1)` | Hover, press, controls |

| Time | Value |
| --- | --- |
| Quick | 180 ms |
| Move | 420 ms |
| Scene | 900 ms |

**Stagger:** heading lines 80 ms, list rows 60 ms with at most six in turn.

**Entrances differ by role**

| Content | Entrance |
| --- | --- |
| Headings | Lines rise from behind a straight edge |
| Images and video | Uncovered along a 45 degree edge |
| Lists | The divider draws first, then the row text sets |
| Paragraphs | Already there. Reading never waits |

**Page change:** sheets with a 45 degree edge cross the screen. While they cover it, the LYNORM logo is put together from its pieces, and it repeats if the next page takes longer.

**Pointer:** custom arrow drawn as a CSS cursor, so it has no delay. A small square follows it, and opens to frame whatever can be clicked. Project previews add a word such as "View". Touch screens and keyboards do not get it.

**Hover, by role**

| Item | Hover |
| --- | --- |
| Main button | A wedge fills it along 45 degrees and the label rolls |
| Text link | Underline is set from the left |
| Project | The corner is cut at 45 degrees and shows the open mark |
| Service row | A color comes down over the row with a slanted edge, maroon in the dark theme and white in the light one, and the picture beside the list changes |
| Menu word | The word rolls over to its orange copy |
| Footer name | Letters near the pointer shrink |

Every hover also works with keyboard focus and has a visible touch version.

**Header:** full width and clear at the top of a page. Once the page moves it gathers on a smaller plate of liquid glass with two corners cut at 45 degrees: the links keep their places, the logo and the buttons come in. The rim bends what passes behind it (Chromium only, other browsers show blurred glass). The plate is light over light sections and dark over dark ones, and the page you are on gets an orange mark, so the words stay readable over anything. The header and the WhatsApp button leave while you scroll down, return as soon as the page stands still, and stay while you scroll up.

**At rest:** the opening field breathes slightly. Norm looks around the left edge with both hands on it, as if the screen had a wall there. He takes the place where he covers the least text and steps back so first letters stay readable. He hides while the page scrolls and leaves the end of the page to the name in the footer.

**How Norm moves:** `src/three/norm-pose.ts` holds every pose and act as plain numbers, and `src/three/norm.ts` puts them on springs, part by part, so nothing starts or stops at once. The eyes lead, the head follows and the hat comes last. At the wall he looks around, drums his fingers, pushes his hat straight, knocks on the glass, falls asleep, slips and points at the page. In the panel he thinks, talks, listens and waves. His look never changes. Without a graphics card the same moves play from three sheets of pictures (`public/norm/base.webp`, then `acts.webp` and `seat.webp` when the page is quiet).

**Norm's panel:** it rolls down from the top, where he sits. Six questions, one field, nothing else. Numbers, email and the three buttons (WhatsApp, Form, Email) appear when someone asks for them or when he does not know the answer.

**Service openings:** each page opens with a scene that shows the work itself. Web: one page taken apart into its plan, design, words and buttons, and scrolling puts it together. AI: a ball of small wedges that takes in a message word by word, shows what it understood and sends out the finished job. Video: one long film runs under the words and makes a loop beside them. Its frames play real clips, with the steps of the work between them, scrolling speeds it up and it can be pulled by hand. Marketing: four bands of folded paper, one for each place people come from, that run together into the button. Social media: a turning cube of posts. Software: a board of connected parts, website, payment, packing, stock, invoice and report, with an order running through the wires. Graphic design: letters with points to pull. The openings of blocks they had before stay in the code. `src/content/heroes.ts` switches a page back with one word.

**Services page:** the opening has its own scene, seven towers on plain ground, one for each service. The names under the title light their towers, and scrolling closes the seven into one block. Each lead service fills the screen, and the next one climbs over it while its picture opens along 45 degrees. A scene taller than the screen is read to its end before it is covered. The other four are doors: one is open, and a moving mouse, a tap or the keyboard opens another. Under "Start with the problem", the chosen line becomes a colored block that plugs into its answer, and the new color crosses the old one along 45 degrees. Reduced motion shows plain sections.

**Service pages:** the openings before the scenes above were signs, built from the same blocks: a browser, a robot, a play button, rising bars, a heart, code brackets, a letter in a frame. The signs are drawn as text in `src/three/signs.ts`, 300 blocks at most. Without 3D the same drawing shows as a flat SVG, so it is never cropped. The words never stand on the sign. Each page then has something to use: real sites, a workflow, a film, a search or ad that becomes a message, a week to approve, a spreadsheet that becomes a system, a mark that changes on everything. Sub-services stand in a row that moves sideways with the scroll, in four flat colors with one 45 degree corner. The steps are a stair that rises. Questions, then a full-width door in the color of the next service. Pictures are shown whole, with the cut that fits the frame.

**Other pages:** Work opens with a slanted wall of project blocks in columns that pass each other. Nothing comes out by itself: the block under the mouse, or the one a finger taps, turns to the visitor with its name, and a press opens the project. Refunds prints its rules in short on a receipt. About is a light page with a dark, round framed picture of floating connectors that the pointer pushes apart, after Lusion's opening. The two founder cards are posters: the person is cut out, stands in front of the first name and rises over the edge, with two flat prints of the same outline behind. The layers move apart with the mouse and the letters jump where it passes. The two designs before them stay in the code (`founderCards` in `src/content/about.ts`: "posters", "pair" or "rows"). Contact, Privacy, Terms and the 404 page each have a small game of their own. Questions stacks a question mark block by block.

**Service pictures** exist in a tall, a wide and (for the lead three) a square cut. Use the cut that fits the frame, so the subject is never cut off.

**Reviews:** cards on the chalk ground, all with one layout. They are tinted glass in turn: white, sky and maroon, and the quote marks behind them are already blurred, so no live blur is needed (the founder asked for glass here, and only here). Each has small gold stars and the quote mark, the client's words in a quiet weight, then photo, name, flag and source. One card stands in front, its neighbours are smaller and lighter. The row moves every 6 seconds, rests under the pointer, and can be dragged or moved with the arrows and the marks. Only words a client wrote go on a card. Large faint quote marks stand behind the section and drift a little with the scroll. Below the cards, client logos run in an endless loop straight on the ground, with soft ends. They rise behind a slanted edge each time the row comes into view, like the color in the list of services, and no logo shows twice at a time. The stop button of the reviews stops them too, and with reduced motion they stand still.

**Phone:** 45% of the blocks, no shadows, 1.5 pixel ratio at most, smoothed touch scrolling. Services become a deck of cards that stack while you scroll.

**Phone and tablet layout, below 1080 px:** words and buttons are centered. A section reads words, picture, buttons, in that order. On phones the main buttons are as wide as the page. Marks at the end of a row stay at the edge. Form labels, legal text and chat bubbles start at the left, because they are read or filled in line by line. All of it is in `src/styles/small.css`, so desktop is never touched.

**Reduced motion:** finished still scenes, no smooth scroll, no wipe, short color changes stay.

**No 3D available:** a still image rendered from the same scene.

## 6. Limits

Main content in 2.5 s on a mid-range phone, layout shift under 0.1, under 200 KB of JavaScript before the 3D loads. The 3D draws only while it is visible.
