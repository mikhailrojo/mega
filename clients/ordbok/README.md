# Ordbok client

Expo / React Native app, appId `ordbok`. On first launch it downloads the Swedish base and the chosen translation language from R2 (`https://audio.sonastik.app/ordbok/`) and then works offline. When new packs are uploaded, the app picks them up on the next launch. Events and feedback go to the megabackend (`EXPO_PUBLIC_API_URL`).

## Dictionary packs

`data/build_dictionary.py` downloads Lexin and SALDO into `data/sources/` and writes the base and one pack per language into `data/out/`. The search tests read the packs from `data/out`.

```bash
python3 -I data/build_dictionary.py data/sources data/out
```

Upload the packs to the `ordbok/packs/` prefix of the R2 bucket with `cache-control: public, max-age=31536000, immutable`, then `manifest.json` to `ordbok/manifest.json` with `cache-control: no-cache`. File names carry a hash, so old packs can stay.

## Run

```bash
yarn install
yarn ios
yarn android
yarn test
yarn lint
yarn typecheck
```

## Audio

The play button shows up only when `EXPO_PUBLIC_AUDIO_BASE_URL` is set. Files are expected at `<base>/<word>.mp3`, named like in `lexin_ljud.zip`.

## Release

```bash
npx eas-cli@latest init
npx eas-cli@latest update:configure
yarn release:ios
yarn release:android
```

Fill `submit.production` in `eas.json` with App Store Connect and Google Play credentials before the first submit.
