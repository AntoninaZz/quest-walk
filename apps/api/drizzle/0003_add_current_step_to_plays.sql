ALTER TABLE "plays" ADD COLUMN "current_step_id" uuid;--> statement-breakpoint
ALTER TABLE "plays" ADD CONSTRAINT "plays_current_step_id_steps_id_fk" FOREIGN KEY ("current_step_id") REFERENCES "public"."steps"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "plays_current_step_id_index" ON "plays" USING btree ("current_step_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plays_ranked_player_idx" ON "plays" USING btree ("quest_id","player_id") WHERE "plays"."is_ranked";--> statement-breakpoint
-- Plays in progress move from a step position to the step itself.
UPDATE "plays" p SET "current_step_id" = s."id" FROM "steps" s WHERE p."status" = 'in_progress' AND s."quest_id" = p."quest_id" AND s."position" = p."step_index";
