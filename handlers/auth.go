package handlers

import (
	"cosmetic-manager/config"
	"cosmetic-manager/models"
	"cosmetic-manager/utils"
	"net/http"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// Register godoc
// @Summary Регистрация пользователя
// @Description Создает нового пользователя
// @Tags auth
// @Accept json
// @Produce json
// @Param user body models.User true "User"
// @Success 200 {object} models.AuthResponse
// @Router /register [post]
func Register(c *gin.Context) {

	var input models.User

	if err := c.ShouldBindJSON(&input); err != nil {

		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})

		return
	}

	hashedPassword, err :=
		bcrypt.GenerateFromPassword(
			[]byte(input.Password),
			14,
		)

	if err != nil {

		c.JSON(http.StatusInternalServerError,
			gin.H{
				"error": "password hash error",
			},
		)

		return
	}

	user := models.User{

		Username: input.Username,

		Email: input.Email,

		Password: string(hashedPassword),
	}

	config.DB.Create(&user)

	token, _ := utils.GenerateJWT(user.ID)

	c.JSON(http.StatusOK, gin.H{
		"token":    token,
		"username": user.Username,
	})
}

// Login godoc
// @Summary Авторизация
// @Description Выполняет вход пользователя
// @Tags auth
// @Accept json
// @Produce json
// @Param user body models.User true "User"
// @Success 200 {object} models.AuthResponse
// @Router /login [post]
func Login(c *gin.Context) {

	var input models.User

	if err := c.ShouldBindJSON(&input); err != nil {

		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})

		return
	}

	var user models.User

	result :=
		config.DB.
			Where("email = ?", input.Email).
			First(&user)

	if result.Error != nil {

		c.JSON(http.StatusUnauthorized,
			gin.H{
				"error": "user not found",
			},
		)

		return
	}

	err := bcrypt.CompareHashAndPassword(

		[]byte(user.Password),

		[]byte(input.Password),
	)

	if err != nil {

		c.JSON(http.StatusUnauthorized,
			gin.H{
				"error": "wrong password",
			},
		)

		return
	}

	token, _ := utils.GenerateJWT(user.ID)

	c.JSON(http.StatusOK, gin.H{

		"token": token,

		"username": user.Username,
	})
}
