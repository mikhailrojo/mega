import collections
import hashlib
import io
import json
import os
import re
import sqlite3
import subprocess
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile

LEXIN_BASE_URL = 'https://sprakresurser.isof.se/lexin'
SWEDISH_FILE = 'svenska/swe_swe.xml'
WORD_FORMAT = 'word'
LEXEME_FORMAT = 'lexeme'
VARIANT_FORMAT = 'variant'
LANGUAGES = [
    ('ar', 'العربية', 'arabiska/swe_ara.xml', LEXEME_FORMAT),
    ('uk', 'Українська', 'ukrainska/ukr.xml', VARIANT_FORMAT),
    ('fa', 'فارسی', 'persiska/swe_per.xml', LEXEME_FORMAT),
    ('so', 'Soomaali', 'somaliska/swe_som.xml', WORD_FORMAT),
    ('ti', 'ትግርኛ', 'tigrinska/swe_tir.xml', WORD_FORMAT),
    ('en', 'English', 'engelska/swe_eng.xml', WORD_FORMAT),
    ('ru', 'Русский', 'ryska/swe_rus.xml', WORD_FORMAT),
    ('fi', 'Suomi', 'finska/swe_fin.xml', WORD_FORMAT),
    ('tr', 'Türkçe', 'turkiska/swe_tur.xml', WORD_FORMAT),
    ('es', 'Español', 'spanska/swe_spa.xml', WORD_FORMAT),
    ('kmr', 'Kurmancî', 'nordkurdiska/swe_kmr.xml', WORD_FORMAT),
    ('sdh', 'کوردیی خوارین', 'sydkurdiska/swe_sdh.xml', WORD_FORMAT),
    ('bs', 'Bosanski', 'bosniska/swe_bos.xml', WORD_FORMAT),
    ('hr', 'Hrvatski', 'kroatiska/swe_hrv.xml', WORD_FORMAT),
    ('sr', 'Српски', 'serbiska/swe_srp_cyrillic.xml', WORD_FORMAT),
    ('sr-Latn', 'Srpski (latinica)', 'serbiska/swe_srp_latin.xml', WORD_FORMAT),
    ('sq', 'Shqip', 'albanska/swe_alb.xml', WORD_FORMAT),
    ('el', 'Ελληνικά', 'grekiska/swe_gre.xml', WORD_FORMAT),
    ('ps', 'پښتو', 'pashto/swe_pus.xml', WORD_FORMAT),
    ('am', 'አማርኛ', 'amhariska/swe_amh.xml', WORD_FORMAT),
    ('az', 'Azərbaycan dili', 'azerbajdzjanska/swe_azj.xml', WORD_FORMAT),
    ('rmy', 'Romani (kelderash)', 'kelderash/kal.xml', VARIANT_FORMAT),
]
SALDO_FILE = 'saldom.xml'
SALDO_URL = 'https://svn.spraakbanken.gu.se/sb-arkiv/pub/lmf/saldom/saldom.xml'
AUDIO_ZIP_URL = f'{LEXIN_BASE_URL}/ljudfiler_svenska/lexin_ljud.zip'
AUDIO_ZIP_PREFIX = 'lexin_ljud/'
AUDIO_EXTENSION = '.mp3'

SALDO_POS = {'subst.': 'nn', 'verb': 'vb', 'adj.': 'av', 'adv.': 'ab'}
SALDO_COMPOUND_PARTS = {'c', 'ci', 'cm', 'sms'}
SWEDISH_LANG = 'sv'
ARABIC_SEPARATOR = '، '
ARABIC_SCRIPT_LANGS = {'ar', 'fa', 'sdh', 'ps'}
VARIANT_SEPARATOR = ','
HASH_LENGTH = 10
TRANSLATION_SEPARATOR = '; '
COMPOUND_MARK = '|'
REFLEXIVE_SUFFIX = ' sig'
TRANSLATION_TOKEN_SPLIT = re.compile(r'[,;()\[\]"/]+')
MIN_TRANSLATION_TOKEN_LENGTH = 2
FOLDED_LETTERS = str.maketrans({'å': 'a', 'ä': 'a', 'ö': 'o', 'é': 'e', 'è': 'e', 'ü': 'u'})

