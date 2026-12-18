CREATE TYPE "public"."play_status" AS ENUM('in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."step_outcome" AS ENUM('solved', 'timeout', 'attempts_exhausted');--> statement-breakpoint
CREATE TYPE "public"."step_type" AS ENUM('logic', 'walking');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('user', 'superadmin');--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "play_steps" (
	"play_id" uuid NOT NULL,
	"step_id" uuid NOT NULL,
	"outcome" "step_outcome" NOT NULL,
	"wrong_attempts" integer NOT NULL,
	"points" integer NOT NULL,
	"duration_sec" integer NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "play_steps_play_id_step_id_pk" PRIMARY KEY("play_id","step_id")
);
--> statement-breakpoint
CREATE TABLE "plays" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quest_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"nickname" text,
	"status" "play_status" DEFAULT 'in_progress' NOT NULL,
	"is_ranked" boolean NOT NULL,
	"step_index" integer DEFAULT 0 NOT NULL,
	"step_started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"wrong_attempts" integer DEFAULT 0 NOT NULL,
	"duration_sec" integer,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "quests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"intro_text" text DEFAULT '' NOT NULL,
	"outro_text" text DEFAULT '' NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"show_stats" boolean DEFAULT true NOT NULL,
	"show_top3" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quests_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"abandoned_play_retention_days" integer DEFAULT 7 NOT NULL,
	"completed_play_retention_days" integer DEFAULT 365 NOT NULL,
	"max_quests_per_user" integer DEFAULT 20 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	CONSTRAINT "settings_singleton" CHECK ("settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quest_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"type" "step_type" NOT NULL,
	"question" text NOT NULL,
	"image_key" text,
	"answers" text[] NOT NULL,
	"fuzzy" boolean DEFAULT true NOT NULL,
	"time_limit_sec" integer,
	"max_attempts" integer,
	"points" integer NOT NULL,
	"wrong_penalty" integer DEFAULT 0 NOT NULL,
	"hints" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'user' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_steps" ADD CONSTRAINT "play_steps_play_id_plays_id_fk" FOREIGN KEY ("play_id") REFERENCES "public"."plays"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "play_steps" ADD CONSTRAINT "play_steps_step_id_steps_id_fk" FOREIGN KEY ("step_id") REFERENCES "public"."steps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plays" ADD CONSTRAINT "plays_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "steps" ADD CONSTRAINT "steps_quest_id_quests_id_fk" FOREIGN KEY ("quest_id") REFERENCES "public"."quests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auth_sessions_user_id_index" ON "auth_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_sessions_expires_at_index" ON "auth_sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "play_steps_step_id_index" ON "play_steps" USING btree ("step_id");--> statement-breakpoint
CREATE INDEX "plays_quest_id_player_id_index" ON "plays" USING btree ("quest_id","player_id");--> statement-breakpoint
CREATE INDEX "plays_started_at_index" ON "plays" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "plays_leaderboard_idx" ON "plays" USING btree ("quest_id","score" DESC NULLS FIRST,"duration_sec","id") WHERE "plays"."status" = 'completed' AND "plays"."is_ranked";--> statement-breakpoint
CREATE INDEX "quests_author_id_index" ON "quests" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "steps_quest_id_position_index" ON "steps" USING btree ("quest_id","position");