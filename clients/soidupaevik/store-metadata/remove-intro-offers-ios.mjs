import { callApi } from './asc.mjs';

const SUBSCRIPTION_IDS = ['6852705825', '6852706600'];
const PAGE_LIMIT = 200;

const getOfferIds = async (subscriptionId) => {
  const offers = await callApi(`/v1/subscriptions/${subscriptionId}/introductoryOffers?limit=${PAGE_LIMIT}`);
  return offers.data.map((offer) => offer.id);
};

await SUBSCRIPTION_IDS.reduce(async (previous, subscriptionId) => {
  await previous;
  const offerIds = await getOfferIds(subscriptionId);
  await offerIds.reduce(async (previousOffer, offerId) => {
    await previousOffer;
    await callApi(`/v1/subscriptionIntroductoryOffers/${offerId}`, 'DELETE');
  }, Promise.resolve());
  console.log(`${subscriptionId}: removed ${offerIds.length}, left ${(await getOfferIds(subscriptionId)).length}`);
}, Promise.resolve());
