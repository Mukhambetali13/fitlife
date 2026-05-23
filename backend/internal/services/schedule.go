package services

import (
	"context"

	"fitlife/internal/models"
	"fitlife/internal/repository"
)

type ScheduleService struct {
	scheduleRepo *repository.ScheduleRepository
}

func NewScheduleService(sr *repository.ScheduleRepository) *ScheduleService {
	return &ScheduleService{scheduleRepo: sr}
}

func (s *ScheduleService) GetDayPlan(ctx context.Context, userID int64) (*models.DayPlan, error) {
	return &models.DayPlan{
		Date:     "2026-05-23",
		Schedule: []models.TimeBlock{},
		Workout:  nil,
		Tips:     []string{"Пейте больше воды"},
	}, nil
}

func (s *ScheduleService) GetWeekPlan(ctx context.Context, userID int64) ([]models.DayPlan, error) {
	return []models.DayPlan{
		{
			Date:     "2026-05-23",
			Schedule: []models.TimeBlock{},
			Workout:  nil,
			Tips:     []string{"Пейте больше воды"},
		},
	}, nil
}

func (s *ScheduleService) ShiftWorkout(ctx context.Context, userID int64, req models.ShiftWorkoutRequest) (*models.DayPlan, error) {
	return &models.DayPlan{
		Date:     req.Date,
		Schedule: []models.TimeBlock{},
		Workout:  nil,
		Tips:     []string{"Тренировка перенесена"},
	}, nil
}

func (s *ScheduleService) UpdateSettings(ctx context.Context, sched models.DaySchedule) error {
	return nil
}
