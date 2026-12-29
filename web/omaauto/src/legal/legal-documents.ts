import type { MarkdownInstance } from 'astro';
import type { Locale } from '../i18n/locales.ts';

export type LegalDocumentName = 'privacy' | 'terms';

type LegalFrontmatter = {
  title: string;
  heading: string;
  eyebrow: string;
  updatedLabel: string;
  description: string;
  summary: string;
};

const DOCUMENTS = import.meta.glob<MarkdownInstance<LegalFrontmatter>>('./*.md', { eager: true });

export const getLegalDocument = (name: LegalDocumentName, locale: Locale): MarkdownInstance<LegalFrontmatter> => {
  const legalDocument = DOCUMENTS[`./${name}.${locale}.md`];
  if (legalDocument === undefined) {
    throw new Error(`Missing legal document ${name}.${locale}`);
  }
  return legalDocument;
};
