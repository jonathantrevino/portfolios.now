package config

import (
	"github.com/aws/aws-sdk-go-v2/service/sqs"
	"github.com/jonathantrevino/portfolios.now/apps/api/internal/storage"
)

type Config struct {
	InternalSecret string
	IPHashSalt     string
	SQS            *sqs.Client
	Store          *storage.Store
	SubmitQueueURL string
}
