CREATE TABLE `bookmarks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`questionId` int NOT NULL,
	`packId` int NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookmarks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessionSummaries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`creatorId` int NOT NULL,
	`partnerId` int NOT NULL,
	`packId` int NOT NULL,
	`totalQuestionsAnswered` int NOT NULL,
	`timeSpentMinutes` int NOT NULL,
	`emotionalJourneyData` json NOT NULL DEFAULT ('{}'),
	`keyThemes` json NOT NULL DEFAULT ('[]'),
	`compatibilityScore` decimal(5,2),
	`insights` json NOT NULL DEFAULT ('{}'),
	`sharedSummary` text,
	`creatorPrivateSummary` text,
	`partnerPrivateSummary` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessionSummaries_id` PRIMARY KEY(`id`)
);
