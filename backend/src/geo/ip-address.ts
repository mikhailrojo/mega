import { isIP } from 'node:net';
import type { IncomingHttpHeaders } from 'node:http';

const FORWARDED_FOR_HEADER = 'x-forwarded-for';
const REAL_IP_HEADER = 'x-real-ip';
const IPV4_MAPPED_PREFIX = '::ffff:';
const FORWARDED_SEPARATOR = ',';

const getHeaderValue = (headers: IncomingHttpHeaders, name: string): string | undefined => {
  const value = headers[name];
  return Array.isArray(value) ? value.at(0) : value;
};

const getNormalizedIp = (candidate: string | undefined): string | null => {
  const trimmedCandidate = candidate?.trim() ?? '';
  const ip = trimmedCandidate.startsWith(IPV4_MAPPED_PREFIX) ? trimmedCandidate.slice(IPV4_MAPPED_PREFIX.length) : trimmedCandidate;
  return isIP(ip) === 0 ? null : ip;
};

export const getClientIp = (headers: IncomingHttpHeaders, socketIp: string | undefined): string | null =>
  getNormalizedIp(getHeaderValue(headers, FORWARDED_FOR_HEADER)?.split(FORWARDED_SEPARATOR).at(0)) ??
  getNormalizedIp(getHeaderValue(headers, REAL_IP_HEADER)) ??
  getNormalizedIp(socketIp);
