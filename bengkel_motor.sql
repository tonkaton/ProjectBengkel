-- Dump basis data bengkel_motor
-- Aplikasi Bengkel Motor berbasis web
--
-- Dibuat ulang pada 16 Desember 2026 dari basis data yang sedang berjalan.
-- Dump sebelumnya dibuat 31 Januari 2026, sebelum fitur booking servis dan
-- project custom ada, sehingga tiga tabel (bookings, proposals,
-- proposal_items) dan dua kolom pada transactions (queue_number, ProposalId)
-- belum tercatat di sana.
--
-- Index dan foreign key ganda hasil sequelize.sync({ alter: true }) yang
-- dijalankan berulang kali sudah dibuang; tiap index dan tiap foreign key
-- kini hanya ditulis satu kali.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `bookings`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL,
  `motor_type` varchar(255) NOT NULL,
  `service_type` varchar(255) NOT NULL,
  `booking_date` date NOT NULL,
  `complaint` text,
  `status` enum('Pending','Processed','Cancelled') DEFAULT 'Pending',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
DROP TABLE IF EXISTS `loyaltypoints`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loyaltypoints` (
  `id` int NOT NULL AUTO_INCREMENT,
  `points` int DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_userid` (`UserId`),
  CONSTRAINT `fk_loyaltypoints_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `loyaltypoints` DISABLE KEYS */;
INSERT INTO `loyaltypoints` VALUES (1,415,'2026-01-22 07:46:22','2026-01-30 18:17:50',2),(3,255,'2026-01-28 22:29:44','2026-01-30 23:18:51',5),(4,210,'2026-01-30 22:26:29','2026-01-30 22:57:58',6);
/*!40000 ALTER TABLE `loyaltypoints` ENABLE KEYS */;
DROP TABLE IF EXISTS `maintenances`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `maintenances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `motor_name` varchar(255) NOT NULL,
  `service_date` datetime NOT NULL,
  `next_service` datetime NOT NULL,
  `note` text,
  `reminder_h7` tinyint(1) DEFAULT '0',
  `reminder_h3` tinyint(1) DEFAULT '0',
  `reminder_h1` tinyint(1) DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `UserId` (`UserId`),
  CONSTRAINT `fk_maintenances_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `maintenances` DISABLE KEYS */;
INSERT INTO `maintenances` VALUES (1,'Honda Vario 160 CBS','2026-02-10 00:00:00','2026-05-10 00:00:00','Ganti oli + tune up + cek CVT',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(2,'Yamaha NMAX 155','2026-01-15 00:00:00','2026-04-15 00:00:00','Servis rem + ganti kampas',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(3,'Honda Beat Street','2025-12-20 00:00:00','2026-03-20 00:00:00','Full servis besar + ganti filter udara',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(4,'Suzuki Nex II','2026-03-05 00:00:00','2026-06-05 00:00:00','Ganti aki + cek karburator',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(5,'Yamaha Aerox 155','2026-02-01 00:00:00','2026-05-01 00:00:00','Ganti ban belakang + balancing',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(6,'Honda PCX 160','2026-04-10 00:00:00','2026-07-10 00:00:00','Servis CVT + ganti oli gear',0,0,0,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(59,'Honda  CBR1000RR (B 3421 HR)','2026-01-30 22:30:21','2026-01-31 07:00:00','Ganti oli ',0,0,0,'2026-01-30 22:30:21','2026-01-30 22:30:21',6),(60,'Suzuki Hayabusa 1000cc (B 1754 RE)','2026-01-30 22:37:39','2026-01-31 07:00:00','Tune up',0,0,0,'2026-01-30 22:37:39','2026-01-30 22:37:39',6),(62,'Kawasaki  Ninja 1000cc (B 2341 HQ)','2026-01-30 22:40:39','2026-01-31 07:00:00','Pergantian Lampu Relay',0,0,0,'2026-01-30 22:40:39','2026-01-30 22:40:39',6),(63,'Honda Astrea (B 5723 FG)','2026-01-30 22:59:56','2026-01-31 07:00:00','Wajib Ganti oli setelah Rayen',0,0,0,'2026-01-30 22:59:56','2026-01-30 22:59:56',6),(64,'Honda Beat ESP (B 9078 AW)','2026-01-30 23:18:21','2026-01-31 07:00:00','Ganti oli ',0,0,0,'2026-01-30 23:18:21','2026-01-30 23:18:21',5);
/*!40000 ALTER TABLE `maintenances` ENABLE KEYS */;
DROP TABLE IF EXISTS `proposal_items`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proposal_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(255) NOT NULL,
  `type` enum('Part','Service') DEFAULT 'Part',
  `price` int NOT NULL DEFAULT '0',
  `qty` int NOT NULL DEFAULT '1',
  `subtotal` int DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `ProposalId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ProposalId` (`ProposalId`),
  CONSTRAINT `fk_proposal_items_proposalid` FOREIGN KEY (`ProposalId`) REFERENCES `proposals` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `proposal_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `proposal_items` ENABLE KEYS */;
