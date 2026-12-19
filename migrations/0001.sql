CREATE TABLE `blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`ts` integer NOT NULL,
	`report` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`a` text NOT NULL,
	`b` text,
	`ca` text NOT NULL,
	`cb` text,
	`invite` text,
	`pingA` integer DEFAULT 0 NOT NULL,
	`pingB` integer DEFAULT 0 NOT NULL,
	`ts` integer NOT NULL,
	`msgs` text DEFAULT '[]' NOT NULL,
	`closed` integer DEFAULT 0 NOT NULL,
	`shareA` integer DEFAULT 0 NOT NULL,
	`shareB` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rooms_invite_unique` ON `rooms` (`invite`);