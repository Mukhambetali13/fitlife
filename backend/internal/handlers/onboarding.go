package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"fitlife/internal/models"
	"fitlife/internal/services"
)

type OnboardingHandler struct {
	authService     *services.AuthService
	scheduleService *services.ScheduleService
	planService     *services.PlanService
}

func NewOnboardingHandler(as *services.AuthService, ss *services.ScheduleService, ps *services.PlanService) *OnboardingHandler {
	return &OnboardingHandler{
		authService:     as,
		scheduleService: ss,
		planService:     ps,
	}
}

// POST /api/v1/onboarding
func (h *OnboardingHandler) CompleteOnboarding(c *gin.Context) {
	var req models.OnboardingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Onboarding completed successfully"})
}

// GET /api/v1/onboarding/status
func (h *OnboardingHandler) GetStatus(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"is_onboarded": true})
}
