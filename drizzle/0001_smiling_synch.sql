CREATE TABLE `answers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`userId` int NOT NULL,
	`questionId` int NOT NULL,
	`text` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `answers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`level` enum('1','2','3') NOT NULL DEFAULT '1',
	`vipStatus` boolean NOT NULL DEFAULT false,
	`vipExpiresAt` timestamp,
	`traits` json NOT NULL DEFAULT ('{}'),
	`importedProfiles` json NOT NULL DEFAULT ('[]'),
	`completedRooms` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `profiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `questionPacks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`level` enum('1','2','3') NOT NULL DEFAULT '1',
	`gradientStart` varchar(7) NOT NULL DEFAULT '#1a1a1a',
	`gradientEnd` varchar(7) NOT NULL DEFAULT '#2a2a2a',
	`accentColor` varchar(7) NOT NULL DEFAULT '#c6a36a',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questionPacks_id` PRIMARY KEY(`id`),
	CONSTRAINT `questionPacks_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`packId` int NOT NULL,
	`chapter` int NOT NULL,
	`questionNumber` int NOT NULL,
	`text` text NOT NULL,
	`hint` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roomHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`creatorId` int NOT NULL,
	`partnerId` int NOT NULL,
	`packId` int NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roomHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(6) NOT NULL,
	`creatorId` int NOT NULL,
	`partnerId` int,
	`packId` int NOT NULL,
	`currentChapter` int NOT NULL DEFAULT 1,
	`creatorChapterProgress` int NOT NULL DEFAULT 0,
	`partnerChapterProgress` int NOT NULL DEFAULT 0,
	`status` enum('waiting','active','completed','abandoned') NOT NULL DEFAULT 'waiting',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`expiresAt` timestamp,
	CONSTRAINT `rooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `rooms_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `sessionState` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomId` int NOT NULL,
	`creatorCompletedChapters` json NOT NULL DEFAULT ('[]'),
	`partnerCompletedChapters` json NOT NULL DEFAULT ('[]'),
	`creatorRevealedChapters` json NOT NULL DEFAULT ('[]'),
	`partnerRevealedChapters` json NOT NULL DEFAULT ('[]'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sessionState_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessionState_roomId_unique` UNIQUE(`roomId`)
);
--> statement-breakpoint
CREATE TABLE `vipSubscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subscriptionType` enum('monthly','yearly','lifetime') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'ZAR',
	`status` enum('active','cancelled','expired') NOT NULL DEFAULT 'active',
	`startDate` timestamp NOT NULL DEFAULT (now()),
	`renewalDate` timestamp,
	`cancelledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vipSubscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `vipSubscriptions_userId_unique` UNIQUE(`userId`)
);
