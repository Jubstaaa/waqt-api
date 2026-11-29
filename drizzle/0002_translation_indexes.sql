PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_faq_translations` (
	`answer` text NOT NULL,
	`faq_id` text NOT NULL,
	`language` text NOT NULL,
	`question` text NOT NULL,
	PRIMARY KEY(`faq_id`, `language`)
);
--> statement-breakpoint
INSERT OR IGNORE INTO `__new_faq_translations`("answer", "faq_id", "language", "question") SELECT "answer", "faq_id", "language", "question" FROM `faq_translations`;--> statement-breakpoint
DROP TABLE `faq_translations`;--> statement-breakpoint
ALTER TABLE `__new_faq_translations` RENAME TO `faq_translations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_religious_story_translations` (
	`content` text NOT NULL,
	`description` text NOT NULL,
	`language` text NOT NULL,
	`media_url` text,
	`story_id` text NOT NULL,
	`title` text NOT NULL,
	PRIMARY KEY(`story_id`, `language`)
);
--> statement-breakpoint
INSERT OR IGNORE INTO `__new_religious_story_translations`("content", "description", "language", "media_url", "story_id", "title") SELECT "content", "description", "language", "media_url", "story_id", "title" FROM `religious_story_translations`;--> statement-breakpoint
DROP TABLE `religious_story_translations`;--> statement-breakpoint
ALTER TABLE `__new_religious_story_translations` RENAME TO `religious_story_translations`;--> statement-breakpoint
CREATE TABLE `__new_story_translations` (
	`description` text NOT NULL,
	`language` text NOT NULL,
	`story_id` text NOT NULL,
	`title` text NOT NULL,
	PRIMARY KEY(`story_id`, `language`)
);
--> statement-breakpoint
INSERT OR IGNORE INTO `__new_story_translations`("description", "language", "story_id", "title") SELECT "description", "language", "story_id", "title" FROM `story_translations`;--> statement-breakpoint
DROP TABLE `story_translations`;--> statement-breakpoint
ALTER TABLE `__new_story_translations` RENAME TO `story_translations`;--> statement-breakpoint
CREATE TABLE `__new_template_translations` (
	`language` text NOT NULL,
	`template_id` text NOT NULL,
	`text` text NOT NULL,
	PRIMARY KEY(`template_id`, `language`)
);
--> statement-breakpoint
INSERT OR IGNORE INTO `__new_template_translations`("language", "template_id", "text") SELECT "language", "template_id", "text" FROM `template_translations`;--> statement-breakpoint
DROP TABLE `template_translations`;--> statement-breakpoint
ALTER TABLE `__new_template_translations` RENAME TO `template_translations`;--> statement-breakpoint
CREATE INDEX `faqs_active_order_idx` ON `faqs` (`is_active`,`order`);--> statement-breakpoint
CREATE INDEX `religious_stories_active_order_idx` ON `religious_stories` (`is_active`,`order`);--> statement-breakpoint
CREATE INDEX `stories_active_order_idx` ON `stories` (`is_active`,`order`);--> statement-breakpoint
CREATE INDEX `templates_active_order_idx` ON `templates` (`is_active`,`order`);