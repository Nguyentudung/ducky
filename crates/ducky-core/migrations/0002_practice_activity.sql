-- Durable practice events power the dashboard contribution calendar and streaks.
-- Keep events after a problem is deleted so historical progress remains meaningful.
CREATE TABLE IF NOT EXISTS practice_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    problem_id INTEGER REFERENCES problems(id) ON DELETE SET NULL,
    kind TEXT NOT NULL CHECK (kind IN ('created', 'updated', 'file_added', 'readme_generated')),
    occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_practice_activity_occurred_at
    ON practice_activity(occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_practice_activity_problem
    ON practice_activity(problem_id);
