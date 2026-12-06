dotnet format



cd terraform
tofu init -backend-config="configs/dev/dev.config.remote.tfbackend"
tofu plan -var-file "./configs/dev/dev.tfvars"

cd ./terraform-oidc-bootstrap/
tofu login desmaraisp.scalr.io
tofu init
tofu apply


460px = 100


tailwind
greater longstrider
marching chant

8h -> 18m/h
