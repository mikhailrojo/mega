const { withAppBuildGradle } = require('expo/config-plugins');

const KEYSTORE_PROPERTIES = '.config/omaauto/keystore.properties';
const MARKER = 'omaautoReleaseSigning';

const RELEASE_SIGNING = `
        release {
            def ${MARKER} = new Properties()
            def ${MARKER}File = new File(System.getProperty("user.home"), "${KEYSTORE_PROPERTIES}")
            if (${MARKER}File.exists()) {
                ${MARKER}File.withInputStream { ${MARKER}.load(it) }
                storeFile file(${MARKER}['storeFile'])
                storePassword ${MARKER}['storePassword']
                keyAlias ${MARKER}['keyAlias']
                keyPassword ${MARKER}['keyPassword']
            }
        }`;

const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (gradleConfig) => {
    const contents = gradleConfig.modResults.contents;
    if (contents.includes(MARKER)) {
      return gradleConfig;
    }
    const withSigningConfig = contents.replace(/signingConfigs \{\n/, `signingConfigs {${RELEASE_SIGNING}\n`);
    const withReleaseBuildType = withSigningConfig.replace(
      /(release \{[^}]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release',
    );
    gradleConfig.modResults.contents = withReleaseBuildType;
    return gradleConfig;
  });

module.exports = withReleaseSigning;
