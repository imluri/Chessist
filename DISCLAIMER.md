# Disclaimer

Last updated: November 29, 2026.

## Purpose and affiliation

Chessist is an independent project for chess study, engine experimentation, and
testing browser integrations in environments where those activities are permitted.
It is not affiliated with, endorsed by, or approved by Chess.com or Lichess.

## Fair play and platform rules

**Use Chessist only where the platform permits the engine assistance and any
automation you enable.** Availability of a feature does not establish permission
to use it on a website.

- **Chess.com:** engine assistance is prohibited in ongoing games against other
  players, including Daily Chess. Its Fair Play guidance distinguishes games
  against computers and bots; that exception should not be treated as blanket
  permission for every form of browser automation. Read the official
  [Chess.com Fair Play guidance](https://support.chess.com/en/articles/8568369-what-do-i-need-to-know-about-fair-play-on-chess-com).
- **Lichess:** engine assistance is prohibited in real-time games against other
  players, whether rated or casual. Programmatic moves through its website
  interface are prohibited even against the Lichess AI. Its official APIs have
  separate rules; Chessist's browser-driven input is not the Lichess Bot API.
  Read the official [Lichess Fair Play policy](https://lichess.org/page/fair-play).

Educational intent, an opponent's consent, or acknowledgement of a warning does
not by itself override platform rules. Chessist's notices are informational; the
presence or absence of a notice does not certify that a particular use is allowed.
Check the current rules before use, as platforms may change their policies.

## User responsibility

You are responsible for your use of the software, the settings you enable, and
compliance with applicable laws, platform terms, and event rules. Misuse may lead
to account restrictions or closure and other platform enforcement. Chessist's
authors and contributors do not control those decisions or guarantee continued
access to any third-party service.

## Permissions and operational risks

The extension reads supported chess pages and communicates with the desktop app.
Its Chromium build requests browser debugging permissions used to send input to
tabs. Review the extension's permissions before enabling it.

Engine evaluations, board detection, and automated input can be inaccurate,
delayed, interrupted, or unsuccessful. Automated input may produce an unintended
move. Browser changes and software failures can affect compatibility. Stockfish
can consume substantial CPU and memory, affecting responsiveness, temperature,
and battery life. Monitor resource use and disable features when necessary.

## Local data and diagnostics

Board positions are sent to the local service and Stockfish for analysis. Update
checks and Stockfish downloads contact GitHub. Local analysis does not mean the
app or the websites it interacts with operate entirely offline.

Optional diagnostics record troubleshooting events and may slightly increase
latency. Exporting diagnostics creates a file you can choose to share; review it
before posting it publicly. Back up important settings before updates. Portable
users should preserve the adjacent `data` folder when replacing app files.

## Warranty and liability

To the extent permitted by applicable law, Chessist is provided **as is** and
**as available**, without warranties of any kind, including implied warranties of
merchantability, fitness for a particular purpose, or non-infringement. There is
no guarantee of accuracy, reliability, security, or uninterrupted operation.

To the extent permitted by applicable law, the authors and contributors are not
liable for losses or damages arising from use of, or inability to use, Chessist,
including account penalties, incorrect moves, lost data, or interrupted service.
Nothing in this document excludes rights or liabilities that applicable law does
not allow to be excluded.

## Third-party rights

Third-party software, services, and assets remain subject to their respective
licenses, notices, and terms. This disclaimer does not replace those obligations,
grant permission from a third party, or change the software's applicable license.
