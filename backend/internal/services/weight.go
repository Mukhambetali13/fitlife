package services

import (
	"context"

	"fitlife/internal/models"
	"fitlife/internal/repository"
)

type WeightService struct {
	weightRepo *repository.WeightRepository
}

func NewWeightService(wr *repository.WeightRepository) *WeightService {
	return &WeightService{weightRepo: wr}
}

func (s *WeightService) LogWeight(ctx context.Context, userID int64, req models.LogWeightRequest) error {
	return nil
}

func (s *WeightService) GetHistory(ctx context.Context, userID int64) ([]models.WeightLog, error) {
	return []models.WeightLog{}, nil
}

func (s *WeightService) GetStats(ctx context.Context, userID int64) (map[string]interface{}, error) {
	return map[string]interface{}{}, nil
}
