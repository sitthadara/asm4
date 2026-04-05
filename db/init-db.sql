CREATE DATABASE IF NOT EXISTS `ToDo`;

USE `ToDo`;

CREATE TABLE IF NOT EXISTS `User` (
  `Id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `NationalID` CHAR(13) NOT NULL,
  `Salt` CHAR(24) NOT NULL,
  `HashedPassword` CHAR(44) NOT NULL,
  `Title` VARCHAR(100) NOT NULL,
  `FirstName` VARCHAR(100) NOT NULL,
  `LastName` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`Id`) USING BTREE
);
    
CREATE TABLE IF NOT EXISTS `Activity` (
  `Id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `UserId` int(11) unsigned NOT NULL,
  `Name` VARCHAR(100) NOT NULL,
  `When` DATETIME NOT NULL,
  PRIMARY KEY (`Id`) USING BTREE,
  KEY `FK1_Activity_User` (`UserId`),
  CONSTRAINT `FK1_Activity_User` FOREIGN KEY (`UserId`) REFERENCES `User` (`Id`)
);