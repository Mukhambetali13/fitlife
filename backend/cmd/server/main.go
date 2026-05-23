package main

import (
	"log"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"fitlife/internal/handlers"
	"fitlife/internal/middleware"
	"fitlife/internal/repository"
	"fitlife/internal/services"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	db, err := repository.NewPostgresDB(os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	if err := repository.RunMigrations(db); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}

	// Repos
	userRepo := repository.NewUserRepository(db)
	scheduleRepo := repository.NewScheduleRepository(db)
	weightRepo := repository.NewWeightRepository(db)
	workoutRepo := repository.NewWorkoutRepository(db)

	// Services
	authService := services.NewAuthService(userRepo, os.Getenv("JWT_SECRET"))
	scheduleService := services.NewScheduleService(scheduleRepo)
	weightService := services.NewWeightService(weightRepo)
	workoutService := services.NewWorkoutService(workoutRepo, scheduleRepo)
	planService := services.NewPlanService(scheduleRepo, workoutRepo)

	// Handlers
	authHandler := handlers.NewAuthHandler(authService)
	onboardingHandler := handlers.NewOnboardingHandler(authService, scheduleService, planService)
	scheduleHandler := handlers.NewScheduleHandler(scheduleService)
	weightHandler := handlers.NewWeightHandler(weightService)
	workoutHandler := handlers.NewWorkoutHandler(workoutService)
	progressHandler := handlers.NewProgressHandler(weightService, workoutService)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", os.Getenv("FRONTEND_URL")},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	// Public routes
	api := r.Group("/api/v1")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.RefreshToken)
		}
	}

	// Protected routes
	protected := r.Group("/api/v1")
	protected.Use(middleware.AuthMiddleware(os.Getenv("JWT_SECRET")))
	{
		protected.POST("/onboarding", onboardingHandler.CompleteOnboarding)
		protected.GET("/onboarding/status", onboardingHandler.GetStatus)

		sched := protected.Group("/schedule")
		{
			sched.GET("/today", scheduleHandler.GetToday)
			sched.GET("/week", scheduleHandler.GetWeek)
			sched.PUT("/shift", scheduleHandler.ShiftWorkout)
			sched.PUT("/settings", scheduleHandler.UpdateSettings)
		}

		weight := protected.Group("/weight")
		{
			weight.POST("/", weightHandler.LogWeight)
			weight.GET("/history", weightHandler.GetHistory)
			weight.GET("/stats", weightHandler.GetStats)
		}

		workouts := protected.Group("/workouts")
		{
			workouts.GET("/", workoutHandler.GetRecommended)
			workouts.GET("/:id", workoutHandler.GetByID)
			workouts.POST("/:id/complete", workoutHandler.MarkComplete)
			workouts.GET("/exercises", workoutHandler.GetExercises)
		}

		progress := protected.Group("/progress")
		{
			progress.GET("/month", progressHandler.GetMonthSummary)
			progress.GET("/week", progressHandler.GetWeekSummary)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("FitLife server running on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}