CREATE TABLE `limits` (
	`id` text PRIMARY KEY NOT NULL,
	`ts` integer NOT NULL,
	`hits` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
