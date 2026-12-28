CREATE TABLE learners (id TEXT PRIMARY KEY, name TEXT NOT NULL, credential TEXT UNIQUE NOT NULL, publickey TEXT NOT NULL, counter INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, learner TEXT NOT NULL REFERENCES learners(id), expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE challenges (token TEXT PRIMARY KEY, challenge TEXT NOT NULL, mode TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE learning (learner TEXT NOT NULL REFERENCES learners(id), field TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY(learner,field));
