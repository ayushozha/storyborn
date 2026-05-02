import type {
  StoryBlock,
  StoryFormat,
  StoryFormatGroup,
  StoryHorizonItem
} from './types';

export const STORY_FORMATS: readonly StoryFormat[] = [
  // Comics
  {
    id: 'manga',
    name: 'Manga',
    tagline: 'Black-and-white panels, right-to-left',
    group: 'comics',
    imageSrc: '/new-story/formats/manga.png',
    accent: '#ff5a2c',
    glyph: '漫'
  },
  {
    id: 'manhwa',
    name: 'Manhwa',
    tagline: 'Korean color comic, vertical scroll',
    group: 'comics',
    imageSrc: '/new-story/formats/manhwa.png',
    accent: '#8f75ff',
    glyph: '만'
  },
  {
    id: 'manhua',
    name: 'Manhua',
    tagline: 'Chinese color comic',
    group: 'comics',
    imageSrc: '/new-story/formats/manhua.png',
    accent: '#f4b85b',
    glyph: '漫'
  },
  {
    id: 'webtoon',
    name: 'Webtoon',
    tagline: 'Mobile-first vertical scroll',
    group: 'comics',
    imageSrc: '/new-story/formats/webtoon.png',
    accent: '#69e7ff',
    glyph: '纵'
  },
  {
    id: 'comic-book',
    name: 'Comic Book',
    tagline: 'Single issue, Western format',
    group: 'comics',
    imageSrc: '/new-story/formats/comic-book.png',
    accent: '#ff6eb6',
    glyph: '册'
  },
  {
    id: 'graphic-novel',
    name: 'Graphic Novel',
    tagline: 'Long-form sequential art',
    group: 'comics',
    imageSrc: '/new-story/formats/graphic-novel.png',
    accent: '#80efb4',
    glyph: '卷'
  },

  // Prose
  {
    id: 'novel',
    name: 'Novel',
    tagline: 'Full-length prose',
    group: 'prose',
    imageSrc: '/new-story/formats/novel.png',
    accent: '#f4b85b',
    glyph: '文'
  },
  {
    id: 'light-novel',
    name: 'Light Novel',
    tagline: 'Illustrated prose, fast pacing',
    group: 'prose',
    imageSrc: '/new-story/formats/light-novel.png',
    accent: '#8f75ff',
    glyph: '軽'
  },
  {
    id: 'web-novel',
    name: 'Web Novel',
    tagline: 'Serialized, chapter-by-chapter',
    group: 'prose',
    imageSrc: '/new-story/formats/web-novel.png',
    accent: '#69e7ff',
    glyph: '網'
  },
  {
    id: 'short-story',
    name: 'Short Story',
    tagline: 'A single contained beat',
    group: 'prose',
    imageSrc: '/new-story/formats/short-story.png',
    accent: '#ff5a2c',
    glyph: '短'
  },

  // Animated
  {
    id: 'anime',
    name: 'Anime',
    tagline: 'Japanese animation, episodic',
    group: 'animated',
    imageSrc: '/new-story/formats/anime.png',
    accent: '#ff5a2c',
    glyph: '動'
  },
  {
    id: 'animation',
    name: 'Animation',
    tagline: 'Western 2D / 3D animation',
    group: 'animated',
    imageSrc: '/new-story/formats/animation.png',
    accent: '#80efb4',
    glyph: '画'
  },
  {
    id: 'short-film',
    name: 'Short Film',
    tagline: 'Under fifteen minutes',
    group: 'animated',
    imageSrc: '/new-story/formats/short-film.png',
    accent: '#f4b85b',
    glyph: '映'
  },

  // Live action
  {
    id: 'movie',
    name: 'Movie',
    tagline: 'Feature-length cinema',
    group: 'live-action',
    imageSrc: '/new-story/formats/movie.png',
    accent: '#8f75ff',
    glyph: '影'
  },
  {
    id: 'tv-series',
    name: 'TV Series',
    tagline: 'Multi-episode television',
    group: 'live-action',
    imageSrc: '/new-story/formats/tv-series.png',
    accent: '#69e7ff',
    glyph: '劇'
  }
];

