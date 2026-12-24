import { APP_ID_HEADER, DEVICE_UUID_HEADER } from './headers.js';

export const CORS_ORIGINS = ['https://voodgrid.netlify.app', 'https://voogrid.netlify.app'];
export const CORS_METHODS = ['GET', 'POST'];
export const CORS_ALLOWED_HEADERS = ['content-type', APP_ID_HEADER, DEVICE_UUID_HEADER];
