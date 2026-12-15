CREATE TABLE `activity_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`action` text NOT NULL,
	`entity` text,
	`detail` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `book_parts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`book_id` integer NOT NULL,
	`name` text NOT NULL,
	`start_page` integer DEFAULT 1,
	`end_page` integer DEFAULT 1,
	`binding` text DEFAULT 'small',
	`mode` text DEFAULT 'bw',
	`duplex` integer DEFAULT true,
	`notes` text,
	`custom_price` text,
	`file_name` text,
	`file_path` text,
	`page_count` integer DEFAULT 0,
	`sheets` integer DEFAULT 0,
	`sort_order` integer DEFAULT 0,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `book_parts_book_idx` ON `book_parts` (`book_id`);--> statement-breakpoint
CREATE TABLE `books` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`stage_id` integer NOT NULL,
	`grade_id` integer NOT NULL,
	`subject_id` integer NOT NULL,
	`academic_year` text DEFAULT '2025/2026',
	`solved` integer DEFAULT false,
	`color_print` integer DEFAULT false,
	`booklet` integer DEFAULT false,
	`description` text,
	`print_notes` text,
	`page_count` integer DEFAULT 0,
	`cover` text,
	`thumbnail` text,
	`file_name` text,
	`file_path` text,
	`file_size` integer DEFAULT 0,
	`fixed_price` text,
	`print_count` integer DEFAULT 0,
	`favorite` integer DEFAULT false,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`stage_id`) REFERENCES `educational_stages`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`grade_id`) REFERENCES `grades`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `books_grade_idx` ON `books` (`grade_id`);--> statement-breakpoint
CREATE TABLE `educational_stages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `favorites` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`book_id` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `favorites_book_id_unique` ON `favorites` (`book_id`);--> statement-breakpoint
CREATE TABLE `grades` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stage_id` integer NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer DEFAULT 0,
	FOREIGN KEY (`stage_id`) REFERENCES `educational_stages`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `grades_stage_idx` ON `grades` (`stage_id`);--> statement-breakpoint
CREATE TABLE `inventory_transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`material_id` integer NOT NULL,
	`type` text NOT NULL,
	`qty` text NOT NULL,
	`cost` text DEFAULT '0',
	`note` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `inv_txn_material_idx` ON `inventory_transactions` (`material_id`);--> statement-breakpoint
CREATE TABLE `materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`category` text DEFAULT 'paper',
	`unit` text DEFAULT 'unit',
	`stock` text DEFAULT '0',
	`min_stock` text DEFAULT '0',
	`unit_cost` text DEFAULT '0'
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`book_id` integer,
	`part_id` integer,
	`label` text NOT NULL,
	`subject` text,
	`qty` integer DEFAULT 1,
	`sheets` integer DEFAULT 0,
	`mode` text DEFAULT 'bw',
	`binding` text DEFAULT 'small',
	`unit_price` text DEFAULT '0',
	`line_total` text DEFAULT '0',
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`part_id`) REFERENCES `book_parts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_items_book_idx` ON `order_items` (`book_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_no` text NOT NULL,
	`status` text DEFAULT 'new',
	`subtotal` text DEFAULT '0',
	`discount_pct` text DEFAULT '0',
	`discount_amount` text DEFAULT '0',
	`total` text DEFAULT '0',
	`material_cost` text DEFAULT '0',
	`profit` text DEFAULT '0',
	`payment_status` text DEFAULT 'unpaid',
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`confirmed_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_no_unique` ON `orders` (`order_no`);--> statement-breakpoint
CREATE INDEX `orders_created_idx` ON `orders` (`created_at`);--> statement-breakpoint
CREATE TABLE `pdf_versions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`book_id` integer NOT NULL,
	`version` integer DEFAULT 1,
	`file_name` text,
	`file_path` text,
	`file_size` integer DEFAULT 0,
	`note` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `pdf_versions_book_idx` ON `pdf_versions` (`book_id`);--> statement-breakpoint
CREATE TABLE `printing_operations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`book_id` integer,
	`part_id` integer,
	`label` text NOT NULL,
	`pages` integer DEFAULT 0,
	`sheets` integer DEFAULT 0,
	`mode` text DEFAULT 'bw',
	`binding` text DEFAULT 'small',
	`cost` text DEFAULT '0',
	`status` text DEFAULT 'prepared',
	`printer` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`confirmed_at` integer,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`part_id`) REFERENCES `book_parts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `printing_created_idx` ON `printing_operations` (`created_at`);--> statement-breakpoint
CREATE TABLE `sales` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` integer NOT NULL,
	`amount` text DEFAULT '0',
	`discount` text DEFAULT '0',
	`material_cost` text DEFAULT '0',
	`gross_profit` text DEFAULT '0',
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sales_order_id_unique` ON `sales` (`order_id`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stage_id` integer NOT NULL,
	`name` text NOT NULL,
	`sort_order` integer DEFAULT 0,
	FOREIGN KEY (`stage_id`) REFERENCES `educational_stages`(`id`) ON UPDATE no action ON DELETE cascade
);
