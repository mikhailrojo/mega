export type HatId = 'cap' | 'crown' | 'party' | 'beanie' | 'bow' | 'headphones';
export type GlassesId = 'round' | 'sun' | 'heart' | 'star' | 'goggles';

export type Look = { hatId: HatId | null; glassesId: GlassesId | null; color: string | null };

export const EMPTY_LOOK: Look = { hatId: null, glassesId: null, color: null };

export const HAT_IDS: HatId[] = ['cap', 'crown', 'party', 'beanie', 'bow', 'headphones'];
export const GLASSES_IDS: GlassesId[] = ['round', 'sun', 'heart', 'star', 'goggles'];
export const LOOK_COLORS = ['#F6EFE6', '#FFE1DA', '#FFE9B8', '#DDF3D2', '#D6ECFF', '#E6DDFB', '#FBD9EC', '#E5E5EA'];

const getIsListed = <Item extends string>(items: Item[], value: unknown): value is Item => items.some((item) => item === value);

export const getLook = (value: { hatId?: unknown; glassesId?: unknown; color?: unknown }): Look => ({
  hatId: getIsListed(HAT_IDS, value.hatId) ? value.hatId : null,
  glassesId: getIsListed(GLASSES_IDS, value.glassesId) ? value.glassesId : null,
  color: getIsListed(LOOK_COLORS, value.color) ? value.color : null,
});
