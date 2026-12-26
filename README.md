<img src="icons/logo.png" width="140" alt="Kingsquare: a chess king in four colours">

# Kingsquare

Classic chess for four. White, Red, Black and Blue share one cross-shaped 14×14 board, and the last king standing wins.

**[Play](https://izarpixgames.github.io/kingsquare/)** (the game is in Italian)

- One to four people on the same screen; bots take the other colours.
- Everyone plays for themselves, clockwise, with the usual pieces, castling and en passant.
- On iPhone and iPad: Safari, Share, Add to Home Screen. It works offline and updates itself.

## What changes with four players

- Checkmate is decided when the mated player's turn comes, so someone else may save them in the meantime.
- If another player's move exposes a king and an attacker moves first, that king can be captured.
- The pieces of an eliminated player turn grey: they no longer move or give check, but they still block squares and can be captured.
- A player with no legal move who is not in check passes. With two players left, it is a draw.
- Pawns promote where the board ends in front of them.

## Code

Plain HTML, CSS and JavaScript in `index.html`, no build step. `node test/rules.js` checks the rules and plays a full game between bots.