PACK_SCHEMA = '''
CREATE TABLE search_translations (
  lang TEXT NOT NULL,
  token TEXT NOT NULL,
  lemma_id INTEGER NOT NULL,
  PRIMARY KEY (lang, token, lemma_id)
) WITHOUT ROWID;
CREATE TABLE articles (
  lemma_id INTEGER NOT NULL,
  lang TEXT NOT NULL,
  preview TEXT,
  body TEXT NOT NULL,
  PRIMARY KEY (lemma_id, lang)
) WITHOUT ROWID;
'''
BASE_SCHEMA = PACK_SCHEMA + '''
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE lemmas (
  id INTEGER PRIMARY KEY,
  word TEXT NOT NULL,
  pos TEXT NOT NULL,
  phonetic TEXT,
  rank INTEGER,
  audio TEXT
);
CREATE TABLE forms (
  lemma_id INTEGER NOT NULL,
  position INTEGER NOT NULL,
  form TEXT NOT NULL,
  label TEXT NOT NULL,
  source TEXT NOT NULL
);
CREATE INDEX idx_forms_lemma ON forms(lemma_id, source, position);
CREATE TABLE search_forms (
  form TEXT NOT NULL,
  lemma_id INTEGER NOT NULL,
  is_headword INTEGER NOT NULL,
  folded TEXT NOT NULL,
  PRIMARY KEY (form, lemma_id)
) WITHOUT ROWID;
'''


def fold(value):
    return value.translate(FOLDED_LETTERS)


def normalize(value):
    return unicodedata.normalize('NFC', value).strip().lower()


def text(element):
    return ' '.join((element.text or '').split()) if element is not None else ''


def texts(node, tag):
    return [text(child) for child in node.findall(tag) if text(child)]


def compact(value):
    return {key: item for key, item in value.items() if item not in ('', [], None)}


def download(url, path):
    if os.path.exists(path):
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    print(f'download {url}', file=sys.stderr)
    subprocess.run(['curl', '-sfL', '-o', path, url], check=True)


class RemoteFile(io.RawIOBase):
    def __init__(self, url):
        self.url = url
        self.position = 0
        headers = subprocess.run(['curl', '-sfI', url], capture_output=True, text=True, check=True).stdout
        self.size = int(next(line.split(':')[1] for line in headers.splitlines() if line.lower().startswith('content-length')))

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.position

    def seek(self, offset, whence=0):
        self.position = [offset, self.position + offset, self.size + offset][whence]
        return self.position

    def read(self, count=-1):
        end = self.size - 1 if count < 0 else min(self.position + count, self.size) - 1
        if end < self.position:
            return b''
        chunk = subprocess.run(['curl', '-sf', '-r', f'{self.position}-{end}', self.url], capture_output=True, check=True).stdout
        self.position += len(chunk)
        return chunk


def get_audio_names():
    names = zipfile.ZipFile(RemoteFile(AUDIO_ZIP_URL)).namelist()
    return {
        unicodedata.normalize('NFC', name[len(AUDIO_ZIP_PREFIX):-len(AUDIO_EXTENSION)])
        for name in names
        if name.startswith(AUDIO_ZIP_PREFIX) and name.endswith(AUDIO_EXTENSION)
    }


def get_headword(lemma):
    return unicodedata.normalize('NFC', lemma.get('Value').replace(COMPOUND_MARK, ''))


def get_infinitive(lemma):
    return next((text(inflection) for inflection in lemma.findall('Inflection') if inflection.get('Form') == 'infinitiv'), None)


def get_saldo_key(lemma):
    pos = SALDO_POS.get(lemma.get('Type').split(',')[0])
    headword = get_infinitive(lemma) or lemma.get('Value')
    return (unicodedata.normalize('NFC', headword.replace(COMPOUND_MARK, '').removesuffix(REFLEXIVE_SUFFIX)), pos)


def read_saldo(path):
    paradigms = collections.defaultdict(list)
    for _, entry in ET.iterparse(path):
        if entry.tag != 'LexicalEntry':
            continue
        lemma = {feat.get('att'): feat.get('val') for feat in entry.find('Lemma').iter('feat')}
        forms = [{feat.get('att'): feat.get('val') for feat in form.iter('feat')} for form in entry.findall('WordForm')]
        paradigms[(unicodedata.normalize('NFC', lemma['writtenForm']), lemma['partOfSpeech'])].extend(
            (form['writtenForm'], form['msd']) for form in forms if form['msd'] not in SALDO_COMPOUND_PARTS
        )
        entry.clear()
    return paradigms


