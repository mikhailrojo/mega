import { Controller, Get, Header } from '@nestjs/common';
import { PRIVACY_POLICY_HTML } from './constants/privacy-policy.js';
import { VOOGRID_APP_ID } from '../../apps-registry/apps-registry.constants.js';

const HTML_CONTENT_TYPE = 'text/html; charset=utf-8';
const PRIVACY_CACHE_CONTROL = 'public, max-age=3600';

@Controller(`apps/${VOOGRID_APP_ID}/privacy`)
export class PrivacyController {
  @Get()
  @Header('Content-Type', HTML_CONTENT_TYPE)
  @Header('Cache-Control', PRIVACY_CACHE_CONTROL)
  getPrivacyPolicy(): string {
    return PRIVACY_POLICY_HTML;
  }
}
