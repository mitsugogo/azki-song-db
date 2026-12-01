-- ローカル DB 専用の初期化 SQL（本番には適用しない）。
-- 以下の 3 テーブルは prisma/migrations より前から本番に存在し、マイグレーションでは作成されない。
-- 空の DB に `prisma migrate deploy` を適用できるよう、最初のマイグレーション時点の形で先に作る。
-- `Statistics_category_datetime_video_idx` は 20260711020000_statistics_release_lookup で追加される。
CREATE DATABASE IF NOT EXISTS `azki_song_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 既存テーブルがあると `migrate deploy` は P3005 で止まるため、Prisma の履歴テーブルを空で先に作る。
-- 定義は Prisma Migrate が MySQL で作成するものと同じ。
CREATE TABLE IF NOT EXISTS `azki_song_db`.`_prisma_migrations` (
    `id` VARCHAR(36) PRIMARY KEY NOT NULL,
    `checksum` VARCHAR(64) NOT NULL,
    `finished_at` DATETIME(3),
    `migration_name` VARCHAR(255) NOT NULL,
    `logs` TEXT,
    `rolled_back_at` DATETIME(3),
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `applied_steps_count` INTEGER UNSIGNED NOT NULL DEFAULT 0
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `azki_song_db`.`SeichiMapVisited` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `locationName` VARCHAR(191) NOT NULL,
    `visitedAt` DATETIME(3) NOT NULL,
    `note` VARCHAR(191) NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `url` VARCHAR(191) NULL,
    `locationId` VARCHAR(191) NULL,

    INDEX `SeichiMapVisited_user_visited_idx`(`userId`, `visitedAt`),
    INDEX `SeichiMapVisited_location_visitor_idx`(`locationId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `azki_song_db`.`SeichiMapShare` (
    `shareId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `nickname` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`shareId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `azki_song_db`.`statistics` (
    `id` CHAR(36) NOT NULL,
    `video_id` VARCHAR(50) NULL,
    `datetime` DATETIME(3) NOT NULL,
    `title` VARCHAR(255) NULL,
    `category` VARCHAR(50) NULL,
    `view_count` INTEGER NULL,
    `like_count` INTEGER NULL,
    `comment_count` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `statistics_video_id_datetime_idx`(`video_id`, `datetime`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
