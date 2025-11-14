CREATE TABLE `petitionSignatures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`message` text,
	`country` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `petitionSignatures_id` PRIMARY KEY(`id`),
	CONSTRAINT `petitionSignatures_email_unique` UNIQUE(`email`)
);
