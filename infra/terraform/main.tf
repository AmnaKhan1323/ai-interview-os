# AWS-ready (not applied; live demo runs free on Vercel): ECS Fargate + ALB + RDS Postgres + ElastiCache Redis.
terraform { required_providers { aws = { source = "hashicorp/aws" } } }
variable "region" { default = "ap-south-1" }
