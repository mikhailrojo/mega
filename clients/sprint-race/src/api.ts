import { getDeviceUuid } from './device-uuid';

const DEFAULT_API_URL = 'http://localhost:3100';
const PRODUCTION_API_URL = 'https://mega.up.railway.app';
const API_URL = __DEV__ ? (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL) : PRODUCTION_API_URL;
const APP_ID = 'sprint-race';
const APP_ID_HEADER = 'x-app-id';
const DEVICE_UUID_HEADER = 'device-uuid';
const JSON_CONTENT_TYPE = 'application/json';
const GROUPS_PATH = `/v1/apps/${APP_ID}/groups`;
const NOT_FOUND_STATUS = 404;

export const GROUP_NOT_FOUND = 'GROUP_NOT_FOUND';

export type GroupMember = { name: string; animalId: string; best: number | null; isRunning: boolean; isMe: boolean };

export type Group = { code: string; members: GroupMember[] };

export type MemberUpdate = { name: string; animalId: string; isRunning?: boolean; top?: number };

const getResponse = async (path: string, method: string, body?: MemberUpdate): Promise<Response> => {
  const deviceUuid = await getDeviceUuid();
  const response = await fetch(API_URL + path, {
    method,
    headers: { [APP_ID_HEADER]: APP_ID, [DEVICE_UUID_HEADER]: deviceUuid, 'Content-Type': JSON_CONTENT_TYPE },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === NOT_FOUND_STATUS) {
    throw new Error(GROUP_NOT_FOUND);
  }
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response;
};

const getGroupResponse = async (path: string, method: string, body?: MemberUpdate): Promise<Group> => {
  const response = await getResponse(path, method, body);
  return response.json();
};

export const setGroup = (member: MemberUpdate): Promise<Group> => getGroupResponse(GROUPS_PATH, 'POST', member);

export const getGroup = (code: string): Promise<Group> => getGroupResponse(`${GROUPS_PATH}/${code}`, 'GET');

export const setMember = (code: string, member: MemberUpdate): Promise<Group> => getGroupResponse(`${GROUPS_PATH}/${code}/members/me`, 'PUT', member);

export const removeMember = async (code: string): Promise<undefined> => {
  await getResponse(`${GROUPS_PATH}/${code}/members/me`, 'DELETE');
  return undefined;
};
