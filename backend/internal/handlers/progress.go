package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fitlife/internal/middleware"
	"fitlife/internal/services"
)

type ProgressHandler struct {
	weightService  *services.WeightService
	workoutService *services.WorkoutService
}

func NewProgressHandler(weightService *services.WeightService, workoutService *services.WorkoutService) *ProgressHandler {
	return &ProgressHandler{
		weightService:  weightService,
		workoutService: workoutService,
	}
}

// GET /api/v1/progress/month
func (h *ProgressHandler) GetMonthSummary(c *gin.Context) {
	userID := middleware.GetUserID(c)

	summary, err := h.workoutService.GetMonthSummary(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get month summary"})
		return
	}

	c.JSON(http.StatusOK, summary)
}

// GET /api/v1/progress/week
func (h *ProgressHandler) GetWeekSummary(c *gin.Context) {
	userID := middleware.GetUserID(c)

	summary, err := h.workoutService.GetWeekSummary(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get week summary"})
		return
	}

	c.JSON(http.StatusOK, summary)
}
