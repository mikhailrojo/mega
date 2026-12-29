import type { APIRoute } from 'astro';
import { APP_NAME, APP_STORE_URL, PLAY_STORE_URL, SITE_URL } from '../constants/site.ts';
import { getDictionary } from '../i18n/dictionary.ts';
import { GUIDES } from '../i18n/guides.ts';
import { DEFAULT_LOCALE, getLocalePath, LOCALE_SETTINGS, LOCALES } from '../i18n/locales.ts';

const { home, support } = getDictionary(DEFAULT_LOCALE);
const getLink = (title: string, path: string, text: string) => `- [${title}](${SITE_URL}${path}): ${text}`;

const guideLinks = LOCALES.flatMap((locale) => {
  const guide = GUIDES[locale];
  return guide === undefined ? [] : [getLink(guide.title, getLocalePath(locale, `/${guide.slug}`), guide.meta.description)];
});

const LLMS_TEXT = `# ${APP_NAME}

> ${home.meta.description}

${home.hero.lead} ${home.law.note}

## Facts

${home.law.rules.map((rule) => `- ${rule.label}: ${rule.value}. ${rule.detail}`).join('\n')}
${home.pricing.plans.map((plan) => `- Price, ${plan.name.toLowerCase()}: ${plan.price} (${plan.detail})`).join('\n')}
- App Store: ${APP_STORE_URL}
- Google Play: ${PLAY_STORE_URL}

## Guides

${guideLinks.join('\n')}

## Pages

${LOCALES.map((locale) => getLink(`${APP_NAME}, ${LOCALE_SETTINGS[locale].name}`, getLocalePath(locale, '/'), getDictionary(locale).home.meta.description)).join('\n')}
${getLink('Support', '/support', support.meta.description)}
${getLink('Privacy', '/privacy', 'What data the app uses and where it goes.')}

## Questions

${support.faq.map((item) => `### ${item.question}\n\n${item.answer}`).join('\n\n')}
`;

export const GET: APIRoute = () => new Response(LLMS_TEXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
