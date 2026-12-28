const fs = require('fs');
const path = require('path');
const { IOSConfig, withDangerousMod, withXcodeProject } = require('expo/config-plugins');

const SOURCE_DIRECTORY = path.join(__dirname, 'app-intents');
const SWIFT_FILE = 'OmaAutoIntents.swift';
const STRINGS_FILE = 'Localizable.xcstrings';
const SHORTCUT_STRINGS_FILE = 'AppShortcuts.xcstrings';
const APP_FILES = [SWIFT_FILE, STRINGS_FILE, SHORTCUT_STRINGS_FILE];
const WIDGET_TARGET = 'ExpoWidgetsTarget';
const CONTROL_SWIFT_FILE = 'StartTripControl.swift';
const CONTROL_STRINGS_FILE = 'Controls.xcstrings';
const WIDGET_INDEX_FILE = 'index.swift';
const LIVE_ACTIVITY_ENTRY = 'WidgetLiveActivity()';
const CONTROL_ENTRY = 'if #available(iOS 18.0, *) {\n      StartTripControl()\n    }';
const KNOWN_REGIONS = ['ru', 'et', 'fi'];
const STRING_CATALOG_TYPE = 'text.json.xcstrings';

const STRING_CATALOG_EXTENSION = '.xcstrings"';

const setStringCatalogTypes = (project) => {
  const fileReferences = project.pbxFileReferenceSection();
  Object.values(fileReferences)
    .filter((fileReference) => typeof fileReference === 'object' && String(fileReference.path).endsWith(STRING_CATALOG_EXTENSION))
    .forEach((fileReference) => {
      fileReference.lastKnownFileType = STRING_CATALOG_TYPE;
    });
};

const withIntentFilesCopied = (config) =>
  withDangerousMod(config, [
    'ios',
    (modConfig) => {
      const targetDirectory = path.join(modConfig.modRequest.platformProjectRoot, modConfig.modRequest.projectName);
      APP_FILES.forEach((fileName) => fs.copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(targetDirectory, fileName)));
      return modConfig;
    },
  ]);

const setControlFilesWritten = (platformProjectRoot) => {
  const widgetDirectory = path.join(platformProjectRoot, WIDGET_TARGET);
  [CONTROL_SWIFT_FILE, CONTROL_STRINGS_FILE].forEach((fileName) => fs.copyFileSync(path.join(SOURCE_DIRECTORY, fileName), path.join(widgetDirectory, fileName)));
  const indexPath = path.join(widgetDirectory, WIDGET_INDEX_FILE);
  const indexSource = fs.readFileSync(indexPath, 'utf8');
  if (!indexSource.includes('StartTripControl()')) {
    fs.writeFileSync(indexPath, indexSource.replace(LIVE_ACTIVITY_ENTRY, `${CONTROL_ENTRY}\n    ${LIVE_ACTIVITY_ENTRY}`));
  }
};

const withControlLinked = (project, platformProjectRoot) => {
  const widgetTarget = project.pbxTargetByName(WIDGET_TARGET);
  if (!widgetTarget) {
    throw new Error(`with-app-intents: target ${WIDGET_TARGET} not found`);
  }
  const targetUuid = project.findTargetKey(WIDGET_TARGET);
  setControlFilesWritten(platformProjectRoot);
  if (!project.hasFile(CONTROL_SWIFT_FILE)) {
    IOSConfig.XcodeUtils.addBuildSourceFileToGroup({ filepath: CONTROL_SWIFT_FILE, groupName: WIDGET_TARGET, project, targetUuid });
  }
  if (!project.buildPhase('Resources', targetUuid)) {
    project.addBuildPhase([], 'PBXResourcesBuildPhase', 'Resources', targetUuid);
  }
  if (!project.hasFile(CONTROL_STRINGS_FILE)) {
    IOSConfig.XcodeUtils.addResourceFileToGroup({ filepath: CONTROL_STRINGS_FILE, groupName: WIDGET_TARGET, project, isBuildFile: true, targetUuid });
  }
};

const withIntentFilesLinked = (config) =>
  withXcodeProject(config, (xcodeConfig) => {
    const project = xcodeConfig.modResults;
    const groupName = xcodeConfig.modRequest.projectName;
    APP_FILES.forEach((fileName) => {
      const filepath = `${groupName}/${fileName}`;
      if (project.hasFile(filepath)) {
        return;
      }
      if (fileName.endsWith('.swift')) {
        IOSConfig.XcodeUtils.addBuildSourceFileToGroup({ filepath, groupName, project });
        return;
      }
      IOSConfig.XcodeUtils.addResourceFileToGroup({ filepath, groupName, project, isBuildFile: true });
    });
    KNOWN_REGIONS.forEach((region) => project.addKnownRegion(region));
    withControlLinked(project, xcodeConfig.modRequest.platformProjectRoot);
    setStringCatalogTypes(project);
    return xcodeConfig;
  });

module.exports = (config) => withIntentFilesLinked(withIntentFilesCopied(config));