def get_swedish_sense(lexeme):
    cycle_examples = [
        {'sv': text(example), 'id': example.get('ID'), 'note': ': '.join(filter(None, texts(cycle, 'Comment') + [text(cycle.find('Definition'))]))}
        for cycle in lexeme.findall('Cycle')
        for example in cycle.findall('Example')
    ]
    return {
        'id': lexeme.get('ID'),
        'definition': text(lexeme.find('Definition')),
        'notes': texts(lexeme, 'Comment'),
        'grammar': texts(lexeme, 'Graminfo') + [grammar for cycle in lexeme.findall('Cycle') for grammar in texts(cycle, 'Graminfo')],
        'examples': [{'sv': text(example), 'id': example.get('ID')} for example in lexeme.findall('Example')] + cycle_examples,
        'idioms': [{'sv': text(idiom), 'id': idiom.get('ID'), 'note': text(idiom.find('Definition'))} for idiom in lexeme.findall('Idiom')],
        'compounds': [{'sv': text(compound).replace(COMPOUND_MARK, ''), 'id': compound.get('ID')} for compound in lexeme.findall('Compound')],
    }


EMPTY_TARGET = {'translations': [], 'examples': {}, 'idioms': {}, 'compounds': {}}


def get_lexeme_translations(root):
    return {
        lexeme.get('ID'): {
            'translations': texts(lexeme, 'Translation'),
            'examples': {example.get('ID').split('_')[0]: text(example) for example in lexeme.iter('Example')},
            'idioms': {idiom.get('ID'): ARABIC_SEPARATOR.join(texts(idiom, 'Translation')) for idiom in lexeme.findall('Idiom')},
            'compounds': {compound.get('ID').split('_')[0]: text(compound) for compound in lexeme.findall('Compound')},
        }
        for lexeme in root
    }


def get_variant_translations(root, lexeme_by_variant):
    return {
        lexeme_by_variant[entry.get('VariantID')]: {**EMPTY_TARGET, 'translations': texts(entry, 'Translation')}
        for entry in root
        if entry.get('VariantID') in lexeme_by_variant
    }


def strip_ids(pairs):
    return [compact({key: value for key, value in pair.items() if key != 'id'}) for pair in pairs]


def get_aligned_sense(sense, target, separator):
    translate = lambda pairs, table: [compact({**pair, 'tr': table.get(pair['id'], '')}) for pair in pairs]
    return compact({
        'translation': separator.join(target['translations']),
        'definition': sense['definition'],
        'notes': sense['notes'],
        'grammar': sense['grammar'],
        'examples': strip_ids(translate(sense['examples'], target['examples'])),
        'idioms': strip_ids(translate(sense['idioms'], target['idioms'])),
        'compounds': strip_ids(translate(sense['compounds'], target['compounds'])),
    })


def get_aligned_articles(swedish_lexemes, targets, separator):
    return {
        lemma_id: [get_aligned_sense(sense, targets.get(sense['id'], EMPTY_TARGET), separator) for sense in senses]
        for lemma_id, senses in swedish_lexemes.items()
        if any(sense['id'] in targets for sense in senses)
    }


def get_bilingual_sense(word):
    base, target = word.find('BaseLang'), word.find('TargetLang')
    by_id = lambda tag: {child.get('ID'): text(child) for child in target.findall(tag)}
    pair = lambda child, table: compact({'sv': text(child).replace(COMPOUND_MARK, ''), 'tr': table.get(child.get('ID'), '')})
    target_examples, target_idioms, target_compounds = by_id('Example'), by_id('Idiom'), by_id('Compound')
    derivations = [compact({'sv': text(source), 'tr': text(translation)}) for source, translation in zip(base.findall('Derivation'), target.findall('Derivation'))]
    return compact({
        'translation': TRANSLATION_SEPARATOR.join(texts(target, 'Translation')),
        'definition': text(base.find('Meaning')),
        'notes': texts(target, 'Comment') + texts(target, 'Explanation'),
        'synonyms': texts(target, 'Synonym'),
        'antonyms': texts(target, 'Antonym'),
        'examples': [pair(child, target_examples) for child in base.findall('Example')],
        'idioms': [pair(child, target_idioms) for child in base.findall('Idiom')],
        'compounds': [pair(child, target_compounds) for child in base.findall('Compound')] + derivations,
    })


def get_bilingual_articles(root, lexeme_to_lemma, lemma_by_value):
    grouped = collections.defaultdict(list)
    for word in root:
        lemma_id = lexeme_to_lemma.get(word.get('MatchingID')) or lemma_by_value.get((word.get('Value'), word.get('Type')))
        if lemma_id is not None and word.find('BaseLang') is not None and word.find('TargetLang') is not None:
            grouped[lemma_id].append(get_bilingual_sense(word))
    return grouped


