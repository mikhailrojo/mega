import { APP_NAME, APP_STORE_URL, COMPANY_NAME, OG_IMAGE_PATH, PLAY_STORE_URL, SITE_URL } from '../constants/site.ts';

const CONTEXT = 'https://schema.org';
const ICON_URL = `${SITE_URL}/icon.png`;
const PUBLISHER = { '@type': 'Organization', name: COMPANY_NAME, url: SITE_URL, logo: ICON_URL };

type Article = { title: string; description: string; url: string; updated: string; language: string };

export const getAppData = (description: string, url: string, language: string) => ({
  '@context': CONTEXT,
  '@type': 'MobileApplication',
  name: APP_NAME,
  description,
  url,
  inLanguage: language,
  image: ICON_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'iOS, Android',
  installUrl: [APP_STORE_URL, PLAY_STORE_URL],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  publisher: PUBLISHER,
});

export const getWebSiteData = () => ({ '@context': CONTEXT, '@type': 'WebSite', name: APP_NAME, url: SITE_URL, publisher: PUBLISHER });

export const getArticleData = ({ title, description, url, updated, language }: Article) => ({
  '@context': CONTEXT,
  '@type': 'Article',
  headline: title,
  description,
  url,
  mainEntityOfPage: url,
  inLanguage: language,
  dateModified: updated,
  datePublished: updated,
  image: `${SITE_URL}${OG_IMAGE_PATH}`,
  author: PUBLISHER,
  publisher: PUBLISHER,
});

export const getBreadcrumbData = (items: { name: string; url: string }[]) => ({
  '@context': CONTEXT,
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })),
});

export const getFaqData = (items: { question: string; answer: string }[]) => ({
  '@context': CONTEXT,
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
});
