/**
 * Unit tests for the device ID sent with every request.
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { DEFAULT_DEVICE_ID, isDeviceId, loadDeviceId } from '../../src/device-id.js';

const envBefore = process.env['ANTON_DEVICE_ID'];

beforeEach(() => {
  delete process.env['ANTON_DEVICE_ID'];
});

afterEach(() => {
  if (envBefore === undefined) delete process.env['ANTON_DEVICE_ID'];
  else process.env['ANTON_DEVICE_ID'] = envBefore;
});

describe('isDeviceId', () => {
  it('accepts only the format of the web client', () => {
    expect(isDeviceId(DEFAULT_DEVICE_ID)).toBe(true);
    expect(isDeviceId('D-YT8Q-short')).toBe(false);
    expect(isDeviceId('X-YT8Q-uusgorxroQWveIBP2afCCXK3pYR')).toBe(false);
  });
});

describe('loadDeviceId', () => {
  it('uses the built-in ID without ANTON_DEVICE_ID', () => {
    expect(loadDeviceId()).toBe(DEFAULT_DEVICE_ID);
  });

  it('treats an empty ANTON_DEVICE_ID as unset', () => {
    process.env['ANTON_DEVICE_ID'] = '  ';
    expect(loadDeviceId()).toBe(DEFAULT_DEVICE_ID);
  });

  it('uses ANTON_DEVICE_ID without surrounding spaces', () => {
    process.env['ANTON_DEVICE_ID'] = ' D-Abcd-012345678901234567890123456 ';
    expect(loadDeviceId()).toBe('D-Abcd-012345678901234567890123456');
  });

  it('rejects ANTON_DEVICE_ID in another format', () => {
    process.env['ANTON_DEVICE_ID'] = 'D-123';
    expect(() => loadDeviceId()).toThrow('ANTON_DEVICE_ID must look like');
  });
});