DROP TABLE IF EXISTS `proposals`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proposals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `status` enum('Draft','Sent','Accepted','Rejected','Converted') DEFAULT 'Draft',
  `admin_note` text,
  `grand_total` int DEFAULT '0',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  `VehicleId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `UserId` (`UserId`),
  KEY `VehicleId` (`VehicleId`),
  CONSTRAINT `fk_proposals_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_proposals_vehicleid` FOREIGN KEY (`VehicleId`) REFERENCES `vehicles` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `proposals` DISABLE KEYS */;
/*!40000 ALTER TABLE `proposals` ENABLE KEYS */;
DROP TABLE IF EXISTS `pushsubscriptions`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pushsubscriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subscription` json NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `UserId` (`UserId`),
  CONSTRAINT `fk_pushsubscriptions_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `pushsubscriptions` DISABLE KEYS */;
INSERT INTO `pushsubscriptions` VALUES (1,'{\"keys\": {\"auth\": \"dummy-auth-key\", \"p256dh\": \"dummy-p256dh-key\"}, \"endpoint\": \"https://example-push-service.com/send\"}','2026-01-22 07:46:22','2026-01-22 07:46:22',2);
/*!40000 ALTER TABLE `pushsubscriptions` ENABLE KEYS */;
DROP TABLE IF EXISTS `rewards`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rewards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `points_needed` int NOT NULL,
  `stock` int DEFAULT '100',
  `description` text,
  `is_active` tinyint(1) DEFAULT '1',
  `image_url` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `rewards` DISABLE KEYS */;
INSERT INTO `rewards` VALUES (1,'Diskon 20% Full Servis Besar',300,50,'Potongan 25% untuk servis lengkap',1,NULL,'2026-01-22 07:46:22','2026-01-28 23:36:19'),(3,'Diskon 10 % Servis Cvt + TB ( Throttle Body)',100,9,'Potongan Diskon 10% Servis CVT + TB',1,NULL,'2026-01-22 07:46:22','2026-01-30 23:18:51'),(5,'Diskon 5% Downsize Shock depan ',50,19,'Diskon 5% Downsize Shock depan ',1,NULL,'2026-01-22 07:46:22','2026-01-30 14:43:20'),(6,'Pengecekan Kerusakan Kendaraan Gratis',20,100,'Pengecekan Kendaraan Gratis',1,NULL,'2026-01-22 07:46:22','2026-07-02 08:58:17'),(9,'Gratis Ganti Oli 1x',500,9,'Kumpulkan sampai 500 POIN akan mendapatkan reward ini',1,NULL,'2026-01-29 00:25:09','2026-01-30 18:17:50');
/*!40000 ALTER TABLE `rewards` ENABLE KEYS */;
DROP TABLE IF EXISTS `services`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` int NOT NULL,
  `points` int DEFAULT '0',
  `duration` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Service + Ganti Oli',70000,5,'15  Menit','2026-01-22 07:46:22','2026-01-29 00:26:16'),(2,'Tune Up + Cek Injeksi/Karburator ',150000,20,'2 Jam','2026-01-22 07:46:22','2026-01-29 00:26:55'),(4,'Jasa Pemasangan Variasi Motor',50000,5,'30 Menit','2026-01-22 07:46:22','2026-01-29 00:29:43'),(5,'Full Servis Besar (Oli + Filter + Throttle body + Tune Up)',500000,100,'5 - 6 jam ','2026-01-22 07:46:22','2026-01-29 00:34:20'),(8,'Bore up 200cc Motor Matic (Honda)',4000000,500,'1-2 Hari','2026-01-22 07:46:22','2026-01-29 00:36:30'),(9,'Servis CVT (Vario/NMAX/Aerox)',200000,25,'1 jam','2026-01-22 07:46:22','2026-01-22 07:46:22'),(10,'Bore up 200cc Motor Matic (Yamaha)',6000000,500,'2-3 Hari','2026-01-22 07:46:22','2026-01-29 00:37:32'),(12,'Bore up Harian All Matic',2000000,200,'1 Hari','2026-01-29 00:38:34','2026-01-29 00:38:34');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
