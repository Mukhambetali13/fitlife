package models

import (
	"time"
)

// User — основной профиль пользователя
type User struct {
	ID          int64     `json:"id" db:"id"`
	Email       string    `json:"email" db:"email"`
	PasswordHash string   `json:"-" db:"password_hash"`
	Name        string    `json:"name" db:"name"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
	IsOnboarded bool      `json:"is_onboarded" db:"is_onboarded"`
}

// Profile — физические данные и цель
type Profile struct {
	UserID      int64     `json:"user_id" db:"user_id"`
	WeightKg    float64   `json:"weight_kg" db:"weight_kg"`
	HeightCm    int       `json:"height_cm" db:"height_cm"`
	AgeYears    int       `json:"age_years" db:"age_years"`
	GoalType    GoalType  `json:"goal_type" db:"goal_type"`
	GoalWeightKg *float64 `json:"goal_weight_kg,omitempty" db:"goal_weight_kg"`
	GoalMonths  int       `json:"goal_months" db:"goal_months"`
	UpdatedAt   time.Time `json:"updated_at" db:"updated_at"`
}

type GoalType string
const (
	GoalLoseWeight GoalType = "lose_weight"
	GoalTone       GoalType = "tone"
	GoalStrength   GoalType = "strength"
)

// DaySchedule — режим дня пользователя
type DaySchedule struct {
	ID            int64     `json:"id" db:"id"`
	UserID        int64     `json:"user_id" db:"user_id"`
	WakeHour      int       `json:"wake_hour" db:"wake_hour"`
	WorkStartHour int       `json:"work_start_hour" db:"work_start_hour"`
	WorkEndHour   int       `json:"work_end_hour" db:"work_end_hour"`
	SleepHour     int       `json:"sleep_hour" db:"sleep_hour"`
	WorkDays      []int     `json:"work_days" db:"work_days"` // 0=Mon..6=Sun
	TrainLocation TrainLocation `json:"train_location" db:"train_location"`
	UpdatedAt     time.Time `json:"updated_at" db:"updated_at"`
}

type TrainLocation string
const (
	LocationGym    TrainLocation = "gym"
	LocationHome   TrainLocation = "home"
	LocationMixed  TrainLocation = "mixed"
)

// WeightLog — запись веса
type WeightLog struct {
	ID        int64     `json:"id" db:"id"`
	UserID    int64     `json:"user_id" db:"user_id"`
	WeightKg  float64   `json:"weight_kg" db:"weight_kg"`
	LoggedAt  time.Time `json:"logged_at" db:"logged_at"`
	Note      string    `json:"note,omitempty" db:"note"`
}

// Exercise — упражнение из библиотеки
type Exercise struct {
	ID           int64    `json:"id" db:"id"`
	Name         string   `json:"name" db:"name"`
	NameRu       string   `json:"name_ru" db:"name_ru"`
	Location     TrainLocation `json:"location" db:"location"`
	Difficulty   Difficulty   `json:"difficulty" db:"difficulty"`
	MuscleGroups []string `json:"muscle_groups" db:"muscle_groups"`
	Sets         int      `json:"sets" db:"sets"`
	Reps         int      `json:"reps" db:"reps"`
	DurationSec  *int     `json:"duration_sec,omitempty" db:"duration_sec"`
	CaloriesEst  int      `json:"calories_est" db:"calories_est"`
	VideoURL     string   `json:"video_url,omitempty" db:"video_url"`
	TipsGood     string   `json:"tips_good" db:"tips_good"`
	TipsBad      string   `json:"tips_bad" db:"tips_bad"`
}

type Difficulty string
const (
	DifficultyEasy   Difficulty = "easy"
	DifficultyMedium Difficulty = "medium"
	DifficultyHard   Difficulty = "hard"
)

// Workout — тренировка (набор упражнений)
type Workout struct {
	ID          int64      `json:"id" db:"id"`
	UserID      int64      `json:"user_id" db:"user_id"`
	Name        string     `json:"name" db:"name"`
	Location    TrainLocation `json:"location" db:"location"`
	Exercises   []Exercise `json:"exercises"`
	DurationMin int        `json:"duration_min" db:"duration_min"`
	CaloriesEst int        `json:"calories_est" db:"calories_est"`
	ScheduledAt time.Time  `json:"scheduled_at" db:"scheduled_at"`
	CompletedAt *time.Time `json:"completed_at,omitempty" db:"completed_at"`
}

// DayPlan — готовый план на день (возвращается клиенту)
type DayPlan struct {
	Date     string      `json:"date"`
	Schedule []TimeBlock `json:"schedule"`
	Workout  *Workout    `json:"workout,omitempty"`
	Tips     []string    `json:"tips"`
}

type TimeBlock struct {
	Hour    int    `json:"hour"`
	Label   string `json:"label"`
	Type    string `json:"type"` // sleep|work|train|eat|free
	Note    string `json:"note,omitempty"`
}

// MonthProgress — итоги месяца
type MonthProgress struct {
	UserID         int64         `json:"user_id"`
	Month          string        `json:"month"`
	StartWeight    float64       `json:"start_weight"`
	EndWeight      float64       `json:"end_weight"`
	WeightDelta    float64       `json:"weight_delta"`
	WorkoutsTotal  int           `json:"workouts_total"`
	WorkoutsDone   int           `json:"workouts_done"`
	CaloriesBurned int           `json:"calories_burned"`
	AvgSleepHours  float64       `json:"avg_sleep_hours"`
	AvgStepsDay    int           `json:"avg_steps_day"`
	WeeklyWeights  []WeekWeight  `json:"weekly_weights"`
	Badge          string        `json:"badge,omitempty"`
}

type WeekWeight struct {
	Week   int     `json:"week"`
	Weight float64 `json:"weight"`
	Delta  float64 `json:"delta"`
}

// --- Request/Response DTOs ---

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
	Name     string `json:"name" binding:"required"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type TokenResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	User         User   `json:"user"`
}

type OnboardingRequest struct {
	Profile  Profile     `json:"profile" binding:"required"`
	Schedule DaySchedule `json:"schedule" binding:"required"`
}

type ShiftWorkoutRequest struct {
	Date        string `json:"date" binding:"required"`
	NewHour     int    `json:"new_hour" binding:"required"`
	AdjustSleep bool   `json:"adjust_sleep"`
}

type LogWeightRequest struct {
	WeightKg float64 `json:"weight_kg" binding:"required,min=20,max=300"`
	Note     string  `json:"note"`
}