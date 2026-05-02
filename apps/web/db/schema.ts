import { pgTable, text, integer, timestamp } from 'drizzle-orm/pg-core';

export const storyFormats = pgTable('story_formats', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  groupKey: text('group_key').notNull(),
  imagePath: text('image_path').notNull(),
  accent: text('accent').notNull(),
  glyph: text('glyph').notNull(),
  sortOrder: integer('sort_order').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export const storyBlocks = pgTable('story_blocks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  imagePath: text('image_path').notNull(),
  accent: text('accent').notNull(),
  glyph: text('glyph').notNull(),
  sortOrder: integer('sort_order').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export const storyHorizon = pgTable('story_horizon', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  category: text('category').notNull(),
  imagePath: text('image_path').notNull(),
  accent: text('accent').notNull(),
  glyph: text('glyph').notNull(),
  sortOrder: integer('sort_order').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export type StoryFormatRow = typeof storyFormats.$inferSelect;
export type StoryBlockRow = typeof storyBlocks.$inferSelect;
export type StoryHorizonRow = typeof storyHorizon.$inferSelect;
