const CODE_SEPARATOR = '-';

export type ParsedGroupCode = { animalId: string | null; digits: string };

export const getParsedGroupCode = (code: string): ParsedGroupCode => {
  const separatorIndex = code.indexOf(CODE_SEPARATOR);
  return separatorIndex === -1 ? { animalId: null, digits: code } : { animalId: code.slice(0, separatorIndex), digits: code.slice(separatorIndex + 1) };
};

export const getGroupCode = (animalId: string, digits: string): string => `${animalId}${CODE_SEPARATOR}${digits}`;
