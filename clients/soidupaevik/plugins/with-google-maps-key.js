const { existsSync, readFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');
const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

const KEY_FILE = '.config/omaauto/google-maps-key.txt';
const KEY_META_DATA = 'com.google.android.geo.API_KEY';

const withGoogleMapsKey = (config) =>
  withAndroidManifest(config, (manifestConfig) => {
    const keyPath = join(homedir(), KEY_FILE);
    if (!existsSync(keyPath)) {
      return manifestConfig;
    }
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(manifestConfig.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(mainApplication, KEY_META_DATA, readFileSync(keyPath, 'utf8').trim());
    return manifestConfig;
  });

module.exports = withGoogleMapsKey;
