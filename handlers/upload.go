package handlers

import (
	"fmt"
	"path/filepath"

	"github.com/gin-gonic/gin"
)

// UploadImage godoc
// @Summary Загрузка изображения
// @Description Загружает изображение продукта
// @Tags upload
// @Security BearerAuth
// @Accept multipart/form-data
// @Produce json
// @Param image formData file true "Image"
// @Success 200 {object} map[string]string
// @Router /upload [post]

func UploadImage(c *gin.Context) {

	file, err := c.FormFile("image")

	if err != nil {

		c.JSON(400, gin.H{
			"error": err.Error(),
		})

		return
	}

	filename := filepath.Base(file.Filename)

	path := fmt.Sprintf("./static/uploads/%s", filename)

	err = c.SaveUploadedFile(file, path)

	if err != nil {

		c.JSON(500, gin.H{
			"error": err.Error(),
		})

		return
	}

	c.JSON(200, gin.H{
		"path": "/static/uploads/" + filename,
	})
}
