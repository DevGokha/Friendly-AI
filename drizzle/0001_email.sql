CREATE TABLE email_challenges (id TEXT PRIMARY KEY, recipient TEXT NOT NULL, source TEXT NOT NULL, created INTEGER NOT NULL, proof TEXT, tries INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX email_created ON email_challenges(created);
