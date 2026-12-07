resource "google_cloud_run_v2_service" "default" {
  name                = "randomizer-service"
  location            = var.default_region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  scaling {
	max_instance_count = 2
  }

  template {
    containers {
      ports {
        container_port = 5296
      }
      image = var.container_image
      env {
        name  = "DatabaseConfiguration__DatabaseProvider"
        value = "PostgreSQl"
      }
      env {
        name  = "ConnectionStrings__RandomizerContext"
        value = var.database_connection_string
      }
      env {
        name  = "Authentication__FirebaseProjectId"
        value = google_firebase_project.default.display_name
      }
      env {
        name  = "RemotePlaylistsService__SpotifyClientId"
        value = var.spotify_client_id
      }
      env {
        name  = "RemotePlaylistsService__SpotifyClientSecret"
        value = var.spotify_client_secret
      }
      env {
        name  = "RemotePlaylistsService__YoutubeApiKey"
        value = google_apikeys_key.youtube2.key_string
      }
    }
  }
}

resource "google_cloud_run_service_iam_binding" "allow-unanthenticated-access" {
  service = google_cloud_run_v2_service.default.name
  role    = "roles/run.invoker"
  members = [
    "allUsers"
  ]
}

data "google_project" "project" {}

resource "google_cloud_run_domain_mapping" "default" {
  name     = "randomizer.desmaraisp.com"
  location = google_cloud_run_v2_service.default.location
  metadata {
    namespace = data.google_project.project.project_id
  }
  spec {
    force_override = true
    route_name     = google_cloud_run_v2_service.default.name
  }
}
