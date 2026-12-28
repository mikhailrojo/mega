import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getIsIgnoringBatteryOptimizations, getManufacturer, setBatterySettingsOpened } from '../../modules/android-trip';
import { getIsTileAdded, getIsTileRequestSupported, getRequestedTileAdded } from '../../modules/shortcut-intents';
import { getBatteryVendor } from '../android/battery-vendor';
import { SettingsRow } from '../components/settings-rows';
import { useStrings } from '../i18n/strings-context';

const ACTIVE_APP_STATE = 'active';

export const AndroidRecordingRows = () => {
  const strings = useStrings();
  const [isTileAdded, setIsTileAdded] = useState(getIsTileAdded);
  const [isBatteryFree, setIsBatteryFree] = useState(getIsIgnoringBatteryOptimizations);
  const [isTileHowToShown, setIsTileHowToShown] = useState(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === ACTIVE_APP_STATE) {
        setIsTileAdded(getIsTileAdded());
        setIsBatteryFree(getIsIgnoringBatteryOptimizations());
      }
    });
    return () => subscription.remove();
  }, []);

  const addTile = async () => {
    if (!getIsTileRequestSupported()) {
      setIsTileHowToShown(true);
      return;
    }
    setIsTileAdded(await getRequestedTileAdded(strings.startTrip));
  };

  return (
    <>
      <SettingsRow
        label={strings.tileTitle}
        subtitle={isTileHowToShown ? strings.tileHowTo : strings.tileSubtitle}
        value={isTileAdded ? strings.settingOnChecked : strings.tileAdd}
        tone={isTileAdded ? 'muted' : 'accent'}
        {...(isTileAdded ? {} : { onPress: () => void addTile() })}
      />
      <SettingsRow
        label={strings.batteryTitle}
        subtitle={strings.batteryHints[getBatteryVendor(getManufacturer())]}
        value={isBatteryFree ? strings.settingOnChecked : strings.settingOff}
        tone={isBatteryFree ? 'muted' : 'accent'}
        onPress={setBatterySettingsOpened}
      />
    </>
  );
};
