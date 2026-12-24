import { describe, expect, it } from 'vitest';
import { getClientIp } from './ip-address.js';

describe('getClientIp', () => {
  it('takes the first address from x-forwarded-for', () => {
    expect(getClientIp({ 'x-forwarded-for': '84.50.1.2, 10.0.0.1' }, '10.0.0.1')).toBe('84.50.1.2');
  });

  it('falls back to x-real-ip and then the socket address', () => {
    expect(getClientIp({ 'x-real-ip': '84.50.1.3' }, undefined)).toBe('84.50.1.3');
    expect(getClientIp({}, '::ffff:84.50.1.4')).toBe('84.50.1.4');
  });

  it('ignores values that are not IP addresses', () => {
    expect(getClientIp({ 'x-forwarded-for': 'unknown' }, undefined)).toBeNull();
  });
});
