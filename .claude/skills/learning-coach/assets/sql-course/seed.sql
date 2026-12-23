-- A small tool library: members borrow tools and pay fines.
CREATE TABLE member (id INTEGER PRIMARY KEY, name TEXT NOT NULL, town TEXT, referred_by INTEGER REFERENCES member(id));
CREATE TABLE tool (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price_cents INTEGER NOT NULL);
CREATE TABLE loan (id INTEGER PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES member(id), tool_id INTEGER NOT NULL REFERENCES tool(id), taken_on TEXT NOT NULL, returned_on TEXT);
CREATE TABLE fine (id INTEGER PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES member(id), amount_cents INTEGER NOT NULL);

INSERT INTO member VALUES (1,'Ayu','Solo',NULL),(2,'Bima','Solo',1),(3,'Citra',NULL,1),(4,'Dewi','Kediri',2),(5,'Eko','Malang',4);
INSERT INTO tool VALUES (1,'Hammer','hand',90000),(2,'Drill','power',750000),(3,'Ladder','access',400000),(4,'Sander','power',520000),(5,'Clamp','hand',60000);
INSERT INTO loan VALUES
 (1,1,1,'2026-01-05','2026-01-07'),(2,1,2,'2026-01-31','2026-02-03'),(3,2,2,'2026-02-10',NULL),
 (4,3,3,'2026-02-10','2026-02-20'),(5,2,1,'2026-03-01','2026-03-02'),(6,1,4,'2026-03-15',NULL),
 (7,4,1,'2026-03-20','2026-03-28'),(8,1,1,'2026-03-20','2026-03-21');
INSERT INTO fine VALUES (1,1,5000),(2,1,7000),(3,3,10000);
