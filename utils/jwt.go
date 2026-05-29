package utils

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var jwtKey = []byte("beautybox_secret")

func GenerateJWT(userID uint) (string, error) {

	token := jwt.NewWithClaims(

		jwt.SigningMethodHS256,

		jwt.MapClaims{
			"user_id": userID,
			"exp": time.Now().
				Add(time.Hour * 72).
				Unix(),
		},
	)

	return token.SignedString(jwtKey)
}

func ParseJWT(tokenString string) (*jwt.Token, error) {

	return jwt.Parse(

		tokenString,

		func(token *jwt.Token) (interface{}, error) {

			return jwtKey, nil
		},
	)
}
