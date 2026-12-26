<img src="public/icons/logo.png" width="140" alt="Kingsquare: a chess king in four colours">

# Kingsquare

Classic chess for four. White, Red, Black and Blue share one cross-shaped 14×14 board, and the last king standing wins.

**[Play](https://kingsquare.nicoferretti-2.workers.dev)** (the game is in Italian)

- One to four people; bots take the other colours.
- On one screen, or online with a personal link for each player. The links stay the same for the next games.
- A practice game against bots lets you take moves back.
- Everyone plays for themselves, clockwise, with the usual pieces, castling and en passant.
- On iPhone and iPad: Safari, Share, Add to Home Screen. It updates itself, and games on one screen also work offline.

## What changes with four players

- Checkmate is decided when the mated player's turn comes, so someone else may save them in the meantime.
- If another player's move exposes a king and an attacker moves first, that king can be captured.
- The pieces of an eliminated player turn grey: they no longer move or give check, but they still block squares and can be captured.
- A player with no legal move who is not in check passes. With two players left, it is a draw.
- Pawns promote where the board ends in front of them.

## Code

The game is a single page, `public/index.html`: plain HTML, CSS and JavaScript. Open it in a browser and it runs.

Online games run on a small Cloudflare Worker, `server/index.js`, with one Durable Object per game. It checks every move with the same engine, copied from the page at build time.

```
npm test          # rules, then a full game between bots
npm run dev       # local site and server
npm run deploy    # tests, then publish to Cloudflare
```
