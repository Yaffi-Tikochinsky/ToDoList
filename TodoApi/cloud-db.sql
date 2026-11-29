-- Tables for the cloud MySQL (Clever Cloud). The database itself already exists there,
-- so there is no CREATE DATABASE / USE. Table names are lowercase because the
-- EF model maps to "items" and "users", and MySQL on Linux is case-sensitive.

CREATE TABLE IF NOT EXISTS items (
    Id         INT NOT NULL AUTO_INCREMENT,
    Name       VARCHAR(100),
    IsComplete TINYINT(1),
    PRIMARY KEY (Id)
);

CREATE TABLE IF NOT EXISTS users (
    Id       INT NOT NULL AUTO_INCREMENT,
    Username VARCHAR(50)  NOT NULL,
    Password VARCHAR(255) NOT NULL,
    PRIMARY KEY (Id),
    UNIQUE KEY Username (Username)
);
