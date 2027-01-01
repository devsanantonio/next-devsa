/**
 * DEVSA FM's editions, in one place (December 2026), read by /fm (its hero, the editions, the JSON-LD).
 *
 * What DEVSA FM is, so the copy stays honest: not a stream that's always on. Each edition premieres live on
 * YouTube once, runs about two and a half hours, and then stays up to play anytime. The site used to call it a
 * "livestream" and its button went to youtube.com/@devsatx/live, which shows whatever is live and otherwise
 * falls back to the latest stream: it never said which you'd get, and the first edition was unreachable from the
 * page. Every link now names an edition.
 *
 * Every edition has its own songs and its own look (Jesse, December 31, 2026): the first two drew downtown in ASCII
 * with Tejano lofi, the third is five illustrated worlds. So words about DEVSA FM as a whole never name a style; an
 * edition's own entry does.
 *
 * Add an edition: one entry at the top, a 1280x720 thumbnail in public/fm/editions/ (YouTube's own, saved as
 * WebP), its premiere time and length from YouTube. `featureUntil` makes a seasonal edition lead until a date
 * and then step aside for the next one down.
 */

export interface FmEdition {
  /** Short key, also the thumbnail's file name and the analytics label. */
  key: string
  name: string
  youtubeId: string
  /** When it premiered, as an instant. */
  premiered: string
  /** Length in seconds, from YouTube. */
  seconds: number
  thumbnail: string
  /** A seasonal edition leads /fm until this instant (exclusive), then the next leads. */
  featureUntil?: string
  /** One line about what's on screen, for the card and the JSON-LD. */
  summary: string
  /** The scenes in /fm's hero while this edition leads, in order, each until its date
      (the last needs none): silent, seamless loops. Each must be one of this edition's own scenes, so what the
      page shows is what the edition plays. Read them through editionScene(). */
  scenes: FmScene[]
  /** The scenes it plays, in order, as its YouTube description lists them: shown on /fm's edition rows. */
  places: string[]
  /** Whose music the edition plays, as its YouTube description credits it. Shown beside the hero's radio. */
  music: { credit: string; href?: string }
}

/**
 * A scene rendered for the site from devsa-fm (scene/<name>.html, optionally with its query), 60 s at 1280x640
 * with the stream's footer bar cropped off, silent, H.264 at CRF 30 and 24 fps; its poster is the frame at 20 s.
 * The 60 s is the scenes' own cycle, so the loop has no seam. The River Walk's river is empty at 0 s and its barges
 * cross from the left, so the site opens every loop at 12 s (a #t=12 media fragment), with a barge in view.
 * Each loop is rendered 61 s and its last 0.75 s cross-faded into its first, so the wrap doesn't jump. The City of San Antonio's line icons (the Tower,
 * the Alamo, downtown) are drawn in, from ~/Downloads/cosa-icons/SVG, as on the stream.
 */
export interface FmScene {
  video: string
  /** Sharper or lighter cuts of the same loop, best first; the browser plays the first it can, else `video`. */
  sources?: { src: string; type: string; media?: string }[]
  poster: string
  /** For screen readers, and the place it shows. */
  label: string
  /** Shows until this instant (exclusive), then the edition's next scene does. */
  until?: string
  /** Fills the hero edge to edge, behind the words, instead of sitting beside them. Its left side must stay calm. */
  wide?: boolean
  /** Seconds into the loop to open on. */
  start?: number
  /** A line for the hero's hook while this scene shows, when it's seasonal; the evergreen edition has none. */
  season?: string
  /** The track this scene is synced to on the stream, when its audio is on the site (public/fm/audio/): the hero's
      play button plays it over the scene. Without it, the button opens the edition on YouTube instead. */
  audio?: { src: string; title: string }
}

