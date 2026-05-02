export type StoryFormatId =
  | 'manga'
  | 'manhwa'
  | 'manhua'
  | 'webtoon'
  | 'comic-book'
  | 'graphic-novel'
  | 'novel'
  | 'light-novel'
  | 'web-novel'
  | 'short-story'
  | 'anime'
  | 'animation'
  | 'short-film'
  | 'movie'
  | 'tv-series';

export type StoryFormatGroup = 'comics' | 'prose' | 'animated' | 'live-action';

export interface StoryFormat {
  readonly id: StoryFormatId;
  readonly name: string;
  readonly tagline: string;
  readonly group: StoryFormatGroup;
  readonly imageSrc: string;
  readonly accent: string;
  readonly glyph: string;
}

export type StoryBlockId =
  | 'characters'
  | 'world'
  | 'locations'
  | 'items'
  | 'factions'
  | 'creatures'
  | 'magic-system'
  | 'lore'
  | 'timeline'
  | 'relationships';

export interface StoryBlock {
  readonly id: StoryBlockId;
  readonly name: string;
  readonly tagline: string;
  readonly imageSrc: string;
  readonly accent: string;
  readonly glyph: string;
}

export type HorizonCategory = 'format' | 'block';

export interface StoryHorizonItem {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly category: HorizonCategory;
  readonly imageSrc: string;
  readonly accent: string;
  readonly glyph: string;
}

export interface NewStorySelection {
  readonly format: StoryFormatId | null;
  readonly block: StoryBlockId | null;
}
