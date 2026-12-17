/**
 * Device ID sent with every request as `deviceLogId`.
 *
 * anton.app counts logins per device and asks for a CAPTCHA after too many.
 * The web client keeps one ID per browser in localStorage (`deviceLogId`), and
 * the server accepts only IDs of devices it knows. ANTON_DEVICE_ID takes such
 * an ID, copied from a browser; without it the shared built-in ID is used.
 */

/** Built-in device ID, shared by every installation without ANTON_DEVICE_ID. */
export const DEFAULT_DEVICE_ID = 'D-YT8Q-uusgorxroQWveIBP2afCCXK3pYR';

const DEVICE_ID_PATTERN = /^D-[A-Za-z0-9]{4}-[A-Za-z0-9]{27}$/;

export function isDeviceId(value: string): boolean {
  return DEVICE_ID_PATTERN.test(value);
}

export const DEVICE_ID_FORMAT_HINT =
  'must look like D-XXXX-XXXXXXXXXXXXXXXXXXXXXXXXXXX (letters and digits): ' +
  'the deviceLogId value in the localStorage of anton.app in a browser.';

/** The device ID from ANTON_DEVICE_ID, else the built-in one. */
export function loadDeviceId(): string {
  const fromEnv = process.env.ANTON_DEVICE_ID?.trim();
  if (!fromEnv) return DEFAULT_DEVICE_ID;
  if (!isDeviceId(fromEnv)) throw new Error(`ANTON_DEVICE_ID ${DEVICE_ID_FORMAT_HINT}`);
  return fromEnv;
}
