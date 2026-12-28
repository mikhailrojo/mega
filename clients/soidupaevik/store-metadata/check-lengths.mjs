import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const LIMITS = {
  ios: { name: 30, subtitle: 30, promotionalText: 170, keywords: 100, whatsNew: 4000, description: 4000 },
  android: { title: 30, shortDescription: 80, fullDescription: 4000 },
};
const ESTONIAN_ONLY_TERMS = ['EMTA', 'sõidupäevik', '550', 'OÜ', 'Äriregister', 'äriregist', 'Estonia', 'Viro', 'Eesti'];
const FINLAND_ONLY_LOCALES = ['fi', 'sv', 'fi-FI', 'sv-SE'];
const FINLAND_ALLOWED_TERMS = ['Viro'];

const getProblems = (locale, metadata, limits) => {
  const lengthProblems = Object.entries(limits)
    .filter(([field, limit]) => (metadata[field] ?? '').length > limit)
    .map(([field, limit]) => `${field} ${metadata[field].length}/${limit}`);
  const text = Object.values(metadata).join(' ');
  const termProblems = FINLAND_ONLY_LOCALES.includes(locale)
    ? ESTONIAN_ONLY_TERMS.filter((term) => !FINLAND_ALLOWED_TERMS.includes(term) && text.toLowerCase().includes(term.toLowerCase())).map((term) => `mentions ${term}`)
    : [];
  return [...lengthProblems, ...termProblems];
};

const reports = Object.entries(LIMITS).flatMap(([platform, limits]) => {
  const directory = join(import.meta.dirname, platform);
  return readdirSync(directory)
    .filter((fileName) => fileName.endsWith('.json'))
    .map((fileName) => {
      const locale = fileName.replace(/\.json$/, '');
      const metadata = JSON.parse(readFileSync(join(directory, fileName), 'utf8'));
      const lengths = Object.keys(limits).map((field) => `${field} ${(metadata[field] ?? '').length}/${limits[field]}`).join(', ');
      const problems = getProblems(locale, metadata, limits);
      return { line: `${platform}/${locale}: ${lengths}${problems.length ? `\n  PROBLEMS: ${problems.join('; ')}` : ''}`, isOk: problems.length === 0 };
    });
});

console.log(reports.map((report) => report.line).join('\n'));
if (reports.some((report) => !report.isOk)) {
  process.exit(1);
}
