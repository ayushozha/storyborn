CREATE TABLE "story_horizon" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"tagline" text NOT NULL,
	"category" text NOT NULL,
	"image_path" text NOT NULL,
	"accent" text NOT NULL,
	"glyph" text NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
