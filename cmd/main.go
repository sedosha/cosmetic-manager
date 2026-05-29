package main

import (
	"cosmetic-manager/config"
	_ "cosmetic-manager/docs"
	"cosmetic-manager/models"
	"cosmetic-manager/routes"

	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	"github.com/gin-gonic/gin"
)

// @title BeautyBox API
// @version 1.0
// @description API для управления персональной косметической коллекцией
// @host localhost:8080
// @BasePath /

// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

func main() {
	config.ConnectDatabase()

	config.DB.AutoMigrate(
		&models.User{},
		&models.Category{},
		&models.Product{},
	)

	r := gin.Default()

	r.LoadHTMLGlob("templates/*")
	r.Static("/static", "./static")

	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	routes.SetupRoutes(r)

	r.Run(":8080")
}
