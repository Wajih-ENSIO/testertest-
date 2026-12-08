ALTER TABLE "tasks" ADD COLUMN "priority" text DEFAULT 'normal' NOT NULL;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "estimate_minutes" integer;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "attribute" text;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "subtasks" jsonb DEFAULT '[]'::jsonb NOT NULL;
