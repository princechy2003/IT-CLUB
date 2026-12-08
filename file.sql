-- MySQL dump 10.13  Distrib 8.0.40, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: kitc_hackfest
-- ------------------------------------------------------
-- Server version	8.0.40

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

--
-- Current Database: `kitc_hackfest`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `kitc_hackfest` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `kitc_hackfest`;

--
-- Table structure for table `announcements`
--

DROP TABLE IF EXISTS `announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `announcements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `body` text NOT NULL,
  `category` varchar(40) NOT NULL DEFAULT 'general',
  `hackathon_id` bigint unsigned DEFAULT NULL,
  `is_pinned` tinyint(1) NOT NULL DEFAULT '0',
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `author_id` bigint unsigned DEFAULT NULL,
  `published_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ann_published` (`is_published`,`published_at`),
  KEY `fk_ann_hackathon` (`hackathon_id`),
  KEY `fk_ann_author` (`author_id`),
  CONSTRAINT `fk_ann_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ann_hackathon` FOREIGN KEY (`hackathon_id`) REFERENCES `hackathons` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcements`
--

LOCK TABLES `announcements` WRITE;
/*!40000 ALTER TABLE `announcements` DISABLE KEYS */;
INSERT INTO `announcements` VALUES (1,'Registration closes in 11 days','Team registration for KITC Hackfest closes at 11:59 PM on the deadline date. Make sure every member is added to your roster and your track is selected — we cannot change tracks after the close.','deadline',1,1,1,1,'2026-12-07 18:48:47','2026-12-07 18:48:47','2026-12-07 18:48:47'),(2,'Mentor lineup announced','Three industry judges and six on-floor mentors from CloudWorks Asia, Nepal Tech Collective and Kathmandu AI Lab will be with us for the full 36 hours. Bring your blockers to the mentor desk.','hackathon',1,0,1,1,'2026-12-07 18:48:47','2026-12-07 18:48:47','2026-12-07 18:48:47'),(3,'React & Tailwind Bootcamp seats open','Our two-evening frontend bootcamp is open for registration. Free for KITC members, NPR 200 for guests. Bring a laptop with Node.js installed.','event',NULL,0,1,1,'2026-12-07 18:48:47','2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contacts`
--

DROP TABLE IF EXISTS `contacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contacts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `status` enum('new','read','replied') NOT NULL DEFAULT 'new',
  `reply_message` text,
  `replied_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contacts_status` (`status`),
  KEY `fk_contacts_user` (`replied_by`),
  CONSTRAINT `fk_contacts_user` FOREIGN KEY (`replied_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contacts`
--

LOCK TABLES `contacts` WRITE;
/*!40000 ALTER TABLE `contacts` DISABLE KEYS */;
INSERT INTO `contacts` VALUES (1,'Sarita Poudel','sarita@example.com','Can my +2 team join Hackfest?','Hello, I am a grade 12 student from Dharan. Two of my friends and I would like to join the hackathon. Are +2 students eligible, and do we need a college letter?','new',NULL,NULL,'2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `contacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(180) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `summary` varchar(300) DEFAULT NULL,
  `description` mediumtext,
  `category` varchar(40) NOT NULL DEFAULT 'workshop',
  `cover_url` varchar(500) DEFAULT NULL,
  `start_at` datetime NOT NULL,
  `end_at` datetime DEFAULT NULL,
  `venue` varchar(200) DEFAULT NULL,
  `mode` enum('offline','online','hybrid') NOT NULL DEFAULT 'offline',
  `registration_url` varchar(500) DEFAULT NULL,
  `capacity` int unsigned DEFAULT NULL,
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `tags` longtext,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_events_slug` (`slug`),
  KEY `idx_events_status_start` (`status`,`start_at`),
  KEY `fk_events_author` (`created_by`),
  CONSTRAINT `fk_events_author` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,'React & Tailwind Bootcamp','react-tailwind-bootcamp','Two evenings of hands-on frontend building — from components to deployment.','Two evenings of hands-on frontend building — from components to deployment.\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.','bootcamp',NULL,'2026-12-13 15:00:00','2026-12-13 18:00:00','Kasturi College Computer Lab 2','offline','',60,'published',1,'[\"React\",\"TailwindCSS\",\"Frontend\"]',1,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(2,'Intro to AI Prompt Engineering','intro-to-ai-prompt-engineering','A practical seminar on using LLMs to study smarter and prototype faster.','A practical seminar on using LLMs to study smarter and prototype faster.\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.','seminar',NULL,'2026-12-16 13:00:00','2026-12-16 15:00:00','Seminar Hall, Kasturi College','offline','',60,'published',1,'[\"AI\",\"LLM\",\"Productivity\"]',1,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(3,'Open Source Sprint: Hacktoberfest Edition','open-source-sprint-hacktoberfest-edition','Ship your first pull request with mentors reviewing live.','Ship your first pull request with mentors reviewing live.\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.','workshop',NULL,'2026-12-28 10:00:00','2026-12-28 16:00:00','Online — Discord','online','',200,'published',0,'[\"Git\",\"Open Source\",\"Community\"]',1,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(4,'UI/UX Design Jam','ui-ux-design-jam','A one-day design sprint: research, wireframe, prototype, present.','A one-day design sprint: research, wireframe, prototype, present.\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.','competition',NULL,'2026-11-27 10:00:00','2026-11-27 17:00:00','Kasturi College Art Room','offline','',60,'published',0,'[\"Design\",\"Figma\",\"UX\"]',1,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(5,'Code & Chai Meetup','code-chai-meetup','Monthly community meetup — lightning talks, demos and chai.','Monthly community meetup — lightning talks, demos and chai.\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.','meetup',NULL,'2027-01-04 16:00:00','2027-01-04 18:00:00','Cafe Itahari Central','offline','',60,'published',0,'[\"Community\",\"Networking\"]',1,'2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hackathons`
