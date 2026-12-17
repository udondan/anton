/**
 * Low-level HTTP client for the unofficial anton.app API.
 *
 * All knowledge here is derived from reverse-engineering and community
 * research (antonLib Python library, frontend bundle analysis).
 * The API is undocumented and may change without notice.
 */

import axios, { type AxiosRequestConfig } from 'axios';
import { latestPerLevel, projectOf } from './analysis.js';
import { DEVICE_ID_FORMAT_HINT, isDeviceId, loadDeviceId } from './device-id.js';
import type {
  AntonEvent,
  FinishLevelEvent,
  GroupInfo,
  GroupMember,
  LessonContent,
  LevelReviewReport,
  Plan,
  PinnedBlock,
  PlanSummary,
  Session,
} from './types.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Device ID sent with every request, loaded on the first one (see device-id.ts). */
let deviceLogId: string | undefined;

function currentDeviceLogId(): string {
  deviceLogId ??= loadDeviceId();
  return deviceLogId;
}

/**
 * Send the given device ID with all following requests, in place of
 * ANTON_DEVICE_ID or the built-in one.
 */
export function setDeviceLogId(id: string): void {
  if (!isDeviceId(id)) {
    throw new Error(`deviceId ${DEVICE_ID_FORMAT_HINT}`);
  }
  deviceLogId = id;
}

const REQUEST_TIMEOUT_MS = 30_000;

/** Headers that mimic the official Chrome-based web client */
const BASE_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  Accept: '*/*',
  Origin: 'https://anton.app',
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.5735.91 Safari/537.36',
  'Accept-Language': 'de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7',
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * POST wrapper for the d-/f-/b-apis-db.anton.app endpoints (defReq pattern
 * from antonLib).  Merges boilerplate fields every endpoint expects.
 */
async function defReq<T>(
  url: string,
  serverPath: string,
  params: Record<string, unknown>,
  authToken: string,
): Promise<T> {
  const body: Record<string, unknown> = {
    deviceLogId: currentDeviceLogId(),
    isDebug: false,
    useAuthToken: true,
    authToken,
    path: serverPath,
    params,
  };

  const cfg: AxiosRequestConfig = { headers: BASE_HEADERS, timeout: REQUEST_TIMEOUT_MS };
  const response = await axios.post<T>(url, body, cfg);
  assertOk(response.data);
  return response.data;
}

/**
 * POST to the pllsCall endpoints ({a-f}-apis-db.anton.app).
 * Used for progress/review report queries.
 */
async function pllsCall<T>(
  apiPath: string,
  params: Record<string, unknown>,
  logId: string,
  authToken: string,
): Promise<T> {
  const letters = 'abcdef';
  const r = letters[Math.floor(Math.random() * letters.length)];
  const url = `https://${r}-apis-db.anton.app/?p=${apiPath}`;

  const body = {
    params,
    path: `/../server-apis-db2/apis/${apiPath}`,
    logId,
    deviceLogId: currentDeviceLogId(),
    isDebug: false,
    useAuthToken: true,
    authToken,
  };

  const cfg: AxiosRequestConfig = { headers: BASE_HEADERS, timeout: REQUEST_TIMEOUT_MS };
  const response = await axios.post<T>(url, body, cfg);
  assertOk(response.data);
  return response.data;
}