DROP TABLE IF EXISTS `transactions`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `amount` int NOT NULL,
  `points_earned` int DEFAULT '0',
  `status` enum('Menunggu','Proses','Selesai') DEFAULT 'Menunggu',
  `note` text,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  `ServiceId` int DEFAULT NULL,
  `queue_number` varchar(255) DEFAULT NULL,
  `ProposalId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_queue_number` (`queue_number`),
  KEY `UserId` (`UserId`),
  KEY `ServiceId` (`ServiceId`),
  CONSTRAINT `fk_transactions_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_transactions_serviceid` FOREIGN KEY (`ServiceId`) REFERENCES `services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (4,150000,20,'Selesai','Tune up Nex II','2026-01-22 07:46:22','2026-01-23 01:20:48',2,2,NULL,NULL),(5,350000,35,'Selesai','Ganti ban Aerox','2026-01-22 07:46:22','2026-01-28 23:12:17',2,4,NULL,NULL),(20,85000,10,'Selesai','TEST','2026-01-28 22:31:51','2026-01-28 23:21:48',5,1,NULL,NULL),(23,450000,50,'Selesai','tidak','2026-01-28 23:31:38','2026-01-30 15:29:28',5,5,NULL,NULL),(25,2000000,200,'Selesai','motor nmax','2026-01-30 15:37:35','2026-01-30 18:16:30',2,12,NULL,NULL),(26,4000000,500,'Selesai','motor vario 160','2026-01-30 15:37:59','2026-01-30 15:37:59',5,8,NULL,NULL),(27,6000000,500,'Selesai','Aerox 155','2026-01-30 16:02:00','2026-01-30 17:33:00',2,10,NULL,NULL),(28,500000,100,'Selesai','test','2026-01-30 18:06:54','2026-01-30 18:16:25',5,5,NULL,NULL),(29,150000,20,'Selesai','test','2026-01-30 18:07:06','2026-01-30 18:16:21',5,2,NULL,NULL),(30,500000,100,'Selesai','test','2026-01-30 18:07:18','2026-01-30 18:16:16',2,5,NULL,NULL),(31,50000,5,'Selesai','test','2026-01-30 18:07:29','2026-01-30 18:16:14',2,4,NULL,NULL),(32,70000,5,'Selesai','Motor Honda CBR1000RR ','2026-01-30 22:27:13','2026-01-30 22:27:39',6,1,NULL,NULL),(33,50000,5,'Selesai','Pemasangan Lampu Biled','2026-01-30 22:38:45','2026-01-30 22:38:52',6,4,NULL,NULL),(34,2000000,200,'Selesai','Motor Astrea ','2026-01-30 22:57:47','2026-01-30 22:57:58',6,12,NULL,NULL),(35,70000,5,'Selesai','Motor Beat ESP ','2026-01-30 23:17:04','2026-01-30 23:17:12',5,1,NULL,NULL);
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
DROP TABLE IF EXISTS `users`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin Bengkel','admin@bengkel.com','$2a$10$SekEt4yK3vdz.dV1O.TgO.KobPHwtenLH2bQIkEy8vmEh6UnS/jy6','admin','2026-01-22 07:46:22','2026-01-22 07:46:22'),(2,'Katon','katon@bengkel.com','$2a$12$1BcpblIilZTRqi73sikd3ef.KMXi68iv.jbY.H9Gz43XemU1uU5Pm','user','2026-01-22 07:46:22','2026-01-22 07:46:22'),(5,'Tonsk','tonsk@bengkel.com','$2a$10$YyYlgCXPE6P1Muf9ZcfMb.iaNeszrF/lqg948CamJdYuZlCZJYwiG','user','2026-01-28 22:29:44','2026-01-28 22:29:44'),(6,'Mbappe','mbappe@bengkel.com','$2a$10$TAu1wOj7uLt10SWzbcJrOOcIDsYVudGXgopJkL.R5pIhsZUSbkSNi','user','2026-01-30 22:26:29','2026-01-30 22:26:29');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
DROP TABLE IF EXISTS `vehicles`;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vehicles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `brand` varchar(255) NOT NULL,
  `model` varchar(255) NOT NULL,
  `plate` varchar(255) NOT NULL,
  `year` int NOT NULL,
  `color` varchar(255) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `UserId` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_plate` (`plate`),
  KEY `UserId` (`UserId`),
  CONSTRAINT `fk_vehicles_userid` FOREIGN KEY (`UserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40000 ALTER TABLE `vehicles` DISABLE KEYS */;
INSERT INTO `vehicles` VALUES (1,'Honda','Vario 160 CBS','B 1234 XYZ',2023,'Hitam Matte',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(2,'Yamaha','NMAX 155 Connected','B 5678 ABC',2022,'Merah Metalik',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(3,'Honda','Beat Street','B 9012 DEF',2021,'Putih',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(4,'Suzuki','Nex II 115','B 3456 GHI',2020,'Biru',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(5,'Yamaha','Aerox 155 VVA','B 7890 JKL',2023,'Hitam',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(6,'Honda','PCX 160 Hybrid','B 1122 MNO',2024,'Abu-abu Metalik',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(7,'Honda','Scoopy Prestige','B 3344 PQR',2022,'Cream',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(8,'Yamaha','FreeGo S Version','B 5566 STU',2021,'Silver',NULL,'2026-01-22 07:46:22','2026-01-22 07:46:22',2),(10,'Honda','Vario','B 4568 JK',2019,'HITAM',NULL,'2026-01-28 22:31:17','2026-01-28 22:31:17',5),(11,'Kawasaki','Ninja RR','B 3521 YR',2015,'Abu-abu',NULL,'2026-01-30 15:51:57','2026-01-30 15:51:57',5),(12,'Honda ','CBR1000RR','B 3421 HR',2026,'Merah',NULL,'2026-01-30 22:28:48','2026-01-30 22:28:48',6),(13,'Suzuki','Hayabusa 1000cc','B 1754 RE',2021,'HITAM',NULL,'2026-01-30 22:35:20','2026-01-30 22:35:20',6),(14,'Kawasaki ','Ninja 1000cc','B 2341 HQ',2021,'Hijau',NULL,'2026-01-30 22:40:06','2026-01-30 22:40:06',6),(15,'Honda','Astrea','B 5723 FG',2020,'PUTIH',NULL,'2026-01-30 22:58:40','2026-01-30 22:58:40',6),(16,'Honda','Beat ESP','B 9078 AW',2018,'PUTIH',NULL,'2026-01-30 23:17:50','2026-01-30 23:17:50',5);
/*!40000 ALTER TABLE `vehicles` ENABLE KEYS */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
SET FOREIGN_KEY_CHECKS = 1;
