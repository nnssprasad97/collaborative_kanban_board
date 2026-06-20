CREATE TABLE IF NOT EXISTS boards (
  id SERIAL PRIMARY KEY,
  name VARCHAR(256) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS columns (
  id SERIAL PRIMARY KEY,
  name VARCHAR(256) NOT NULL,
  board_id INTEGER REFERENCES boards(id) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS cards (
  id SERIAL PRIMARY KEY,
  title VARCHAR(256) NOT NULL,
  description TEXT,
  position REAL NOT NULL,
  column_id INTEGER REFERENCES columns(id) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO boards (id, name) VALUES (1, 'Project Phoenix') ON CONFLICT DO NOTHING;
SELECT setval('boards_id_seq', (SELECT MAX(id) FROM boards));

INSERT INTO columns (id, name, board_id) VALUES (1, 'To Do', 1), (2, 'In Progress', 1) ON CONFLICT DO NOTHING;
SELECT setval('columns_id_seq', (SELECT MAX(id) FROM columns));

INSERT INTO cards (id, title, description, position, column_id) VALUES 
(1, 'Setup project repository', 'Initialize git, create README', 1.0, 1),
(2, 'Define database schema', NULL, 2.0, 1) ON CONFLICT DO NOTHING;
SELECT setval('cards_id_seq', (SELECT MAX(id) FROM cards));
