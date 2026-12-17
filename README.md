# Mahjong Solitaire

A tile-matching puzzle game for phone and desktop, built with Next.js, React and TypeScript.

- Tap free tiles into a four-slot tray. Matching tiles clear; fill the tray and you try again
- 12 layouts across 6 animated worlds, with normal, hard and super hard levels
- Every board can be cleared. Hard boards are picked by dealing several and test-playing each one
- Shuffle, magnet, hint and undo, earned through daily tasks, win streaks and picture puzzles
- Daily board, awards, profile, three tile sets and a choice of backgrounds
- Music, sound, spoken praise and vibration, all made in code with no audio files
- Progress saved in the browser, moved with a backup code, or kept in an account (optional)
- Keyboard: `H` hint, `U` undo, `S` shuffle, `M` magnet

## Run it

Needs Node.js 22.13 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # rules, layouts, scoring and saving
npm run build    # static site in /out
```

Set your feedback email and links in `lib/config.ts`.

## Switch on sign-in (optional)

Sign-in uses [Supabase](https://supabase.com). Until you set it up, the sign-in buttons stay hidden and everything else works.

1. Create a Supabase project. In its SQL editor, run `supabase/schema.sql` once.
2. Under Authentication, turn on Google, and Facebook or Apple if you want them. Each one asks for an ID and secret from that company's developer site.
3. In the Authentication URL settings, add the address of your site, and `http://localhost:3000` for testing.
4. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never use the secret key here: these values are visible to everyone who opens the game.
5. Add the same values to your host's environment variables, then build again.

## How it is organised

| Path                          | What it holds                                                            |
| ----------------------------- | ------------------------------------------------------------------------ |
| `components/App.tsx`          | Switches between home, game and dialogs                                  |
| `components/`                 | Home, board, tray, flying tiles and boosts; `dialogs/` has every menu    |
| `hooks/`                      | Game, progress and account, each as one hook                             |
| `lib/rules.ts`                | Free tiles, solvable dealing, hints, magnet and difficulty, as pure code |
| `lib/game.ts`                 | Game state and reducer                                                   |
| `lib/progress.ts`             | Rewards, tasks, awards and saving                                        |
| `lib/layouts.ts`, `faces.tsx` | The boards and the tile sets                                             |
| `lib/stage/`                  | Canvas scenery and particles, outside React so frames cost no renders    |
| `lib/cloud.ts`, `supabase/`   | Optional accounts                                                        |

## Credits and license

Based on [Mahjong-Solitaire](https://github.com/bocaletto-luca/Mahjong-Solitaire) by Bocaletto Luca, © 2025. Rewritten in React and extended in December 2026. Released under GPLv3, the same license as the original. See `LICENSE`.
