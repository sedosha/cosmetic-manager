package middleware

import (
	"cosmetic-manager/utils"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func AuthMiddleware() gin.HandlerFunc {

	return func(c *gin.Context) {

		authHeader :=
			c.GetHeader("Authorization")

		if authHeader == "" {

			c.JSON(http.StatusUnauthorized,
				gin.H{
					"error": "missing token",
				},
			)

			c.Abort()

			return
		}

		tokenString :=
			strings.Replace(
				authHeader,
				"Bearer ",
				"",
				1,
			)

		token, err :=
			utils.ParseJWT(tokenString)

		if err != nil || !token.Valid {

			c.JSON(http.StatusUnauthorized,
				gin.H{
					"error": "invalid token",
				},
			)

			c.Abort()

			return
		}

		claims := token.Claims.(jwt.MapClaims)

		c.Set(
			"user_id",
			uint(claims["user_id"].(float64)),
		)

		c.Next()
	}
}
