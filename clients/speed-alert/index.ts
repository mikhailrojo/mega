import { registerRootComponent } from 'expo';

import './src/location-task';
import { setForegroundNotificationHandler } from './src/notifications';
import App from './App';

setForegroundNotificationHandler();
registerRootComponent(App);