def get_translation_tokens(senses):
    return {
        normalize(token)
        for sense in senses
        for token in TRANSLATION_TOKEN_SPLIT.split(sense.get('translation', ''))
        if len(normalize(token)) >= MIN_TRANSLATION_TOKEN_LENGTH
    }


def get_article_rows(lang, articles):
    return [
        (lemma_id, lang, next((sense['translation'] for sense in senses if sense.get('translation')), None), json.dumps(senses, ensure_ascii=False, separators=(',', ':')))
        for lemma_id, senses in articles.items()
    ]


def get_translation_rows(lang, articles):
    return [(lang, token, lemma_id) for lemma_id, senses in articles.items() for token in get_translation_tokens(senses)]


def write_database(path, schema, fill):
    if os.path.exists(path):
        os.remove(path)
    connection = sqlite3.connect(path)
    connection.executescript(schema)
    fill(connection)
    connection.commit()
    connection.execute('VACUUM')
    connection.close()


def write_articles(connection, lang, articles):
    connection.executemany('INSERT INTO articles VALUES (?, ?, ?, ?)', get_article_rows(lang, articles))
    connection.executemany('INSERT OR IGNORE INTO search_translations VALUES (?, ?, ?)', get_translation_rows(lang, articles))


def publish(output, name, path):
    digest = hashlib.sha256(open(path, 'rb').read()).hexdigest()[:HASH_LENGTH]
    file_name = f'{name}.{digest}.db'
    os.replace(path, os.path.join(output, file_name))
    return {'file': file_name, 'size': os.path.getsize(os.path.join(output, file_name)), 'hash': digest}


def get_language_articles(language_format, root, swedish_lexemes, lexeme_to_lemma, lemma_by_value, lexeme_by_variant, separator):
    if language_format == WORD_FORMAT:
        return get_bilingual_articles(root, lexeme_to_lemma, lemma_by_value)
    targets = get_lexeme_translations(root) if language_format == LEXEME_FORMAT else get_variant_translations(root, lexeme_by_variant)
    return get_aligned_articles(swedish_lexemes, targets, separator)


def build_base(sources, path, lemmas, reference_lemmas, swedish_lexemes):
    audio_names = get_audio_names()
    saldo = read_saldo(os.path.join(sources, SALDO_FILE))
    lemma_rows = [
        (
            int(lemma.get('ID')),
            get_headword(lemma),
            lemma.get('Type'),
            text(lemma.find('Phonetic')) or None,
            int(lemma.get('Rank')) if lemma.get('Rank') else None,
            get_headword(lemma) if get_headword(lemma) in audio_names else None,
        )
        for lemma in lemmas
    ]
    lexin_forms = [
        (int(lemma.get('ID')), position, text(inflection), inflection.get('Form') or '', 'lexin')
        for lemma in lemmas
        for position, inflection in enumerate(lemma.findall('Inflection'))
    ]
    saldo_forms = [
        (int(lemma.get('ID')), position, form, msd, 'saldo')
        for lemma in lemmas
        for position, (form, msd) in enumerate(saldo.get(get_saldo_key(lemma), []))
    ]
    headwords = [(normalize(get_headword(lemma)), int(lemma.get('ID')), 1) for lemma in lemmas]
    ids_by_headword = collections.defaultdict(list)
    [ids_by_headword[headword].append(lemma_id) for headword, lemma_id, _ in headwords]
    references = [
        (normalize(get_headword(lemma)), target_id, 1)
        for lemma in reference_lemmas
        for reference in lemma.findall('Reference')
        for target_id in ids_by_headword[normalize(reference.get('Value').replace(COMPOUND_MARK, ''))]
    ]
    infinitives = [(normalize(get_infinitive(lemma)), int(lemma.get('ID')), 1) for lemma in lemmas if get_infinitive(lemma)]
    indexed = [
        (normalize(index.get('Value')), int(lemma.get('ID')), 0)
        for lemma in lemmas
        for index in lemma.findall('Index')
        if index.get('Value')
    ]
    paradigm = [(normalize(form), lemma_id, 0) for lemma_id, _, form, _, _ in lexin_forms + saldo_forms]
    with_folded = lambda rows: [(form, lemma_id, is_headword, fold(form)) for form, lemma_id, is_headword in rows]
    swedish_articles = {lemma_id: [get_aligned_sense(sense, EMPTY_TARGET, TRANSLATION_SEPARATOR) for sense in senses] for lemma_id, senses in swedish_lexemes.items()}
    stats = {}

    def fill(connection):
        connection.executemany('INSERT INTO lemmas VALUES (?, ?, ?, ?, ?, ?)', lemma_rows)
        connection.executemany('INSERT INTO forms VALUES (?, ?, ?, ?, ?)', lexin_forms + saldo_forms)
        connection.executemany('INSERT OR IGNORE INTO search_forms VALUES (?, ?, ?, ?)', with_folded(headwords + infinitives + references))
        connection.executemany('INSERT OR IGNORE INTO search_forms VALUES (?, ?, ?, ?)', with_folded(indexed + paradigm))
        connection.execute('CREATE INDEX idx_search_forms_folded ON search_forms(folded)')
        connection.executemany('INSERT INTO articles VALUES (?, ?, ?, ?)', get_article_rows(SWEDISH_LANG, swedish_articles))
        stats.update({
            'lemmas': len(lemma_rows),
            'referenceEntries': len(reference_lemmas),
            'referencesResolved': len({row[0] for row in references}),
            'withAudio': sum(1 for row in lemma_rows if row[5]),
            'withSaldo': sum(1 for lemma in lemmas if get_saldo_key(lemma) in saldo),
            'searchForms': connection.execute('SELECT COUNT(*) FROM search_forms').fetchone()[0],
        })
        connection.executemany('INSERT INTO meta VALUES (?, ?)', [(key, str(value)) for key, value in stats.items()])

    write_database(path, BASE_SCHEMA, fill)
    return stats