--

DROP TABLE IF EXISTS `hackathons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hackathons` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(180) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `tagline` varchar(240) DEFAULT NULL,
  `description` mediumtext,
  `theme` varchar(160) DEFAULT NULL,
  `edition` varchar(60) DEFAULT NULL,
  `year` smallint unsigned DEFAULT NULL,
  `start_at` datetime NOT NULL,
  `end_at` datetime DEFAULT NULL,
  `registration_opens_at` datetime DEFAULT NULL,
  `registration_deadline` datetime DEFAULT NULL,
  `submission_deadline` datetime DEFAULT NULL,
  `venue` varchar(200) DEFAULT NULL,
  `mode` enum('offline','online','hybrid') NOT NULL DEFAULT 'offline',
  `hero_url` varchar(500) DEFAULT NULL,
  `prize_pool` varchar(120) DEFAULT NULL,
  `prizes` longtext,
  `timeline` longtext,
  `tracks` longtext,
  `rules` longtext,
  `faqs` longtext,
  `sponsors` longtext,
  `min_team_size` tinyint unsigned NOT NULL DEFAULT '2',
  `max_team_size` tinyint unsigned NOT NULL DEFAULT '4',
  `registration_fee` int unsigned NOT NULL DEFAULT '0',
  `registration_open` tinyint(1) NOT NULL DEFAULT '1',
  `status` enum('draft','live','completed') NOT NULL DEFAULT 'draft',
  `contact_email` varchar(190) DEFAULT NULL,
  `contact_phone` varchar(30) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_hackathons_slug` (`slug`),
  KEY `idx_hackathons_status_start` (`status`,`start_at`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hackathons`
--

