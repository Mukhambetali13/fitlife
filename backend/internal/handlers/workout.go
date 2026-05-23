package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"fitlife/internal/middleware"
	"fitlife/internal/services"
)

type WorkoutHandler struct {
	workoutService *services.WorkoutService
}

func NewWorkoutHandler(ws *services.WorkoutService) *WorkoutHandler {
	return &WorkoutHandler{workoutService: ws}
}

// GET /api/v1/workouts
func (h *WorkoutHandler) GetRecommended(c *gin.Context) {
	userID := middleware.GetUserID(c)

	workouts, err := h.workoutService.GetRecommended(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get recommended workouts"})
		return
	}

	c.JSON(http.StatusOK, workouts)
}

// GET /api/v1/workouts/:id
func (h *WorkoutHandler) GetByID(c *gin.Context) {
	userID := middleware.GetUserID(c)
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid workout ID"})
		return
	}

	workout, err := h.workoutService.GetByID(c.Request.Context(), userID, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get workout"})
		return
	}

	c.JSON(http.StatusOK, workout)
}

// POST /api/v1/workouts/:id/complete
func (h *WorkoutHandler) MarkComplete(c *gin.Context) {
	userID := middleware.GetUserID(c)
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid workout ID"})
		return
	}

	if err := h.workoutService.MarkComplete(c.Request.Context(), userID, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark workout complete"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Workout marked complete"})
}

// GET /api/v1/workouts/exercises
func (h *WorkoutHandler) GetExercises(c *gin.Context) {
	exercises, err := h.workoutService.GetExercises(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get exercises"})
		return
	}

	c.JSON(http.StatusOK, exercises)
}
