package repository

import (
	"context"
	"database/sql"

	"fitlife/internal/models"
)

type WorkoutRepository struct {
	db *sql.DB
}

func NewWorkoutRepository(db *sql.DB) *WorkoutRepository {
	return &WorkoutRepository{db: db}
}

// GetRecommendedWorkout — получение рекомендованной тренировки
func (r *WorkoutRepository) GetRecommendedWorkout(ctx context.Context, userID int64, location models.TrainLocation, goal models.GoalType) (*models.Workout, error) {
	return &models.Workout{
		ID:          1,
		UserID:      userID,
		Name:        "Базовая тренировка",
		Location:    location,
		Exercises:   []models.Exercise{},
		DurationMin: 45,
		CaloriesEst: 300,
	}, nil
}
