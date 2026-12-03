CREATE TABLE `careerStates` (
	`userId` int NOT NULL,
	`state` json NOT NULL,
	`updateAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `careerStates_userId` PRIMARY KEY(`userId`)
);
--> statement-breakpoint
ALTER TABLE `careerStates` ADD CONSTRAINT `careerStates_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;