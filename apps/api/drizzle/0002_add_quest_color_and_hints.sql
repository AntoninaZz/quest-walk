CREATE TYPE "public"."quest_color" AS ENUM('emerald', 'teal', 'sky', 'blue', 'indigo', 'violet', 'pink', 'rose', 'orange', 'amber');--> statement-breakpoint
ALTER TABLE "play_steps" ADD COLUMN "hints_used" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "plays" ADD COLUMN "hints_taken" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "quests" ADD COLUMN "color" "quest_color" DEFAULT 'emerald' NOT NULL;