LOCK TABLES `hackathons` WRITE;
/*!40000 ALTER TABLE `hackathons` DISABLE KEYS */;
INSERT INTO `hackathons` VALUES (1,'KITC Hackfest','kitc-hackfest','36 hours. One campus. A generation of builders.','KITC Hackfest is the flagship hackathon of Kasturi IT Club — a 36-hour build sprint where students from Itahari and across Province 1 turn ideas into working products.\n\nBring a team, pick a track, and spend two days building with mentors from Nepal\'s tech industry on site. Every team gets a table, power, internet, meals and a mentor. Registration is free for Kasturi College students and NPR 500 per team for external participants.','Build for Bharatpur-scale problems: education, mobility, agriculture and civic life in eastern Nepal','3rd Edition',2026,'2026-12-25 09:00:00','2026-12-26 21:00:00','2026-11-23 09:00:00','2026-12-18 23:00:00','2026-12-26 06:00:00','Kasturi College Auditorium, Itahari-6, Sunsari','offline',NULL,'NPR 1,50,000','[{\"place\":\"1st Place\",\"title\":\"Hackfest Champion\",\"reward\":\"NPR 75,000\",\"perks\":[\"Winner trophy\",\"Cloud credits\",\"Fast-track internship interviews\"]},{\"place\":\"2nd Place\",\"title\":\"Runner Up\",\"reward\":\"NPR 45,000\",\"perks\":[\"Certificate\",\"Dev toolkit licences\"]},{\"place\":\"3rd Place\",\"title\":\"Second Runner Up\",\"reward\":\"NPR 20,000\",\"perks\":[\"Certificate\",\"Mentor network access\"]},{\"place\":\"Special\",\"title\":\"Best Freshman Team\",\"reward\":\"NPR 10,000\",\"perks\":[\"Rising Star certificate\"]}]','[{\"title\":\"Registration opens\",\"description\":\"Team registration is live on this site.\",\"date\":\"2026-11-23 09:00:00\",\"status\":\"done\"},{\"title\":\"Registration closes\",\"description\":\"Final date to submit your team and members.\",\"date\":\"2026-12-18 23:00:00\",\"status\":\"active\"},{\"title\":\"Idea submission\",\"description\":\"Upload your deck and problem statement.\",\"date\":\"2026-12-22 18:00:00\",\"status\":\"upcoming\"},{\"title\":\"Hacking begins\",\"description\":\"Opening ceremony, track briefing and mentor allocation.\",\"date\":\"2026-12-25 09:00:00\",\"status\":\"upcoming\"},{\"title\":\"Final submission\",\"description\":\"Push your repository, demo video and screenshots.\",\"date\":\"2026-12-26 06:00:00\",\"status\":\"upcoming\"},{\"title\":\"Demo day & awards\",\"description\":\"Six-minute demos, judging and the closing ceremony.\",\"date\":\"2026-12-26 17:00:00\",\"status\":\"upcoming\"}]','[{\"name\":\"Civic & Community Tech\",\"description\":\"Tools for local government, waste management, public health and community organising.\"},{\"name\":\"EdTech for Nepal\",\"description\":\"Learning tools built for Nepali classrooms, low-bandwidth areas and multilingual learners.\"},{\"name\":\"AgriTech & Climate\",\"description\":\"Supporting farmers, supply chains and climate resilience in the eastern hills and Terai.\"},{\"name\":\"Open Innovation\",\"description\":\"Anything else brilliant — AI, fintech, accessibility, developer tooling or hardware.\"}]','[\"Teams must have 2 to 4 members. Every member must be currently enrolled in a college or +2 programme.\",\"All code must be written during the hackathon. Boilerplates, libraries and open-source packages are allowed.\",\"One team may submit only one project, and one project may be entered in only one track.\",\"Teams must keep their repository public or share access with judges before the final submission.\",\"Plagiarism or reuse of a previously submitted project leads to immediate disqualification.\",\"Be respectful: harassment, discrimination or sabotage of another team is grounds for removal.\",\"Judges decisions are final. Scores are evaluated on innovation, technical depth, design, impact and presentation.\"]','[{\"question\":\"Do I need a team to register?\",\"answer\":\"You can register solo only if a teammate joins before the registration deadline — teams must have 2 to 4 members by then. Share your invite code with classmates to fill your roster.\"},{\"question\":\"Is there a registration fee?\",\"answer\":\"Registration is free for Kasturi College students. External teams pay NPR 500 per team, collected at the registration desk.\"},{\"question\":\"What should we bring?\",\"answer\":\"Laptops, chargers, student ID cards, a water bottle and a sleeping bag if you plan to stay overnight. We provide internet, power strips, meals and snacks.\"},{\"question\":\"Can beginners participate?\",\"answer\":\"Absolutely. There is a dedicated Best Freshman Team award, plus beginner workshops and mentors on the floor for the first six hours.\"},{\"question\":\"How are projects judged?\",\"answer\":\"Each project is scored out of 50 across five criteria — innovation, technical depth, design, impact and presentation — by three independent judges. The average decides the leaderboard.\"}]','[{\"name\":\"Kasturi College\",\"tier\":\"title\",\"logo_url\":\"\",\"url\":\"https://kasturicollege.com\"},{\"name\":\"Nepal Tech Collective\",\"tier\":\"platinum\",\"logo_url\":\"\",\"url\":\"\"},{\"name\":\"CloudWorks Asia\",\"tier\":\"gold\",\"logo_url\":\"\",\"url\":\"\"},{\"name\":\"Itahari Chamber of Commerce\",\"tier\":\"partner\",\"logo_url\":\"\",\"url\":\"\"}]',2,4,0,1,'live','hackfest@kasturicollege.com','+977 9800000000','2026-12-07 18:48:46','2026-12-07 18:48:46');
/*!40000 ALTER TABLE `hackathons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `judges`
--

DROP TABLE IF EXISTS `judges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `judges` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `hackathon_id` bigint unsigned NOT NULL,
  `expertise` varchar(200) DEFAULT NULL,
  `bio` text,
  `organization` varchar(160) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_judge_user_hack` (`user_id`,`hackathon_id`),
  KEY `fk_judges_hackathon` (`hackathon_id`),
  CONSTRAINT `fk_judges_hackathon` FOREIGN KEY (`hackathon_id`) REFERENCES `hackathons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_judges_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `judges`
--

LOCK TABLES `judges` WRITE;
/*!40000 ALTER TABLE `judges` DISABLE KEYS */;
INSERT INTO `judges` VALUES (1,14,1,'Product design, UX research','Sujata Karki is a mentor and industry reviewer for KITC Hackfest.','Nepal Tech Collective',1,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(2,15,1,'Backend engineering, cloud architecture','Bikash Shrestha is a mentor and industry reviewer for KITC Hackfest.','CloudWorks Asia',1,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(3,16,1,'Machine learning, data products','Anisha Rai is a mentor and industry reviewer for KITC Hackfest.','Kathmandu AI Lab',1,'2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `judges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scores`
--

DROP TABLE IF EXISTS `scores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scores` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `submission_id` bigint unsigned NOT NULL,
  `judge_id` bigint unsigned NOT NULL,
  `hackathon_id` bigint unsigned NOT NULL,
  `innovation` tinyint unsigned NOT NULL DEFAULT '0',
  `technical` tinyint unsigned NOT NULL DEFAULT '0',
  `design` tinyint unsigned NOT NULL DEFAULT '0',
  `impact` tinyint unsigned NOT NULL DEFAULT '0',
  `presentation` tinyint unsigned NOT NULL DEFAULT '0',
  `total` decimal(5,2) NOT NULL DEFAULT '0.00',
  `feedback` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_score_submission_judge` (`submission_id`,`judge_id`),
  KEY `fk_scores_judge` (`judge_id`),
  KEY `fk_scores_hackathon` (`hackathon_id`),
  CONSTRAINT `fk_scores_hackathon` FOREIGN KEY (`hackathon_id`) REFERENCES `hackathons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_scores_judge` FOREIGN KEY (`judge_id`) REFERENCES `judges` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_scores_submission` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scores`
--

LOCK TABLES `scores` WRITE;
/*!40000 ALTER TABLE `scores` DISABLE KEYS */;
INSERT INTO `scores` VALUES (1,1,1,1,9,8,9,9,8,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(2,1,2,1,8,9,8,8,8,41.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(3,1,3,1,8,8,9,9,9,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(4,2,1,1,8,9,8,8,8,41.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(5,2,2,1,8,8,9,9,9,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(6,2,3,1,9,8,9,9,8,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(7,3,1,1,8,8,9,9,9,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(8,3,2,1,9,8,9,9,8,43.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47'),(9,3,3,1,8,9,8,8,8,41.00,'Strong concept and clear demo. Polish the error states before the final pitch.','2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `scores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` tinyint unsigned NOT NULL DEFAULT '1',
  `club_name` varchar(160) NOT NULL DEFAULT 'KITC — Kasturi IT Club',
  `tagline` varchar(200) NOT NULL DEFAULT 'Code. Create. Conquer.',
  `about` mediumtext,
  `mission` text,
  `email` varchar(190) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` varchar(240) DEFAULT NULL,
  `socials` longtext,
  `stats` longtext,
  `hero_image` varchar(500) DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `hero_title` varchar(200) DEFAULT NULL,
  `hero_subtitle` varchar(600) DEFAULT NULL,
  `achievers` longtext,
  `moments` longtext,
  `wings` longtext,
  `team` longtext,
  `projects` longtext,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'KITC — Kasturi IT Club','Code. Create. Conquer.','KITC is the student-led IT club of Kasturi College, Itahari. We build the bridge between classroom theory and real-world technology — through hackathons, hands-on workshops, open-source sprints and peer mentorship.\n\nSince our founding the club has grown into one of the most active tech communities in eastern Nepal, welcoming students from every faculty who are curious about code, design, data and everything in between.','To make world-class technology skills accessible to every student in Itahari — and to turn curiosity into shipped products.','kitc@kasturicollege.com','+977 9800000000','Kasturi College, Itahari-6, Sunsari, Nepal','{\"facebook\":\"https://facebook.com/kitc.kasturi\",\"instagram\":\"https://instagram.com/kitc.kasturi\",\"github\":\"https://github.com/kitc-kasturi\",\"linkedin\":\"https://linkedin.com/company/kitc-kasturi\",\"youtube\":\"https://youtube.com/@kitc-kasturi\"}','[{\"label\":\"Active members\",\"value\":\"180+\"},{\"label\":\"Events hosted\",\"value\":\"40+\"},{\"label\":\"Hackathon editions\",\"value\":\"3\"},{\"label\":\"Projects shipped\",\"value\":\"65+\"}]',NULL,'2026-12-08 10:37:43','The student tech community of Kasturi College.','KITC is where students in Itahari learn to build — through hands-on programs, peer mentorship and the biggest student hackathon in eastern Nepal.','[{\"name\":\"Aayush Tamang\",\"program\":\"BSc CSIT · 4th semester\",\"achievement\":\"Winner — KITC Hackfest 2025 with Team ByteForge\",\"year\":\"2025\",\"photo_url\":\"\"},{\"name\":\"Sneha Rai\",\"program\":\"BBA · 2nd year\",\"achievement\":\"Built \\\"Padhai\\\" — a Nepali exam-prep app used by 900+ students\",\"year\":\"2025\",\"photo_url\":\"\"},{\"name\":\"Rohan Karki\",\"program\":\"BCA · 6th semester\",\"achievement\":\"Selected for the Nepal Tech Collective student fellowship\",\"year\":\"2024\",\"photo_url\":\"\"}]','[{\"title\":\"KITC Hackfest 2025\",\"caption\":\"36 hours, 42 teams and one very crowded lab.\",\"image_url\":\"\",\"date\":\"Nov 2025\"},{\"title\":\"React bootcamp\",\"caption\":\"Four weekends of building, shipping and code review.\",\"image_url\":\"\",\"date\":\"Aug 2025\"},{\"title\":\"Open source sprint\",\"caption\":\"First pull requests merged by first-year students.\",\"image_url\":\"\",\"date\":\"Jun 2025\"}]','[{\"name\":\"KITC Hackfest\",\"label\":\"Flagship hackathon\",\"description\":\"36 hours, teams of four, mentors on the floor and real prize money. The biggest student hackathon in eastern Nepal.\",\"href\":\"/hackfest\",\"tone\":\"crimson\",\"logo\":\"crimson\",\"image_url\":\"\"},{\"name\":\"KITC Graphic Design Jam\",\"label\":\"Design sprint\",\"description\":\"A one-day jam for branding, UI and poster design — teams get a brief in the morning and pitch to working designers at dusk.\",\"href\":\"/events\",\"tone\":\"navy\",\"logo\":\"midnight\",\"image_url\":\"\"},{\"name\":\"KITC Code Sprint\",\"label\":\"Coding contest\",\"description\":\"Timed problem sets, a live leaderboard and questions set by seniors who have been through the same interviews.\",\"href\":\"/events\",\"tone\":\"green\",\"logo\":\"forest\",\"image_url\":\"\"},{\"name\":\"KITC Build Bootcamp\",\"label\":\"Workshop series\",\"description\":\"Four weekends of hands-on web, data and AI workshops. You leave with a project you can show, not just notes.\",\"href\":\"/programs\",\"tone\":\"violet\",\"logo\":\"royal\",\"image_url\":\"\"}]','[{\"name\":\"Aayush Tamang\",\"role\":\"President\",\"department\":\"BSc CSIT · 4th semester\",\"bio\":\"Leads the club, hosts Hackfest and still reviews pull requests at midnight.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"},{\"name\":\"Prakriti Shrestha\",\"role\":\"Vice president\",\"department\":\"BSc CSIT · 4th semester\",\"bio\":\"Keeps programs running with campuses across Sunsari.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"},{\"name\":\"Rohan Karki\",\"role\":\"Technical lead\",\"department\":\"BCA · 6th semester\",\"bio\":\"Runs the build nights and keeps the club GitHub alive.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"},{\"name\":\"Sneha Rai\",\"role\":\"Design lead\",\"department\":\"BBA · 2nd year\",\"bio\":\"Turns briefs into posters, decks and interfaces the rest of campus copies.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"},{\"name\":\"Sujal Limbu\",\"role\":\"Events lead\",\"department\":\"BCA · 4th semester\",\"bio\":\"Plans the calendar, the logistics and the food that keeps teams awake.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"},{\"name\":\"Anjali Gurung\",\"role\":\"Outreach & media\",\"department\":\"BBS · 3rd year\",\"bio\":\"Runs the club socials and brings sponsors to the table.\",\"photo_url\":\"\",\"instagram\":\"\",\"github\":\"\",\"linkedin\":\"\"}]','[{\"title\":\"Padhai\",\"summary\":\"Nepali exam-prep app used by 900+ students across Sunsari.\",\"description\":\"Offline-first practice sets, past papers and a streak system for +2 and bachelor students — built by two club members in their second semester.\",\"team\":\"Sneha Rai · Aayush Tamang\",\"year\":\"2025\",\"stack\":[\"React Native\",\"Firebase\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"},{\"title\":\"Itahari Waste Map\",\"summary\":\"A civic reporting map for uncollected waste, built in 36 hours.\",\"description\":\"Residents pin a location, attach a photo and the ward office gets a grouped pickup list. Winner of KITC Hackfest 2025 with Team ByteForge.\",\"team\":\"Team ByteForge\",\"year\":\"2025\",\"stack\":[\"React\",\"Node.js\",\"MySQL\",\"Leaflet\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"},{\"title\":\"KITC Club Portal\",\"summary\":\"The site you are on: content, team registration, judging and a live leaderboard.\",\"description\":\"A MySQL-backed portal the club runs itself — every section on the public site is editable from the admin dashboard, and hackathon scores roll up into a public leaderboard.\",\"team\":\"KITC Tech\",\"year\":\"2026\",\"stack\":[\"React\",\"Express\",\"MySQL\",\"JWT\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"},{\"title\":\"Bazar Bhav\",\"summary\":\"Daily vegetable prices from the Itahari market, in Nepali.\",\"description\":\"A small Android app that lets vendors post a morning price list and shoppers compare before leaving home.\",\"team\":\"Rohan Karki\",\"year\":\"2024\",\"stack\":[\"Flutter\",\"Dart\",\"Firebase\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"},{\"title\":\"CodeSathi\",\"summary\":\"A peer review bot that comments on first-year pull requests.\",\"description\":\"Built during an open-source sprint so juniors get feedback within minutes instead of waiting for a senior to be free.\",\"team\":\"KITC Open Source\",\"year\":\"2025\",\"stack\":[\"Node.js\",\"GitHub API\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"},{\"title\":\"BusKit\",\"summary\":\"Live tracking for the college bus routes.\",\"description\":\"Drivers share their position and students see which bus is closest — a second-semester experiment that ran for a full semester.\",\"team\":\"Sujal Limbu\",\"year\":\"2024\",\"stack\":[\"React\",\"Socket.IO\",\"Node.js\"],\"repo_url\":\"\",\"demo_url\":\"\",\"cover_url\":\"\"}]');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `submissions`
--

DROP TABLE IF EXISTS `submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `team_id` bigint unsigned NOT NULL,
  `hackathon_id` bigint unsigned NOT NULL,
  `submitted_by` bigint unsigned NOT NULL,
  `project_name` varchar(180) NOT NULL,
  `tagline` varchar(240) DEFAULT NULL,
  `description` mediumtext,
  `problem_statement` text,
  `tech_stack` longtext,
  `repo_url` varchar(500) DEFAULT NULL,
  `demo_url` varchar(500) DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL,
  `screenshot_url` varchar(1000) DEFAULT NULL,
  `ppt_url` varchar(500) DEFAULT NULL,
  `status` enum('draft','submitted','under_review','scored','disqualified') NOT NULL DEFAULT 'submitted',
  `average_score` decimal(5,2) DEFAULT NULL,
  `rank_no` int unsigned DEFAULT NULL,
  `submitted_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_submission_team` (`team_id`),
  KEY `idx_submissions_hack_status` (`hackathon_id`,`status`),
  KEY `fk_submissions_user` (`submitted_by`),
  CONSTRAINT `fk_submissions_hackathon` FOREIGN KEY (`hackathon_id`) REFERENCES `hackathons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_submissions_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_submissions_user` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `submissions`
--

LOCK TABLES `submissions` WRITE;
/*!40000 ALTER TABLE `submissions` DISABLE KEYS */;
INSERT INTO `submissions` VALUES (1,1,1,2,'Sahaj Nagar','Report civic issues in Itahari in three taps.','Sahaj Nagar lets residents photograph potholes, broken streetlights and blocked drains, pin them on a ward map, and follow the ticket until it is fixed. Ward offices get a prioritised queue with SLA timers.','Citizens have no reliable channel to report local infrastructure issues, and ward offices cannot track them.','[\"React\",\"Node.js\",\"MySQL\",\"Leaflet\"]','https://github.com/kitc-kasturi/sahaj-nagar','https://sahajnagar.kitc.dev',NULL,NULL,NULL,'scored',42.33,NULL,'2026-12-07 18:48:48','2026-12-07 18:48:47','2026-12-07 18:48:47'),(2,2,1,5,'PadhAI','A Nepali-first study companion for +2 science students.','PadhAI turns textbook chapters into short quizzes, explains wrong answers in Nepali, and works offline by caching summaries on the device. Teachers get a class dashboard of weak topics.','Students in low-connectivity areas lack practice material aligned to the NEB syllabus.','[\"React\",\"FastAPI\",\"SQLite\",\"LLM\"]','https://github.com/kitc-kasturi/padhai','https://padhai.kitc.dev',NULL,NULL,NULL,'scored',42.33,NULL,'2026-12-07 18:48:48','2026-12-07 18:48:47','2026-12-07 18:48:47'),(3,3,1,8,'Kheti Buddy','Soil, weather and market prices in one SMS.','Kheti Buddy collects soil moisture readings from a cheap ESP32 probe and sends actionable SMS advice to farmers without smartphones, including mandi prices from the nearest collection centre.','Farmers in Sunsari over-irrigate and sell at the wrong time because they lack local data.','[\"Arduino\",\"Node.js\",\"MySQL\",\"Twilio\"]','https://github.com/kitc-kasturi/kheti-buddy','https://khetibuddy.kitc.dev',NULL,NULL,NULL,'scored',42.33,NULL,'2026-12-07 18:48:48','2026-12-07 18:48:47','2026-12-07 18:48:47');
/*!40000 ALTER TABLE `submissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `team_members`
--

DROP TABLE IF EXISTS `team_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `team_members` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `team_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `college` varchar(160) DEFAULT NULL,
  `is_leader` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_team_member_email` (`team_id`,`email`),
  KEY `idx_member_user` (`user_id`),
  CONSTRAINT `fk_members_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `team_members`
--

LOCK TABLES `team_members` WRITE;
/*!40000 ALTER TABLE `team_members` DISABLE KEYS */;
INSERT INTO `team_members` VALUES (1,1,2,'Aayush Tamang','aayush@student.local',NULL,'Kasturi College, Itahari',1,'2026-12-07 18:48:47'),(2,1,3,'Priya Limbu','priya@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(3,1,4,'Saugat Adhikari','saugat@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(4,2,5,'Nirjala Khadka','nirjala@student.local',NULL,'Kasturi College, Itahari',1,'2026-12-07 18:48:47'),(5,2,6,'Rohan Dahal','rohan@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(6,2,7,'Sneha Bhattarai','sneha@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(7,3,8,'Kiran Chaudhary','kiran@student.local',NULL,'Kasturi College, Itahari',1,'2026-12-07 18:48:47'),(8,3,9,'Manisha Gurung','manisha@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(9,3,10,'Dipesh Basnet','dipesh@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(10,4,11,'Ritika Shrestha','ritika@student.local',NULL,'Kasturi College, Itahari',1,'2026-12-07 18:48:47'),(11,4,12,'Amit Yadav','amit@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47'),(12,4,13,'Pooja Magar','pooja@student.local',NULL,'Kasturi College, Itahari',0,'2026-12-07 18:48:47');
/*!40000 ALTER TABLE `team_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teams`
--

DROP TABLE IF EXISTS `teams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teams` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `hackathon_id` bigint unsigned NOT NULL,
  `track` varchar(120) NOT NULL,
  `leader_id` bigint unsigned NOT NULL,
  `invite_code` char(8) NOT NULL,
  `status` enum('pending','approved','rejected','disqualified') NOT NULL DEFAULT 'pending',
  `rejection_reason` varchar(300) DEFAULT NULL,
  `table_no` varchar(20) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `checked_in_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_teams_hack_name` (`hackathon_id`,`name`),
  UNIQUE KEY `uq_teams_invite` (`invite_code`),
  KEY `idx_teams_status` (`status`),
  KEY `fk_teams_leader` (`leader_id`),
  CONSTRAINT `fk_teams_hackathon` FOREIGN KEY (`hackathon_id`) REFERENCES `hackathons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_teams_leader` FOREIGN KEY (`leader_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teams`
--

LOCK TABLES `teams` WRITE;
/*!40000 ALTER TABLE `teams` DISABLE KEYS */;
INSERT INTO `teams` VALUES (1,'Team Himalayan',1,'Civic & Community Tech',2,'KITC1000','approved',NULL,NULL,'2026-12-07 18:48:47','2026-12-08 11:39:27','2026-12-08 11:39:27'),(2,'Code Chautari',1,'EdTech for Nepal',5,'KITC1001','approved',NULL,NULL,'2026-12-07 18:48:47','2026-12-07 18:48:47',NULL),(3,'Terai Innovators',1,'AgriTech & Climate',8,'KITC1002','approved',NULL,NULL,'2026-12-07 18:48:47','2026-12-07 18:48:47',NULL),(4,'Debug Dynasty',1,'Open Innovation',11,'KITC1003','pending',NULL,NULL,'2026-12-07 18:48:47','2026-12-07 18:48:47',NULL);
/*!40000 ALTER TABLE `teams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `role` enum('participant','judge','admin') NOT NULL DEFAULT 'participant',
  `phone` varchar(30) DEFAULT NULL,
  `college` varchar(160) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `email_verified` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `refresh_version` int unsigned NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'KITC Admin','admin@kitc.local','$2a$12$EZ13KujN9Wjqiq12UTLJDO4p9KOVnWQl5ltFb/Kz0o16vdsY2ucs6','admin',NULL,'Kasturi College',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(2,'Aayush Tamang','aayush@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(3,'Priya Limbu','priya@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(4,'Saugat Adhikari','saugat@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(5,'Nirjala Khadka','nirjala@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(6,'Rohan Dahal','rohan@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(7,'Sneha Bhattarai','sneha@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(8,'Kiran Chaudhary','kiran@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(9,'Manisha Gurung','manisha@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(10,'Dipesh Basnet','dipesh@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(11,'Ritika Shrestha','ritika@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(12,'Amit Yadav','amit@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(13,'Pooja Magar','pooja@student.local','$2a$12$SI0NALfxQXtY32CR2VUrM.vttpMmy2Fa9SOzNljjVFVpunR69Icki','participant',NULL,'Kasturi College, Itahari',NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(14,'Sujata Karki','sujata.judge@kitc.local','$2a$12$wZsLnJXwjbapatxLZ6FuzuAGo6I7xd9el4ff9/RDs4xQ7QKz5Zy/e','judge',NULL,NULL,NULL,0,1,0,'2026-12-07 18:48:46','2026-12-07 18:48:46'),(15,'Bikash Shrestha','bikash.judge@kitc.local','$2a$12$UL.oWYy0aIouXiqXRinXZOiHj2PxeO3s8.Tyitpgaff7TS38pMR1G','judge',NULL,NULL,NULL,0,1,0,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(16,'Anisha Rai','anisha.judge@kitc.local','$2a$12$8vGR6xmiFaXNd.M1ZHJwI.E/bvjqh/jF8BCKlYlgQwgPZfvRQXiUm','judge',NULL,NULL,NULL,0,1,0,'2026-12-07 18:48:47','2026-12-07 18:48:47'),(17,'Smoke Tester','smoke171266@student.local','$2a$12$.pLI4pVJCCykABj.adGrAuGhgG8xTo34C6T47XaDEEjmKirAnakzS','participant',NULL,'Kasturi College',NULL,0,1,0,'2026-12-07 19:52:52','2026-12-07 19:52:52');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'kitc_hackfest'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-08 11:44:34
