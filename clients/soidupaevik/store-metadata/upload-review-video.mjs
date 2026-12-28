import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { callApi } from './asc.mjs';

const APP_ID = '6852686028';
const VIDEO_NAME = 'app-review.mp4';
const VIDEO_PATH = join(import.meta.dirname, 'review', VIDEO_NAME);
const ATTACHMENTS_PATH = '/v1/appStoreReviewAttachments';
const ATTACHMENT_TYPE = 'appStoreReviewAttachments';

const fileBytes = readFileSync(VIDEO_PATH);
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

const versions = await callApi(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&filter[appStoreState]=PREPARE_FOR_SUBMISSION`);
const versionId = versions.data.at(0).id;
const reviewDetail = await callApi(`/v1/appStoreVersions/${versionId}/appStoreReviewDetail`);
const existingAttachments = await callApi(`/v1/appStoreReviewDetails/${reviewDetail.data.id}/appStoreReviewAttachments`);
await existingAttachments.data
  .filter((attachment) => attachment.attributes.fileName === VIDEO_NAME)
  .reduce(async (previous, attachment) => {
    await previous;
    await callApi(`${ATTACHMENTS_PATH}/${attachment.id}`, 'DELETE');
  }, Promise.resolve());

const reservation = await callApi(ATTACHMENTS_PATH, 'POST', {
  data: {
    type: ATTACHMENT_TYPE,
    attributes: { fileName: VIDEO_NAME, fileSize: fileBytes.length },
    relationships: { appStoreReviewDetail: { data: { type: 'appStoreReviewDetails', id: reviewDetail.data.id } } },
  },
});
await uploadParts(reservation.data.attributes.uploadOperations);
const uploaded = await callApi(`${ATTACHMENTS_PATH}/${reservation.data.id}`, 'PATCH', {
  data: { type: ATTACHMENT_TYPE, id: reservation.data.id, attributes: { uploaded: true, sourceFileChecksum: checksum } },
});
console.log(`review attachment ${uploaded.data.id}: ${JSON.stringify(uploaded.data.attributes.assetDeliveryState)}`);