export const STORY_BLOCKS: readonly StoryBlock[] = [
  {
    id: 'characters',
    name: 'Characters',
    tagline: 'Cast, archetypes, and voices',
    imageSrc: '/new-story/blocks/characters.png',
    accent: '#ff5a2c',
    glyph: '人'
  },
  {
    id: 'world',
    name: 'World',
    tagline: 'Genre, tone, and the rules',
    imageSrc: '/new-story/blocks/world.png',
    accent: '#8f75ff',
    glyph: '界'
  },
  {
    id: 'locations',
    name: 'Locations',
    tagline: 'Cities, dungeons, and stages',
    imageSrc: '/new-story/blocks/locations.png',
    accent: '#69e7ff',
    glyph: '地'
  },
  {
    id: 'items',
    name: 'Items',
    tagline: 'Artifacts, weapons, props',
    imageSrc: '/new-story/blocks/items.png',
    accent: '#f4b85b',
    glyph: '物'
  },
  {
    id: 'factions',
    name: 'Factions',
    tagline: 'Guilds, houses, and orders',
    imageSrc: '/new-story/blocks/factions.png',
    accent: '#80efb4',
    glyph: '派'
  },
  {
    id: 'creatures',
    name: 'Creatures',
    tagline: 'Monsters, beasts, species',
    imageSrc: '/new-story/blocks/creatures.png',
    accent: '#ff6eb6',
    glyph: '獣'
  },
  {
    id: 'magic-system',
    name: 'Magic System',
    tagline: 'Powers, costs, and limits',
    imageSrc: '/new-story/blocks/magic-system.png',
    accent: '#8f75ff',
    glyph: '魔'
  },
  {
    id: 'lore',
    name: 'Lore',
    tagline: 'History and mythology',
    imageSrc: '/new-story/blocks/lore.png',
    accent: '#f4b85b',
    glyph: '史'
  },
  {
    id: 'timeline',
    name: 'Timeline',
    tagline: 'Key events and arcs',
    imageSrc: '/new-story/blocks/timeline.png',
    accent: '#69e7ff',
    glyph: '時'
  },
  {
    id: 'relationships',
    name: 'Relationships',
    tagline: 'Bonds, rivalries, betrayals',
    imageSrc: '/new-story/blocks/relationships.png',
    accent: '#ff5a2c',
    glyph: '縁'
  }
];

export const STORY_HORIZON: readonly StoryHorizonItem[] = [
  // Future formats
  {
    id: 'visual-novel',
    name: 'Visual Novel',
    tagline: 'Branching paths, sprites, choice',
    category: 'format',
    imageSrc: '/new-story/horizon/visual-novel.png',
    accent: '#8f75ff',
    glyph: '択'
  },
  {
    id: 'audio-drama',
    name: 'Audio Drama',
    tagline: 'Theatre of the ear',
    category: 'format',
    imageSrc: '/new-story/horizon/audio-drama.png',
    accent: '#69e7ff',
    glyph: '音'
  },
  {
    id: 'stage-play',
    name: 'Stage Play',
    tagline: 'Live, blocked, breathing',
    category: 'format',
    imageSrc: '/new-story/horizon/stage-play.png',
    accent: '#f4b85b',
    glyph: '舞'
  },
  {
    id: 'interactive-fiction',
    name: 'Interactive Fiction',
    tagline: 'Reader as protagonist',
    category: 'format',
    imageSrc: '/new-story/horizon/interactive-fiction.png',
    accent: '#80efb4',
    glyph: '対'
  },
  {
    id: 'documentary',
    name: 'Documentary',
    tagline: 'Truth, framed',
    category: 'format',
    imageSrc: '/new-story/horizon/documentary.png',
    accent: '#ff6eb6',
    glyph: '記'
  },

  // Future building blocks
  {
    id: 'languages',
    name: 'Languages',
    tagline: 'Tongues, scripts, idiom',
    category: 'block',
    imageSrc: '/new-story/horizon/languages.png',
    accent: '#69e7ff',
    glyph: '語'
  },
  {
    id: 'religions',
    name: 'Religions',
    tagline: 'Faiths and orders',
    category: 'block',
    imageSrc: '/new-story/horizon/religions.png',
    accent: '#f4b85b',
    glyph: '信'
  },
  {
    id: 'technology',
    name: 'Technology',
    tagline: 'Tools that bend the world',
    category: 'block',
    imageSrc: '/new-story/horizon/technology.png',
    accent: '#69e7ff',
    glyph: '技'
  },
  {
    id: 'maps',
    name: 'Maps',
    tagline: 'Cartography of the imagined',
    category: 'block',
    imageSrc: '/new-story/horizon/maps.png',
    accent: '#80efb4',
    glyph: '図'
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    tagline: 'Mounts, ships, machines',
    category: 'block',
    imageSrc: '/new-story/horizon/vehicles.png',
    accent: '#ff5a2c',
    glyph: '車'
  },
  {
    id: 'music',
    name: 'Music',
    tagline: 'Score, leitmotif, mood',
    category: 'block',
    imageSrc: '/new-story/horizon/music.png',
    accent: '#ff6eb6',
    glyph: '楽'
  },
  {
    id: 'themes',
    name: 'Themes',
    tagline: 'What the story is really about',
    category: 'block',
    imageSrc: '/new-story/horizon/themes.png',
    accent: '#8f75ff',
    glyph: '主'
  }
];

export const FORMAT_GROUP_LABEL: Record<StoryFormatGroup, string> = {
  comics: 'Comics',
  prose: 'Prose',
  animated: 'Animated',
  'live-action': 'Live action'
};

export const FORMAT_GROUP_ORDER: readonly StoryFormatGroup[] = [
  'comics',
  'prose',
  'animated',
  'live-action'
];
