package models

import "time"

type Product struct {
	ID        uint      `json:"id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	UserID    uint      `json:"user_id"`
	Name      *string   `json:"name"`
	Brand     *string   `json:"brand"`
	Category  *string   `json:"category"`
	Price     *float64  `json:"price"`

	Rating *int `json:"rating"`

	Image string `json:"image"`

	MonthsAfterOpening *int `json:"months_after_opening"`

	PurchaseDate *time.Time `json:"purchase_date"`

	OpenDate *time.Time `json:"open_date"`

	ExpireDate *time.Time `json:"expire_date"`
}
