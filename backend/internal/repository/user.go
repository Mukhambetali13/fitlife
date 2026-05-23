package repository

import (
	"context"
	"database/sql"

	"fitlife/internal/models"
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

// ExistsByEmail checks if user exists with the given email
func (r *UserRepository) ExistsByEmail(ctx context.Context, email string) (bool, error) {
	var exists bool
	query := `SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)`
	err := r.db.QueryRowContext(ctx, query, email).Scan(&exists)
	return exists, err
}

// Create inserts a new user into the database
func (r *UserRepository) Create(ctx context.Context, user models.User) (*models.User, error) {
	query := `
		INSERT INTO users (email, password_hash, name, is_onboarded)
		VALUES ($1, $2, $3, $4)
		RETURNING id, email, name, is_onboarded, created_at
	`
	var created models.User
	err := r.db.QueryRowContext(
		ctx, query, user.Email, user.PasswordHash, user.Name, user.IsOnboarded,
	).Scan(&created.ID, &created.Email, &created.Name, &created.IsOnboarded, &created.CreatedAt)
	if err != nil {
		return nil, err
	}
	return &created, nil
}

// GetByEmail retrieves a user by email
func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	query := `SELECT id, email, password_hash, name, is_onboarded, created_at FROM users WHERE email = $1`
	var user models.User
	err := r.db.QueryRowContext(ctx, query, email).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.Name, &user.IsOnboarded, &user.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// GetByID retrieves a user by ID
func (r *UserRepository) GetByID(ctx context.Context, id int64) (*models.User, error) {
	query := `SELECT id, email, password_hash, name, is_onboarded, created_at FROM users WHERE id = $1`
	var user models.User
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.Name, &user.IsOnboarded, &user.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &user, nil
}
