resource "google_cloud_run_v2_service" "default" {
  name     = "randomizer-service"
  location = var.GCPDefaultRegion
  ingress  = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  template {
    containers {
      image = var.Image
	  env {
		name = "DatabaseConfiguration__DatabaseProvider"
		value = "PostgreSQl"
	  }
      env {
        name  = "ConnectionStrings__RandomizerContext"
        value = var.DatabaseConnectionString
      }
	  env {
		name = "Authentication__FirebaseProjectId"
		value = google_firebase_project.default.display_name
	  }
      env {
        name  = "RemotePlaylistsService__SpotifyClientId"
        value = var.SPOTIFY_CLIENT_ID
      }
      env {
        name  = "RemotePlaylistsService__SpotifyClientSecret"
        value = var.SPOTIFY_CLIENT_SECRET
      }
      env {
        name  = " RemotePlaylistsService__YoutubeApiKey"
        value = google_apikeys_key.youtube2.key_string
      }
    }
  }
  depends_on = [ google_project_service.default ]
}

resource "google_cloud_run_service_iam_binding" "allow-unanthenticated-access" {
  service = google_cloud_run_v2_service.default.name
  role    = "roles/run.invoker"
  members = [
    "allUsers"
  ]
}
