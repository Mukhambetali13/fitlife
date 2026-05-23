package repository

import (
	"database/sql"
	"fmt"

	_ "github.com/lib/pq"
)

func NewPostgresDB(dsn string) (*sql.DB, error) {
	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, fmt.Errorf("sql.Open: %w", err)
	}
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("db.Ping: %w", err)
	}
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(10)
	return db, nil
}

func RunMigrations(db *sql.DB) error {
	_, err := db.Exec(`
	CREATE TABLE IF NOT EXISTS users (
		id            BIGSERIAL PRIMARY KEY,
		email         VARCHAR(255) UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		name          VARCHAR(100) NOT NULL,
		is_onboarded  BOOLEAN DEFAULT FALSE,
		created_at    TIMESTAMPTZ DEFAULT NOW()
	);

	CREATE TABLE IF NOT EXISTS profiles (
		user_id         BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
		weight_kg       NUMERIC(5,2) NOT NULL,
		height_cm       INT NOT NULL,
		age_years       INT NOT NULL,
		goal_type       VARCHAR(20) NOT NULL,
		goal_weight_kg  NUMERIC(5,2),
		goal_months     INT NOT NULL DEFAULT 2,
		updated_at      TIMESTAMPTZ DEFAULT NOW()
	);

	CREATE TABLE IF NOT EXISTS day_schedules (
		id              BIGSERIAL PRIMARY KEY,
		user_id         BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
		wake_hour       INT NOT NULL DEFAULT 7,
		work_start_hour INT NOT NULL DEFAULT 9,
		work_end_hour   INT NOT NULL DEFAULT 18,
		sleep_hour      INT NOT NULL DEFAULT 23,
		work_days       INT[] NOT NULL DEFAULT '{0,1,2,3,4}',
		train_location  VARCHAR(10) NOT NULL DEFAULT 'mixed',
		updated_at      TIMESTAMPTZ DEFAULT NOW()
	);

	CREATE TABLE IF NOT EXISTS weight_logs (
		id         BIGSERIAL PRIMARY KEY,
		user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		weight_kg  NUMERIC(5,2) NOT NULL,
		logged_at  TIMESTAMPTZ DEFAULT NOW(),
		note       TEXT
	);
	CREATE INDEX IF NOT EXISTS idx_weight_logs_user_date ON weight_logs(user_id, logged_at DESC);

	CREATE TABLE IF NOT EXISTS exercises (
		id            BIGSERIAL PRIMARY KEY,
		name          VARCHAR(100) NOT NULL,
		name_ru       VARCHAR(100) NOT NULL,
		location      VARCHAR(10) NOT NULL,
		difficulty    VARCHAR(10) NOT NULL,
		muscle_groups TEXT[] NOT NULL,
		sets          INT NOT NULL DEFAULT 3,
		reps          INT NOT NULL DEFAULT 12,
		duration_sec  INT,
		calories_est  INT NOT NULL DEFAULT 50,
		video_url     TEXT,
		tips_good     TEXT,
		tips_bad      TEXT
	);

	CREATE TABLE IF NOT EXISTS workouts (
		id            BIGSERIAL PRIMARY KEY,
		user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		name          VARCHAR(100) NOT NULL,
		location      VARCHAR(10) NOT NULL,
		duration_min  INT NOT NULL DEFAULT 45,
		calories_est  INT NOT NULL DEFAULT 300,
		scheduled_at  TIMESTAMPTZ NOT NULL,
		completed_at  TIMESTAMPTZ
	);

	CREATE TABLE IF NOT EXISTS workout_exercises (
		workout_id  BIGINT REFERENCES workouts(id) ON DELETE CASCADE,
		exercise_id BIGINT REFERENCES exercises(id),
		sort_order  INT NOT NULL DEFAULT 0,
		PRIMARY KEY (workout_id, exercise_id)
	);
	`)
	return err
}