def build(sources, output):
    os.makedirs(output, exist_ok=True)
    source_path = lambda file: os.path.join(sources, os.path.basename(file))
    [download(f'{LEXIN_BASE_URL}/{file}', source_path(file)) for file in [SWEDISH_FILE] + [file for _, _, file, _ in LANGUAGES]]
    download(SALDO_URL, os.path.join(sources, SALDO_FILE))

    all_lemmas = [lemma for article in ET.parse(source_path(SWEDISH_FILE)).getroot() for lemma in article.findall('Lemma')]
    lemmas = [lemma for lemma in all_lemmas if lemma.findall('Lexeme')]
    reference_lemmas = [lemma for lemma in all_lemmas if not lemma.findall('Lexeme')]
    lexeme_to_lemma = {lexeme.get('ID'): int(lemma.get('ID')) for lemma in lemmas for lexeme in lemma.findall('Lexeme')}
    lemma_by_value = {(lemma.get('Value'), lemma.get('Type')): int(lemma.get('ID')) for lemma in lemmas}
    lexeme_by_variant = {
        variant.strip(): lexeme.get('ID')
        for lemma in lemmas
        for lexeme in lemma.findall('Lexeme')
        for variant in (lexeme.get('VariantID') or '').split(VARIANT_SEPARATOR)
        if variant.strip()
    }
    swedish_lexemes = {int(lemma.get('ID')): [get_swedish_sense(lexeme) for lexeme in lemma.findall('Lexeme')] for lemma in lemmas}

    base_path = os.path.join(output, 'base.db')
    base_stats = build_base(sources, base_path, lemmas, reference_lemmas, swedish_lexemes)
    base = {**publish(output, 'base', base_path), 'stats': base_stats}

    def build_language(code, name, file, language_format):
        separator = ARABIC_SEPARATOR if code in ARABIC_SCRIPT_LANGS else TRANSLATION_SEPARATOR
        root = ET.parse(source_path(file)).getroot()
        articles = get_language_articles(language_format, root, swedish_lexemes, lexeme_to_lemma, lemma_by_value, lexeme_by_variant, separator)
        path = os.path.join(output, f'{code}.db')
        write_database(path, PACK_SCHEMA, lambda connection: write_articles(connection, code, articles))
        return {'code': code, 'name': name, 'entries': len(articles), **publish(output, code, path)}

    languages = [build_language(*language) for language in LANGUAGES]
    manifest = {'version': base['hash'], 'base': base, 'languages': languages}
    published = {base['file'], *[language['file'] for language in languages], 'manifest.json'}
    [os.remove(os.path.join(output, file)) for file in os.listdir(output) if file not in published]
    with open(os.path.join(output, 'manifest.json'), 'w') as manifest_file:
        json.dump(manifest, manifest_file, ensure_ascii=False, indent=1)
    print(json.dumps(manifest, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
