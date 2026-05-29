package routes

import (
	"cosmetic-manager/handlers"
	"cosmetic-manager/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {

	r.GET("/", func(c *gin.Context) {
		c.HTML(200, "index.html", nil)
	})

	r.GET("/login-page", func(c *gin.Context) {
		c.HTML(200, "login.html", nil)
	})

	r.GET("/register-page", func(c *gin.Context) {
		c.HTML(200, "register.html", nil)
	})

	r.POST("/register", handlers.Register)

	r.POST("/login", handlers.Login)

	r.POST("/upload", handlers.UploadImage)

	authorized := r.Group("/")

	authorized.Use(middleware.AuthMiddleware())

	authorized.GET("/products", handlers.GetProducts)

	authorized.POST("/products", handlers.CreateProduct)

	authorized.PUT("/products/:id", handlers.UpdateProduct)

	authorized.DELETE("/products/:id", handlers.DeleteProduct)
}
