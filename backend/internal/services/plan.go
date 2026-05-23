package services

import (
	"context"
	"fmt"
	"time"

	"fitlife/internal/models"
	"fitlife/internal/repository"
)

type PlanService struct {
	scheduleRepo *repository.ScheduleRepository
	workoutRepo  *repository.WorkoutRepository
}

func NewPlanService(sr *repository.ScheduleRepository, wr *repository.WorkoutRepository) *PlanService {
	return &PlanService{scheduleRepo: sr, workoutRepo: wr}
}

// BuildDayPlan строит план дня на основе расписания пользователя
func (s *PlanService) BuildDayPlan(ctx context.Context, userID int64, sched models.DaySchedule, profile models.Profile) (*models.DayPlan, error) {
	now := time.Now()
	isWorkDay := s.isWorkDay(now.Weekday(), sched.WorkDays)

	blocks := s.buildTimeBlocks(sched, isWorkDay)

	// Определяем окно для тренировки
	trainHour := s.calcTrainHour(sched, isWorkDay)

	// Подбираем тренировку под профиль
	workout, err := s.workoutRepo.GetRecommendedWorkout(ctx, userID, sched.TrainLocation, profile.GoalType)
	if err == nil && workout != nil {
		workout.ScheduledAt = time.Date(now.Year(), now.Month(), now.Day(), trainHour, 30, 0, 0, now.Location())
	}

	tips := s.generateTips(sched, profile)

	return &models.DayPlan{
		Date:     now.Format("2006-01-02"),
		Schedule: blocks,
		Workout:  workout,
		Tips:     tips,
	}, nil
}

func (s *PlanService) buildTimeBlocks(sched models.DaySchedule, isWorkDay bool) []models.TimeBlock {
	blocks := []models.TimeBlock{}

	// Подъём
	blocks = append(blocks, models.TimeBlock{
		Hour:  sched.WakeHour,
		Label: "Подъём",
		Type:  "wake",
		Note:  "Взвесьтесь натощак",
	})

	// Завтрак через 30 мин после подъёма
	blocks = append(blocks, models.TimeBlock{
		Hour:  sched.WakeHour,
		Label: "Завтрак",
		Type:  "eat",
		Note:  "≈ 500 ккал",
	})

	if isWorkDay {
		blocks = append(blocks, models.TimeBlock{
			Hour:  sched.WorkStartHour,
			Label: "Начало работы",
			Type:  "work",
		})

		lunchHour := sched.WorkStartHour + (sched.WorkEndHour-sched.WorkStartHour)/2
		blocks = append(blocks, models.TimeBlock{
			Hour:  lunchHour,
			Label: "Обед",
			Type:  "eat",
			Note:  "≈ 600 ккал",
		})

		blocks = append(blocks, models.TimeBlock{
			Hour:  sched.WorkEndHour,
			Label: "Конец работы",
			Type:  "work",
		})
	}

	// Тренировка
	trainHour := s.calcTrainHour(sched, isWorkDay)
	blocks = append(blocks, models.TimeBlock{
		Hour:  trainHour,
		Label: "Тренировка",
		Type:  "train",
		Note:  "45 мин",
	})

	// Ужин после тренировки
	blocks = append(blocks, models.TimeBlock{
		Hour:  trainHour + 2,
		Label: "Ужин",
		Type:  "eat",
		Note:  "≈ 400 ккал",
	})

	// Сон
	recSleep := s.calcRecommendedSleep(sched)
	blocks = append(blocks, models.TimeBlock{
		Hour:  recSleep,
		Label: "Отход ко сну",
		Type:  "sleep",
		Note:  fmt.Sprintf("Рекомендуется %d:00 для 8 ч сна", recSleep),
	})

	return blocks
}

func (s *PlanService) calcTrainHour(sched models.DaySchedule, isWorkDay bool) int {
	if isWorkDay {
		return sched.WorkEndHour // сразу после работы
	}
	// В выходной — утром, через 1.5 ч после подъёма
	return sched.WakeHour + 2
}

func (s *PlanService) calcRecommendedSleep(sched models.DaySchedule) int {
	// 8 часов сна до пробуждения
	rec := sched.WakeHour - 8
	if rec < 0 {
		rec += 24
	}
	return rec
}

func (s *PlanService) isWorkDay(weekday time.Weekday, workDays []int) bool {
	// Go: Monday=1..Sunday=0; workDays: 0=Mon..6=Sun
	day := int(weekday)
	if day == 0 {
		day = 6
	} else {
		day--
	}
	for _, d := range workDays {
		if d == day {
			return true
		}
	}
	return false
}

func (s *PlanService) generateTips(sched models.DaySchedule, profile models.Profile) []string {
	tips := []string{}

	sleepHours := sched.WakeHour - (sched.SleepHour - 24)
	if sched.WakeHour > sched.SleepHour {
		sleepHours = sched.WakeHour - sched.SleepHour
	} else {
		sleepHours = (24 - sched.SleepHour) + sched.WakeHour
	}

	if sleepHours < 7 {
		tips = append(tips, fmt.Sprintf(
			"Вы спите %.0f ч — недосып замедляет жиросжигание на 20-30%%. Попробуйте лечь в %d:00.",
			float64(sleepHours), s.calcRecommendedSleep(sched),
		))
	}

	if profile.GoalType == models.GoalLoseWeight {
		tips = append(tips, "Пейте воду за 30 мин до каждого приёма пищи — это снижает аппетит на 20%.")
	}

	freeHours := sched.SleepHour - sched.WorkEndHour
	if freeHours < 2 {
		tips = append(tips, "После работы мало свободного времени. Рассмотрите утреннюю тренировку перед работой.")
	}

	return tips
}