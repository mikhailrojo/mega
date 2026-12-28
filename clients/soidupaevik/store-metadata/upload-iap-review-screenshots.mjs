import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { callApi } from './asc.mjs';

const SCREENSHOT_PATH = join(import.meta.dirname, 'review', 'iap-review-paywall.png');
const TARGETS = [
  { kind: 'subscription', id: '6852705825' },
  { kind: 'subscription', id: '6852706600' },
  { kind: 'inAppPurchase', id: '6852706966' },
];
const ENDPOINTS = {
  subscription: { path: '/v1/subscriptionAppStoreReviewScreenshots', type: 'subscriptionAppStoreReviewScreenshots', relation: 'subscription', relationType: 'subscriptions', existing: (id) => `/v1/subscriptions/${id}/appStoreReviewScreenshot` },
  inAppPurchase: { path: '/v1/inAppPurchaseAppStoreReviewScreenshots', type: 'inAppPurchaseAppStoreReviewScreenshots', relation: 'inAppPurchaseV2', relationType: 'inAppPurchases', existing: (id) => `/v2/inAppPurchases/${id}/appStoreReviewScreenshot` },
};

const fileBytes = readFileSync(SCREENSHOT_PATH);
const checksum = createHash('md5').update(fileBytes).digest('hex');

const uploadParts = (operations) =>
  operations.reduce(async (previous, operation) => {
    await previous;
    const part = fileBytes.subarray(operation.offset, operation.offset + operation.length);
    const headers = Object.fromEntries(operation.requestHeaders.map((header) => [header.name, header.value]));
    const response = await fetch(operation.url, { method: operation.method, headers, body: part });
    if (!response.ok) {
      throw new Error(`upload part -> ${response.status}`);
    }
  }, Promise.resolve());

const setScreenshot = async ({ kind, id }) => {
  const endpoint = ENDPOINTS[kind];
  const existing = await callApi(endpoint.existing(id)).catch(() => ({ data: null }));
  if (existing.data) {
    await callApi(`${endpoint.path}/${existing.data.id}`, 'DELETE');
  }
  const reservation = await callApi(endpoint.path, 'POST', {
    data: {
      type: endpoint.type,
      attributes: { fileName: 'paywall.png', fileSize: fileBytes.length },
      relationships: { [endpoint.relation]: { data: { type: endpoint.relationType, id } } },
    },
  });
  await uploadParts(reservation.data.attributes.uploadOperations);
  await callApi(`${endpoint.path}/${reservation.data.id}`, 'PATCH', {
    data: { type: endpoint.type, id: reservation.data.id, attributes: { uploaded: true, sourceFileChecksum: checksum } },
  });
  return `${kind} ${id}: screenshot uploaded`;
};

const reports = await TARGETS.reduce(async (previous, target) => [...(await previous), await setScreenshot(target)], Promise.resolve([]));
console.log(reports.join('\n'));
