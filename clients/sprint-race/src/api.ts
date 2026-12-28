import { getDeviceUuid } from './device-uuid';
import type { Look } from './looks';

const DEFAULT_API_URL = 'http://localhost:3100';
const PRODUCTION_API_URL = 'https://mega.up.railway.app';
export const API_URL = __DEV__ ? (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL) : PRODUCTION_API_URL;
export const APP_ID = 'sprint-race';
export const APP_ID_HEADER = 'x-app-id';
export const DEVICE_UUID_HEADER = 'device-uuid';
const JSON_CONTENT_TYPE = 'application/json';
const GROUPS_PATH = `/v1/apps/${APP_ID}/groups`;
const NOT_FOUND_STATUS = 404;

export const GROUP_NOT_FOUND = 'GROUP_NOT_FOUND';
export const GROUP_CLOSED = 'GROUP_CLOSED';

const FORBIDDEN_STATUS = 403;

export type GroupMember = { name: string; animalId: string; hatId?: string | null; glassesId?: string | null; color?: string | null; best: number | null; isRunning: boolean; isMe: boolean };

export type Group = { code: string; isClosed: boolean; isOwner: boolean; members: GroupMember[] };

export type MemberUpdate = Look & { name: string; animalId: string; isRunning?: boolean; top?: number };

const getResponse = async (path: string, method: string, body?: MemberUpdate | { isClosed: boolean }): Promise<Response> => {
  const deviceUuid = await getDeviceUuid();
  const response = await fetch(API_URL + path, {
    method,
    headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid, 'Content-Type': JSON_CONTENT_TYPE },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === NOT_FOUND_STATUS) {
    throw new Error(GROUP_NOT_FOUND);
  }
  if (response.status === FORBIDDEN_STATUS) {
    throw new Error(GROUP_CLOSED);
  }
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response;
};

const getGroupResponse = async (path: string, method: string, body?: MemberUpdate | { isClosed: boolean }): Promise<Group> => {
  const response = await getResponse(path, method, body);
  return response.json();
};

export const setGroup = (member: MemberUpdate): Promise<Group> => getGroupResponse(GROUPS_PATH, 'POST', member);

export const getGroup = (code: string): Promise<Group> => getGroupResponse(`${GROUPS_PATH}/${code}`, 'GET');

export const setMember = (code: string, member: MemberUpdate): Promise<Group> => getGroupResponse(`${GROUPS_PATH}/${code}/members/me`, 'PUT', member);

export const setGroupClosed = (code: string, isClosed: boolean): Promise<Group> => getGroupResponse(`${GROUPS_PATH}/${code}/closed`, 'PUT', { isClosed });

export const removeMember = async (code: string): Promise<undefined> => {
  await getResponse(`${GROUPS_PATH}/${code}/members/me`, 'DELETE');
  return undefined;
};

export type FeedbackInput = { message: string; locale: string; country: string | null; appVersion: string | null };

export const setFeedback = async (feedback: FeedbackInput): Promise<undefined> => {
  const deviceUuid = await getDeviceUuid();
  const response = await fetch(API_URL + '/v1/feedback', {
    method: 'POST',
    headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid, 'Content-Type': JSON_CONTENT_TYPE },
    body: JSON.stringify(feedback),
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return undefined;
};
