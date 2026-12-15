# LIMCO app shell

This branch is published by GitHub Pages. It holds one thing: the empty shell of LIMCO's own phone app, in the folder `app/`.

The shell contains no page of the app, no rides, no client data and no keys. It only knows how to ask LIMCO's own script for them,
and only for a phone that was given the private link. Without that link the page shows a screen that asks for it.

- `app/index.html`: the shell (asks for the private link once, then loads the app from the script)
- `app/sw.js`: keeps the shell on the phone so the app opens at once
- `app/manifest.webmanifest`, icons: what makes it installable as an app on Android
- `app/fonts/`: the app's fonts (SIL Open Font License, see `app/fonts/LICENSE.txt`)

The site's own assets (video, 3D model) live on the `main` branch and are not part of this one.
