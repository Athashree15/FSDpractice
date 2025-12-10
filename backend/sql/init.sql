CREATE DATABASE IF NOT EXISTS movies_db;
USE movies_db;

CREATE TABLE IF NOT EXISTS movies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  director VARCHAR(255) NOT NULL,
  genre VARCHAR(100) NOT NULL,
  release_year INT NOT NULL,
  rating DECIMAL(3,1) NOT NULL CHECK (rating >= 0 AND rating <= 10)
);

INSERT INTO movies (title, director, genre, release_year, rating) VALUES
('Spirited Away', 'Hayao Miyazaki', 'Animation', 2001, 8.6),
('Your Name', 'Makoto Shinkai', 'Animation', 2016, 8.4),
('Parasite', 'Bong Joon Ho', 'Thriller', 2019, 8.5);
