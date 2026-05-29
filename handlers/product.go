package handlers

import (
	"cosmetic-manager/config"
	"cosmetic-manager/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GetProducts godoc
// @Summary Получение списка косметики
// @Description Возвращает список косметических продуктов пользователя
// @Tags products
// @Security BearerAuth
// @Produce json
// @Success 200 {array} models.Product
// @Router /products [get]
func GetProducts(c *gin.Context) {

	var products []models.Product

	config.DB.Find(&products)

	c.JSON(http.StatusOK, products)
}

// CreateProduct godoc
// @Summary Создание косметического продукта
// @Description Добавляет новый косметический продукт в коллекцию
// @Tags products
// @Security BearerAuth
// @Accept json
// @Produce json
// @Param product body models.Product true "Product"
// @Success 200 {object} models.Product
// @Router /products [post]
func CreateProduct(c *gin.Context) {

	var product models.Product

	if err := c.ShouldBindJSON(&product); err != nil {

		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})

		return
	}

	result := config.DB.Create(&product)

	if result.Error != nil {

		c.JSON(http.StatusInternalServerError, gin.H{
			"error": result.Error.Error(),
		})

		return
	}

	c.JSON(http.StatusOK, product)
}

// UpdateProduct godoc
// @Summary Обновление продукта
// @Description Редактирует информацию о косметическом продукте
// @Tags products
// @Security BearerAuth
// @Accept json
// @Produce json
// @Param id path int true "Product ID"
// @Param product body models.Product true "Product"
// @Success 200 {object} models.Product
// @Router /products/{id} [put]
func UpdateProduct(c *gin.Context) {

	id := c.Param("id")

	var product models.Product

	result := config.DB.First(&product, id)

	if result.Error != nil {

		c.JSON(http.StatusNotFound, gin.H{
			"error": "product not found",
		})

		return
	}

	var updatedProduct models.Product

	if err := c.ShouldBindJSON(&updatedProduct); err != nil {

		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})

		return
	}

	product.Name = updatedProduct.Name

	product.Brand = updatedProduct.Brand

	product.Category = updatedProduct.Category

	product.Price = updatedProduct.Price

	product.Image = updatedProduct.Image

	product.Rating = updatedProduct.Rating

	product.MonthsAfterOpening =
		updatedProduct.MonthsAfterOpening

	product.PurchaseDate =
		updatedProduct.PurchaseDate

	product.OpenDate =
		updatedProduct.OpenDate

	product.ExpireDate =
		updatedProduct.ExpireDate

	config.DB.Save(&product)

	c.JSON(http.StatusOK, product)
}

// DeleteProduct godoc
// @Summary Удаление продукта
// @Description Удаляет косметический продукт из коллекции
// @Tags products
// @Security BearerAuth
// @Produce json
// @Param id path int true "Product ID"
// @Success 200 {object} map[string]interface{}
// @Router /products/{id} [delete]
func DeleteProduct(c *gin.Context) {

	id := c.Param("id")

	config.DB.Delete(&models.Product{}, id)

	c.JSON(http.StatusOK, gin.H{
		"message": "product deleted",
	})
}
