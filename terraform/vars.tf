variable "default_region" {
  type    = string
  default = "us-central1"
}
variable "project_id" {
  type = string
}
variable "container_image" {
  type = string
}
variable "spotify_client_id" {
  type      = string
  sensitive = true
}
variable "spotify_client_secret" {
  type      = string
  sensitive = true
}
variable "database_connection_string" {
  type = string
  sensitive = true
}