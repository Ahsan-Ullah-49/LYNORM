/**
 * One sign for each service page and most other pages, drawn with blocks. Letters are colors:
 *   # oxide   - blue   o chalk   = dark   * signal   e an eye, it blinks
 * world.ts has 300 blocks on every device, so a sign may use 300 at most.
 */
export type Cell = { x: number; y: number; z: number; c: string };
export type Sign = { w: number; h: number; cells: Cell[] };

const draw = (art: string, deep = (c: string) => (c ? 1 : 1)): Sign => {
  const rows = art
      .trim()
      .split("\n")
      .map((r) => r.trim()),
    cells: Cell[] = [];
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c !== ".") for (let z = 0; z < deep(c); z++) cells.push({ x, y, z: -z, c });
    }),
  );
  return { w: rows[0].length, h: rows.length, cells };
};

const web = draw(`
==================
=*=-=oooooooooooo=
==================
oooooooooooooooooo
o######ooo-------o
o######ooo--##---o
o####ooooo-####--o
oooooooooo-####--o
o***oooooo-------o
o***oooooo-------o
oooooooooooooooooo
o####oo####oo####o
o####oo####oo####o
oooooooooooooooooo`);

const robot = draw(`
........*........
........*........
.......===.......
...ooooooooooo...
..ooooooooooooo..
..o===========o..
*.o===========o.*
**o==ee===ee==o**
**o==ee===ee==o**
**o==ee===ee==o**
*.o===========o.*
..o===-----===o..
..o===========o..
..ooooooooooooo..
...ooooooooooo...`);

const play = draw(`
oooooooooooooooooo
o################o
o#####**#########o
o#####****#######o
o#####******#####o
o#####********###o
o#####******#####o
o#####****#######o
o#####**#########o
oooooooooooooooooo
..................
---.-----.---.----
oo.---.ooooo.--.oo`);

const bars = draw(
  `
.................*...
................***..
...............*****.
..............*******
................***..
................***..
............ooo.***..
............ooo.***..
........---.ooo.***..
........---.ooo.***..
....###.---.ooo.***..
....###.---.ooo.***..
ooo.###.---.ooo.***..
ooo.###.---.ooo.***..
ooo.###.---.ooo.***..`,
  () => 2,
);

const heart = draw(`
..ooooooooooooo..
.ooooooooooooooo.
ooooooooooooooooo
oooo***ooo***oooo
ooo*****o*****ooo
ooo***********ooo
ooo***********ooo
oooo*********oooo
ooooo*******ooooo
oooooo*****oooooo
ooooooo***ooooooo
.ooooooo*ooooooo.
..ooooooooooooo..
...oooo..........
...oo............`);

const code = draw(
  `
.....ooo.....**..ooo.....
....ooo......**...ooo....
...ooo......**.....ooo...
..ooo.......**......ooo..
.ooo.......**........ooo.
ooo........**.........ooo
.ooo......**.........ooo.
..ooo.....**........ooo..
...ooo...**........ooo...
....ooo..**.......ooo....
.....ooo**.......ooo.....`,
  () => 2,
);

const letter = draw(
  `
**-------*-------**
**...............**
-.......ooo.......-
-.......ooo.......-
-......ooooo......-
-......oo.oo......-
-.....ooo.ooo.....-
*.....oo...oo.....*
-.....ooooooo.....-
-....ooooooooo....-
-....ooo...ooo....-
-....oo.....oo....-
-...ooo.....ooo...-
**...............**
**-------*-------**`,
  (c) => (c === "o" ? 2 : 1),
);

/* Signs of the other pages */
const founders = draw(`
...===.........===...
..=====.......=====..
..=ooo=.......=ooo=..
..oeoeo.......oeoeo..
..ooooo.......ooooo..
...ooo.........ooo...
.*****.........-----.
*******.......-------
********.....--------
**.******ooo------.--
**.****..ooo..----.--
oo.****.......----.oo
...****.......----...
...****.......----...`);

const message = draw(`
.ooooooooooooooo....
ooooooooooooooooo...
ooooooooooooooooo...
ooo**ooo**ooo**oo...
ooo**ooo**ooo**oo...
ooooooooooooooooo...
ooooooooooooooooo...
.ooooooooooooooo....
...oooo.............
...ooo...---------..
...oo...-----------.
...o....-----------.
.........---------..
..............---...
...............--...`);

const lock = draw(`
....oooooooo....
...oooooooooo...
..ooo......ooo..
..oo........oo..
..oo........oo..
..oo........oo..
****************
****************
*******==*******
******====******
*******==*******
*******==*******
****************
****************`);

const paper = draw(`
oooooooooooo....
ooooooooooooo...
oo######ooooo--.
ooooooooooooo---
oo#########ooooo
oooooooooooooooo
oo###########ooo
oooooooooooooooo
oo########oooooo
oooooooooooooooo
oo###########ooo
ooooooooooo**ooo
oooooooooo**oooo
ooooo**o**oooooo
oooooo***ooooooo
oooooooooooooooo`);

const back = draw(`
......**..........
.....***..........
....****..........
...************...
..**************..
...**************.
....****.....*****
.....***......****
......**......****
..............****
.............*****
....*************.
....************..
....**********....`);

const lost = draw(`
--...--..*****..--...--
--...--.*******.--...--
--...--.**...**.--...--
--...--.**...**.--...--
--...--.**...**.--...--
-------.**...**.-------
-------.**...**.-------
.....--.**...**......--
.....--.**...**......--
.....--.*******......--
.....--..*****.......--`);

export const SIGNS: Record<string, Sign> = {
  "web-development": web,
  "ai-automation": robot,
  "video-editing": play,
  "digital-marketing": bars,
  "social-media-management": heart,
  "software-development": code,
  "graphic-design": letter,
  founders,
  message,
  lock,
  paper,
  back,
  lost,
};
