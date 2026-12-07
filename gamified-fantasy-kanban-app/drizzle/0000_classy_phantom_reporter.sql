CREATE TABLE "chronicle" (
  "id" text PRIMARY KEY NOT NULL,
  "kind" text DEFAULT 'note' NOT NULL,
  "message" text NOT NULL,
  "detail" text DEFAULT '' NOT NULL,
  "xp" integer DEFAULT 0 NOT NULL,
  "gold" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "columns" (
  "id" text PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "subtitle" text DEFAULT '' NOT NULL,
  "kind" text DEFAULT 'backlog' NOT NULL,
  "accent" text DEFAULT '#f2c14e' NOT NULL,
  "rune" text DEFAULT '◈' NOT NULL,
  "position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "heroes" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text DEFAULT 'Aelar' NOT NULL,
  "epithet" text DEFAULT 'Squire of the Ember' NOT NULL,
  "level" integer DEFAULT 1 NOT NULL,
  "xp" integer DEFAULT 0 NOT NULL,
  "hp" real DEFAULT 50 NOT NULL,
  "max_hp" integer DEFAULT 50 NOT NULL,
  "mp" real DEFAULT 20 NOT NULL,
  "max_mp" integer DEFAULT 20 NOT NULL,
  "gold" integer DEFAULT 30 NOT NULL,
  "str" integer DEFAULT 5 NOT NULL,
  "int" integer DEFAULT 5 NOT NULL,
  "con" integer DEFAULT 5 NOT NULL,
  "dex" integer DEFAULT 5 NOT NULL,
  "stat_points" integer DEFAULT 0 NOT NULL,
  "streak" integer DEFAULT 0 NOT NULL,
  "best_streak" integer DEFAULT 0 NOT NULL,
  "quests_slain" integer DEFAULT 0 NOT NULL,
  "last_active_day" text,
  "buffs" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory" (
  "id" text PRIMARY KEY NOT NULL,
  "item_id" text NOT NULL,
  "qty" integer DEFAULT 1 NOT NULL,
  "equipped" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "npc_state" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text DEFAULT 'Sylphine' NOT NULL,
  "mood" text DEFAULT 'cheerful' NOT NULL,
  "line" text DEFAULT 'Well met, hero.' NOT NULL,
  "chats" integer DEFAULT 0 NOT NULL,
  "gifts_given" integer DEFAULT 0 NOT NULL,
  "last_gift_day" text,
  "last_spoken_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasks" (
  "id" text PRIMARY KEY NOT NULL,
  "column_id" text NOT NULL,
  "title" text NOT NULL,
  "notes" text DEFAULT '' NOT NULL,
  "difficulty" text DEFAULT 'medium' NOT NULL,
  "kind" text DEFAULT 'quest' NOT NULL,
  "tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "due" text,
  "position" integer DEFAULT 0 NOT NULL,
  "value" real DEFAULT 0 NOT NULL,
  "streak" integer DEFAULT 0 NOT NULL,
  "completions" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "completed_at" timestamp with time zone,
  CONSTRAINT "tasks_column_id_columns_id_fk" FOREIGN KEY ("column_id") REFERENCES "columns"("id") ON DELETE cascade
);
