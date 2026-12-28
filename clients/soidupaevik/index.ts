import { registerRootComponent } from 'expo';

import './src/tracking/location-task';
import './src/car/car-connection';
import './src/shortcuts/shortcut-handler';
import { setPushToStartListening } from './src/live-activity/push-to-start';
import App from './App';

setPushToStartListening();
registerRootComponent(App);
