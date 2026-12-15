package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/aws/aws-lambda-go/lambda"
	awsconfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/sqs"
	"github.com/awslabs/aws-lambda-go-api-proxy/httpadapter"
	"github.com/joho/godotenv"
	cfg "github.com/jonathantrevino/portfolios.now/apps/api/internal/config"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/database"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/httpx"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/roles"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/storage"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/submit"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {

	_ = godotenv.Load()

	dbURL := os.Getenv("DATABASE_URL")

	if dbURL == "" {
		return errors.New("DATABASE_URL is not set")
	}

	ctx := context.Background()
	pool, err := database.Connect(ctx, dbURL)

	if err != nil {
		return fmt.Errorf("could not connect to database: %w", err)
	}

	defer pool.Close()

	router := http.NewServeMux()
	router.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			httpx.WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"status": "database unavailable"})
			return
		}
		httpx.WriteJSON(w, 200, map[string]string{"status": "ok"})
	})

	awsCfg, err := awsconfig.LoadDefaultConfig(ctx)
	if err != nil {
		return fmt.Errorf("loading AWS config: %w", err)
	}

	bucket := os.Getenv("S3_SCREENSHOT_BUCKET")
	if bucket == "" {
		return errors.New("S3_SCREENSHOT_BUCKET is required")
	}

	queueURL := os.Getenv("SQS_SUBMIT_QUEUE_URL")
	if queueURL == "" {
		return errors.New("SQS_SUBMIT_QUEUE_URL is required")
	}

	// secrets for rate limitting using hashed ips
	cfg := cfg.Config{
		InternalSecret: os.Getenv("INTERNAL_API_SECRET"),
		IPHashSalt:     os.Getenv("IP_HASH_SALT"),
		SQS:            sqs.NewFromConfig(awsCfg),
		Store:          storage.New(awsCfg, bucket),
		SubmitQueueURL: queueURL,
	}

	if cfg.InternalSecret == "" || cfg.IPHashSalt == "" {
		return errors.New("INTERNAL_API_SECRET and IP_HASH_SALT are required")
	}

	// register extra routes
	submit.RegisterRoutes(router, pool, cfg)
	roles.RegisterRoutes(router, pool, cfg)

	// run in lambda
	if os.Getenv("AWS_LAMBDA_FUNCTION_NAME") != "" {
		lambda.Start(httpadapter.NewV2(router).ProxyWithContext)
		return nil
	}

	// run locally
	// set up server
	s := &http.Server{
		Addr:              ":8080",
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       5 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Println("listening to :8080")
	if err := s.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return fmt.Errorf("server stopped: %w", err)
	}

	return nil
}
