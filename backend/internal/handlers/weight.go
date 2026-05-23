package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fitlife/internal/middleware"
	"fitlife/internal/models"
	"fitlife/internal/services"
)

type WeightHandler struct {
	weightService *services.WeightService
}

func NewWeightHandler(ws *services.WeightService) *WeightHandler {
	return &WeightHandler{weightService: ws}
}

// POST /api/v1/weight/
func (h *WeightHandler) LogWeight(c *gin.Context) {
	userID := middleware.GetUserID(c)

	var req models.LogWeightRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.weightService.LogWeight(c.Request.Context(), userID, req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to log weight"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Weight logged successfully"})
}

// GET /api/v1/weight/history
func (h *WeightHandler) GetHistory(c *gin.Context) {
	userID := middleware.GetUserID(c)

	history, err := h.weightService.GetHistory(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get history"})
		return
	}

	c.JSON(http.StatusOK, history)
}

// GET /api/v1/weight/stats
func (h *WeightHandler) GetStats(c *gin.Context) {
	userID := middleware.GetUserID(c)

	stats, err := h.weightService.GetStats(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get stats"})
		return
	}

	c.JSON(http.StatusOK, stats)
}