/** Throw a descriptive error when the API signals failure. */
function assertOk(data: unknown): void {
  if (typeof data !== 'object' || data === null) return;
  const d = data as Record<string, unknown>;
  if (d.status === 'captcha_required') {
    throw new Error(
      'Anton API error: anton.app asks for a CAPTCHA before it accepts this login, ' +
        'usually after many logins from this device or network. Wait a while and try again.',
    );
  }
  // Besides "error" the API answers e.g. "error_blocked" when it blocks an IP after many logins.
  const failed = typeof d.status === 'string' && d.status.startsWith('error');
  if (failed || d.error === true || d.error === 'true') {
    const msg =
      (d.message as string | undefined) ?? (d.status as string | undefined) ?? 'Unknown API error';
    throw new Error(`Anton API error: ${msg}`);
  }
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/**
 * Login with an 8-character ANTON code.
 * Returns a Session containing authToken, logId, displayName, etc.
 */
export async function loginWithCode(code: string): Promise<Session> {
  const data = await defReq<Session>(
    'https://d-apis-db.anton.app/?p=login/step1/step1',
    '/../server-apis-db2/apis/login/step1/step1',
    { value: code, checkCaptcha: false },
    'noStoredAuthTokenFound',
  );
  return data;
}

// ---------------------------------------------------------------------------
// Events / subscribe
// ---------------------------------------------------------------------------

/**
 * Fetch events for a log (user or group) from the subscribe endpoint.
 *
 * The logger accepts a user log only with that user's own auth token, sent as
 * `params[authToken]`: a parent's token does not open a child's log.
 *
 * @param logId     The user's internal log ID or group code
 * @param authToken Auth token of the user whose log is read (or the parent's for a group)
 * @param filter    "subscribeUser" for user logs, "subscribeGroup" for groups
 * @param since     ISO date string (defaults to epoch = all events)
 */
export async function getEvents(
  logId: string,
  authToken: string,
  filter: 'subscribeUser' | 'subscribeGroup' = 'subscribeUser',
  since = '1970-01-01',
): Promise<AntonEvent[]> {
  const response = await axios.get<{ events?: AntonEvent[]; totalEvents?: number }>(
    'https://apis-db-logger-s-lb-2.anton.app/apisLogger/subscribe/',
    {
      params: {
        path: 'subscribe',
        'params[logId]': logId,
        'params[filter][name]': filter,
        'params[inserted]': since,
        'params[readOnly]': 'true',
        'params[authToken]': authToken,
        deviceLogId: currentDeviceLogId(),
      },
      headers: BASE_HEADERS,
      timeout: REQUEST_TIMEOUT_MS,
    },
  );
  assertOk(response.data);
  return response.data.events ?? [];
}

/** Alias: get user events (needs that user's own auth token) */
export const getUserEvents = (logId: string, authToken: string, since?: string) =>
  getEvents(logId, authToken, 'subscribeUser', since);

/** Alias: get group events */
export const getGroupEvents = (groupCode: string, authToken: string, since?: string) =>
  getEvents(groupCode, authToken, 'subscribeGroup', since);

// ---------------------------------------------------------------------------
// Group / Family
// ---------------------------------------------------------------------------

/**
 * Extract the child's publicId from their event log (setPublicId event).
 */
export function extractPublicId(events: AntonEvent[]): string | undefined {
  for (const evt of events) {
    if (evt.event === 'setPublicId' && typeof evt.value === 'string') {
      return evt.value;
    }
  }
}

/**
 * Extract all distinct group codes a user belongs to from their event log.
 * Collects every `isGroupMember` event and returns the codes sorted for
 * stable ordering when a parent belongs to multiple groups.
 */
export function extractGroupCodes(events: AntonEvent[]): string[] {
  const codes = new Set<string>();
  for (const evt of events) {
    if (evt.event === 'isGroupMember' && typeof evt.groupCode === 'string') {
      codes.add(evt.groupCode);
    }
  }
  return Array.from(codes).sort((a, b) => a.localeCompare(b));
}

/**
 * Parse group info (name, type, members) from the group event log.
 */
export function parseGroupInfo(groupCode: string, events: AntonEvent[]): GroupInfo {
  const info: GroupInfo = {
    groupCode,
    groupType: 'family',
    groupName: groupCode,
    members: [],
  };

  for (const evt of events) {
    if (evt.event === 'setGroupType' && typeof evt.value === 'string') {
      info.groupType = evt.value;
    } else if (evt.event === 'setGroupName' && typeof evt.value === 'string') {
      info.groupName = evt.value;
    } else if (evt.event === 'setGroupMember') {
      const member: GroupMember = {
        publicId: evt.publicId as string,
        role: evt.role as string,
        originalCreatedAt: evt.originalCreatedAt as string | undefined,
      };
      // Deduplicate by publicId, keeping latest entry
      const existing = info.members.findIndex((m) => m.publicId === member.publicId);
      if (existing >= 0) {
        info.members[existing] = member;
      } else {
        info.members.push(member);
      }
    } else if (evt.event === 'isPlus' && typeof evt.validUntil === 'string') {
      info.isPlus = true;
      info.plusValidUntil = evt.validUntil;
    }
  }

  return info;
}

/**
 * Resolve the child a pin is restricted to. Older events carry `subgroup`,
 * newer ones carry `members: ["P-..."]` (empty array = whole group).
 */
function pinSubgroup(evt: AntonEvent): string | undefined {
  if (typeof evt.subgroup === 'string') return evt.subgroup;
  const members = evt.members;
  if (Array.isArray(members) && members.length === 1 && typeof members[0] === 'string') {
    return members[0];
  }
  return undefined;
}

/**
 * Parse pinned blocks (lesson assignments) from the group event log.
 */
export function parsePinnedBlocks(events: AntonEvent[]): PinnedBlock[] {
  return events
    .filter((evt) => evt.event === 'pinGroupBlock')
    .map((evt) => ({
      puid: evt.puid as string,
      block: evt.block as string,
      weekStartAt: evt.weekStartAt as string,
      subgroup: pinSubgroup(evt),
      created: evt.created,
    }));
}

// ---------------------------------------------------------------------------
// Plan / Assign a block to the group log
// ---------------------------------------------------------------------------

// Serialise concurrent pinGroupBlock calls so writes to the group log are
// applied in order and do not overlap.
let _pinMutex: Promise<void> = Promise.resolve();

function withPinMutex<T>(fn: () => Promise<T>): Promise<T> {
  const next = _pinMutex.then(fn, fn);
  _pinMutex = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

/**
 * Call a group mutation endpoint and turn HTTP failures into a readable error.
 * API errors in the response body are rethrown unchanged.
 */
async function groupMutation(
  label: string,
  apiPath: string,
  params: Record<string, unknown>,
  logId: string,
  authToken: string,
): Promise<void> {
  try {
    await pllsCall(apiPath, params, logId, authToken);
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) {
      throw new Error(
        `${label} failed: HTTP ${String(err.response?.status ?? 'unknown')} — ${JSON.stringify(err.response?.data)}`,
        { cause: err },
      );
    }
    throw err;
  }
}

export interface PinRequest {
  /** Family group code (e.g. "GROUP-XLJ7-CRTE") */
  groupCode: string;
  /** Block PUID (e.g. "c-mat-4/ro9ajj") */
  blockPuid: string;
  /** Block path (e.g. "/../c-mat-4/topic-07-brueche/block-02-brueche-zuordnen/block") */
  blockPath: string;
  /** ISO date of the Monday of the week (e.g. "2025-02-24") */
  weekStartAt: string;
  /** Restrict the pin to one child by their publicId */
  childPublicId?: string;
}

/**
 * Post a `pinGroupBlock` event to assign a lesson block to the family group.
 *
 * @param pin        What to pin, and for whom
 * @param logId      Parent's log ID
 * @param authToken  Parent's auth token
 */
export function pinGroupBlock(pin: PinRequest, logId: string, authToken: string): Promise<void> {
  return withPinMutex(() =>
    groupMutation(
      'pinGroupBlock',
      'group/pinContent/create/query',
      {
        groupCode: pin.groupCode,
        pinContent: { type: 'block', puid: pin.blockPuid, path: pin.blockPath },
        weekStartAt: pin.weekStartAt,
        members: pin.childPublicId ? [pin.childPublicId] : [],
        unselectedLevels: [],
      },
      logId,
      authToken,
    ),
  );
}

/**
 * Delete a pinned block from the group by its creation timestamp.
 */
export function unpinGroupBlock(
  groupCode: string,
  pinCreatedAt: string,
  logId: string,
  authToken: string,
): Promise<void> {
  return groupMutation(
    'unpinGroupBlock',
    'group/pinContent/delete/query',
    { groupCode, pinCreatedAt },
    logId,
    authToken,
  );
}

// ---------------------------------------------------------------------------
// Content / Plans
// ---------------------------------------------------------------------------

/**
 * Fetch the master list of all available courses/plans.
 * Returns ~285 plans covering grades 1–13 and all subjects.
 */
export async function getPlansCatalogue(): Promise<PlanSummary[]> {
  const response = await axios.get<{ plans: PlanSummary[] }>('https://content.anton.app/files/', {
    params: { fileId: 'list/plans', etag: 'latest' },
    headers: { Accept: 'application/json', Origin: 'https://anton.app' },
    timeout: REQUEST_TIMEOUT_MS,
  });
  return response.data.plans;
}

/**
 * Fetch the full topic→block→level hierarchy for a single course.
 *
 * @param project  Course project ID, e.g. "c-mat-4" or "c-natdeu-2"
 * @param etag     Optional ETag for cache control (defaults to "0")
 */
export async function getPlan(project: string, etag = '0'): Promise<Plan> {
  const response = await axios.get<Plan>('https://content.anton.app/files/', {
    params: { fileId: `plan/${project}`, etag },
    headers: { Accept: 'application/json', Origin: 'https://anton.app' },
    timeout: REQUEST_TIMEOUT_MS,
  });
  return response.data;
}

/**
 * Fetch the content of a specific lesson level.
 *
 * @param fileId  Lesson path relative to "level/", e.g.
 *                "c-natdeu-9/topic-04-.../block-01-.../level-03"
 *                (the "level/" prefix is added automatically if missing)
 */
export async function getLessonContent(fileId: string, etag = '0'): Promise<LessonContent> {
  // Accept: "level/c-mat-4/...", "c-mat-4/...", or "/../c-mat-4/..." (path from plan data)
  const stripped = fileId.replace(/^\/\.\.\//, '');
  const normalised = stripped.startsWith('level/') ? stripped : `level/${stripped}`;
  const response = await axios.get<LessonContent>('https://content.anton.app/files/', {
    params: { fileId: normalised, etag },
    headers: { Accept: 'application/json', Origin: 'https://anton.app' },
    timeout: REQUEST_TIMEOUT_MS,
  });
  return response.data;
}

// ---------------------------------------------------------------------------
// Group member descriptions
// ---------------------------------------------------------------------------

export interface MemberDescription {
  publicId: string;
  role: string;
  displayName: string;
  logId?: string;
  loginCode?: string;
  [key: string]: unknown;
}

interface GroupMemberDescriptionsResponse {
  status: string;
  memberDescriptions: {
    pupil: MemberDescription[];
    teacher: MemberDescription[];
    admin: MemberDescription[];
  };
}

/**
 * Fetch display names, logIds, and other metadata for all group members.
 * Uses only the parent's auth token — no child login codes required.
 */
export async function getGroupMemberDescriptions(
  groupCode: string,
  logId: string,
  authToken: string,
): Promise<MemberDescription[]> {
  const data = await pllsCall<GroupMemberDescriptionsResponse>(
    'group/members/getDescriptions/get',
    { groupCode },
    logId,
    authToken,
  );
  const { pupil, teacher, admin } = data.memberDescriptions;
  return [...pupil, ...teacher, ...admin];
}

/**
 * Fetch the event timeline for a group member using the parent's credentials.
 * Used for class groups where the child's logId is not exposed by the API.
 * Events are returned in the same AntonEvent shape as getUserEvents().
 */
export async function getGroupMemberEvents(
  publicId: string,
  groupCode: string,
  parentLogId: string,
  parentAuthToken: string,
): Promise<AntonEvent[]> {
  const data = await pllsCall<{
    status: string;
    events?: { created: string; event: string; data: Record<string, unknown> }[];
  }>('getUserTimelineEvents/query', { publicId, groupCode }, parentLogId, parentAuthToken);
  return (data.events ?? []).map(({ created, event, data: d }) => ({
    created,
    event,
    ...d,
  })) as AntonEvent[];
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

/**
 * Get detailed review events for a specific level and child (by publicId).
 * Uses the `level/reviewReport/get` pllsCall endpoint.
 */
export async function getLevelReviewReport(
  levelPuid: string,
  publicId: string,
  parentLogId: string,
  parentAuthToken: string,
): Promise<LevelReviewReport> {
  return pllsCall<LevelReviewReport>(
    'level/reviewReport/get',
    { levelPuid, publicId },
    parentLogId,
    parentAuthToken,
  );
}

// ---------------------------------------------------------------------------
// Progress helpers (derived from user events)
// ---------------------------------------------------------------------------

export interface ProgressSummary {
  logId: string;
  totalEvents: number;
  /** Events grouped by type with counts */
  eventCounts: Record<string, number>;
  /** Completed levels with full detail */
  completedLevels: FinishLevelEvent[];
  /** Stars earned per project prefix (e.g. "c-mat-4"), derived from finishLevel puids */
  starsByProject: Record<string, number>;
  /** Number of distinct blocks completed */
  distinctBlocksCompleted: number;
}

/**
 * Derive a progress summary from a user's event stream.
 */
export function summariseProgress(logId: string, events: AntonEvent[]): ProgressSummary {
  const counts: Record<string, number> = {};
  for (const evt of events) counts[evt.event] = (counts[evt.event] ?? 0) + 1;

  const finished = events.filter((e): e is FinishLevelEvent => e.event === 'finishLevel');
  const completedLevels = [...latestPerLevel(finished).values()];
  const starsByProject: Record<string, number> = {};
  for (const fe of completedLevels) {
    const project = projectOf(fe.puid);
    starsByProject[project] = (starsByProject[project] ?? 0) + fe.score;
  }

  // Sort by created date descending
  completedLevels.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());

  return {
    logId,
    totalEvents: events.length,
    eventCounts: counts,
    completedLevels,
    starsByProject,
    distinctBlocksCompleted: new Set(completedLevels.map((e) => e.blockPuid)).size,
  };
}
