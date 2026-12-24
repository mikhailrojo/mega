import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AppsRegistryService } from '../../apps-registry/apps-registry.service.js';
import { APP_ID_HEADER, DEVICE_UUID_HEADER } from '../constants/headers.js';
import { ErrorCode } from '../constants/error-codes.js';
import { getAppAccessError } from './app-access.js';
import { APP_SCOPE_METADATA_KEY } from './app-scope.decorator.js';

const getHeader = (request: Request, name: string): string | undefined => {
  const value = request.headers[name];
  return Array.isArray(value) ? value.at(0) : value;
};

@Injectable()
export class AppIdGuard implements CanActivate {
  constructor(
    private readonly appsRegistryService: AppsRegistryService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const accessError = getAppAccessError({
      headerAppId: getHeader(request, APP_ID_HEADER),
      scopeAppId: this.reflector.getAllAndOverride<string | undefined>(
        APP_SCOPE_METADATA_KEY,
        [context.getHandler(), context.getClass()],
      ),
      deviceUuid: getHeader(request, DEVICE_UUID_HEADER),
      registeredAppIds: this.appsRegistryService.getAppIds(),
    });
    if (accessError === ErrorCode.DEVICE_UUID_MISSING) {
      throw new BadRequestException(accessError);
    }
    if (accessError) {
      throw new ForbiddenException(accessError);
    }
    return true;
  }
}
