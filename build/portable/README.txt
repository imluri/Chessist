Chessist portable for Windows x64

Getting started

1. Extract the entire ZIP to a persistent folder you can write to, such as
   Documents\Chessist Portable. Do not launch Chessist.exe from inside the ZIP.
2. Run Chessist.exe. No installer, Node.js, or Bun installation is needed.
3. On first launch, Chessist downloads Stockfish. An internet connection is
   required for this initial download. Watch the Setup tab for progress.
4. Use Setup's Browser extension instructions to load the bundled extension.
   Keep the whole extracted folder together, including resources and the
   chessist-portable.json marker beside Chessist.exe.

Your data

Settings, Stockfish, and the Electron profile are stored in the data folder
beside Chessist.exe. They are separate from an installed Chessist's settings.
Keep this data folder when moving or updating the app. The portable folder
must stay writable. Run only one Chessist copy at a time.

Updating

About > Updates checks for new releases and opens the release page. Portable
builds use manual ZIP updates and do not run the Windows installer.

1. Close Chessist completely before updating.
2. Back up your data folder.
3. Extract the new portable ZIP into the same app folder and replace app files.
   Keep the existing data folder; do not delete it.
4. Start Chessist again and refresh your chess tabs after the extension reloads.

Keep the app folder at the same path so the browser can find the extension.
If you move or rename the folder, remove the old extension entry and load the
extension again from the new location using Setup. Browser extension
registration is per browser/profile and does not travel with the data folder.