/** Newest first. */
export const FM_EDITIONS: FmEdition[] = [
  {
    key: "dream",
    name: "A dream in San Antonio",
    youtubeId: "KSFbdVgFpkA",
    premiered: "2026-12-31T23:33:41Z",
    seconds: 9170,
    thumbnail: "/fm/editions/dream.webp",
    summary: "San Antonio the way you'd dream it: ten songs from Casa Rosa over five animated worlds, from a night boat on the River Walk to the aquifer, lit from inside.",
    scenes: [
      {
        // The edition's opening scene, reframed for the page without its terminal and footer: a 40 s seamless loop,
        // slowed to 0.4 of the video's speed (at full speed it raced behind the words). Drawn at 2560x1440, then cut to
        // 1920 in AV1, and in HEVC for Safari on Macs without AV1; phones get 1280. Made by site-hero.cjs, kept with the
        // edition's working files.
        sources: [
          { src: "/fm/scenes/ribbons-dream.av1.mp4", type: 'video/mp4; codecs="av01.0.08M.10"', media: "(min-width: 768px)" },
          { src: "/fm/scenes/ribbons-dream.hevc.mp4", type: 'video/mp4; codecs="hvc1.2.4.L120.B0"', media: "(min-width: 768px)" },
          { src: "/fm/scenes/ribbons-dream-small.av1.mp4", type: 'video/mp4; codecs="av01.0.05M.10"' },
        ],
        video: "/fm/scenes/ribbons-dream.mp4",
        poster: "/fm/scenes/ribbons-dream.webp",
        label: "Ribbons of pink, gold and teal light sweep across a night sky, with neon flowers blooming off them and a butterfly made of light",
        wide: true,
        start: 0,
      },
    ],
    places: [
      "Ribbons in bloom",
      "The river ride",
      "The folk-art garden",
      "The climb",
      "The aquifer",
    ],
    music: { credit: "Music by Casa Rosa" },
  },
  {
    key: "christmas",
    name: "Christmas in San Antonio",
    youtubeId: "xv0-cxHvQJQ",
    premiered: "2026-12-02T18:46:06Z",
    seconds: 8999,
    thumbnail: "/fm/editions/christmas.webp",
    summary: "La Villita, the Rand, San Fernando and the rest of downtown at Christmas, in ASCII, with Tejano Christmas lofi.",
    scenes: [
      {
        video: "/fm/scenes/tree-christmas.mp4",
        poster: "/fm/scenes/tree-christmas.webp",
        label:
          "The DEVSA Christmas tree from the DEVSA TV desk, drawn in pixels: ten terminal windows stacked into a tree under a gold star, the DEVSA window on top, in falling ASCII snow (xmas-tree.html)",
        until: "2027-01-01T06:00:00Z", // midnight on New Year's Day, Central
      },
      {
        video: "/fm/scenes/finale-new-year.mp4",
        poster: "/fm/scenes/finale-new-year.webp",
        label:
          "The DEVSA TV episode 2 desk graphic: DEVSA's alt logo in white pixels, with pixel fireworks in teal, pink, orange and gold bursting around it and confetti falling (xmas-finale.html)",
      },
    ],
    places: [
      "The DEVSA tree",
      "Movie night at Mission Marquee",
      "The ride downtown",
      "The Express at the Alamodome",
      "Christmas on Houston Street",
      "The Arneson River Theatre",
      "San Fernando's light show",
      "The Alamo Python taco truck",
      "A New Year finale",
    ],
    music: { credit: "Music made with ElevenLabs" },
  },
  {
    key: "night",
    name: "A night in San Antonio",
    youtubeId: "LC8o2UeBCfo",
    premiered: "2026-11-15T01:42:20Z",
    seconds: 8999,
    thumbnail: "/fm/editions/night.webp",
    summary: "The River Walk, Market Square, San Fernando and the rest of downtown at night, in ASCII, with Tejano lofi.",
    scenes: [
      {
        video: "/fm/scenes/riverwalk-night.mp4",
        poster: "/fm/scenes/riverwalk-night.webp",
        label:
          "The River Walk at night, drawn in text characters: a barge carrying a mariachi, Linux San Antonio's penguin and DEVSA's plush agents, with the Tower of the Americas behind (riverwalk.html)",
      },
    ],
    places: [
      "The night bus",
      "Fish under the bridge",
      "The game",
      "The taco truck",
      "A concert at the Rand",
      "Lotería at Market Square",
      "San Fernando Cathedral",
      "The River Walk",
    ],
    music: { credit: "Music by Patrick Robinson", href: "https://www.linkedin.com/in/patrick-robinson-dev/" },
  },
]

/** The scene an edition shows now: the first whose `until` hasn't passed, else its last. */
export function editionScene(e: FmEdition, now = new Date()): FmScene {
  return e.scenes.find((sc) => !sc.until || now < new Date(sc.until)) ?? e.scenes[e.scenes.length - 1]
}

/** The edition that leads: the newest whose feature window is still open (or has none). */
export function featuredEdition(now = new Date()): FmEdition {
  return FM_EDITIONS.find((e) => !e.featureUntil || now < new Date(e.featureUntil)) ?? FM_EDITIONS[0]
}

export const fmWatchUrl = (e: FmEdition) => `https://www.youtube.com/watch?v=${e.youtubeId}`

/** "2h 30m": YouTube reports 8999 s, and nobody wants to read 2h 29m. */
export function fmLength(e: FmEdition) {
  const m = Math.round(e.seconds / 60)
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`
}

/** ISO 8601 duration for JSON-LD, rounded to the minute like fmLength. */
export function fmIsoDuration(e: FmEdition) {
  const m = Math.round(e.seconds / 60)
  return `PT${Math.floor(m / 60)}H${m % 60}M`
}

/** "Dec 2, 2026", in Central time, so an evening premiere isn't dated the next day. */
export function fmPremiereDate(e: FmEdition) {
  return new Date(e.premiered).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" })
}
