provider "google" {
  project               = var.project_id
  billing_project       = var.project_id
  region                = "us-central1"
  user_project_override = true
}

terraform {
  backend "remote" {
    hostname     = "desmaraisp.scalr.io"
    organization = "randomizer"
    workspaces {
      name = "bootstrap"
    }
  }
}

variable "project_id" {
  type = string
}
