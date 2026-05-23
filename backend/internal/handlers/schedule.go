package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fitlife/internal/middleware"
	"fitlife/internal/models"
	"fitlife/internal/services"
)

type ScheduleHandler struct {
	scheduleService *services.ScheduleService
}

func NewScheduleHandler(s *services.ScheduleService) *ScheduleHandler {
	return &ScheduleHandler{scheduleService: s}
}

// GET /api/v1/schedule/today
func (h *ScheduleHandler) GetToday(c *gin.Context) {
	userID := middleware.GetUserID(c)

	plan, err := h.scheduleService.GetDayPlan(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить расписание"})
		return
	}

	c.JSON(http.StatusOK, plan)
}

// GET /api/v1/schedule/week
func (h *ScheduleHandler) GetWeek(c *gin.Context) {
	userID := middleware.GetUserID(c)

	plans, err := h.scheduleService.GetWeekPlan(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось получить план недели"})
		return
	}

	c.JSON(http.StatusOK, plans)
}

// PUT /api/v1/schedule/shift — перенести тренировку
func (h *ScheduleHandler) ShiftWorkout(c *gin.Context) {
	userID := middleware.GetUserID(c)

	var req models.ShiftWorkoutRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updated, err := h.scheduleService.ShiftWorkout(c.Request.Context(), userID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось перенести тренировку"})
		return
	}

	c.JSON(http.StatusOK, updated)
}

// PUT /api/v1/schedule/settings — обновить базовые настройки режима
func (h *ScheduleHandler) UpdateSettings(c *gin.Context) {
	userID := middleware.GetUserID(c)

	var sched models.DaySchedule
	if err := c.ShouldBindJSON(&sched); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	sched.UserID = userID

	if err := h.scheduleService.UpdateSettings(c.Request.Context(), sched); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось сохранить настройки"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Расписание обновлено"})
}