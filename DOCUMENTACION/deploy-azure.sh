#!/usr/bin/env bash
# =============================================================================
# Despliegue de Logistica.Api (.NET 10 + SQLite) en Azure App Service F1 (Gratis)
# Diseñado para ejecutarse en AZURE CLOUD SHELL (Bash, modo efímero sin Storage).
# No requiere az login local ni credenciales en el PC del usuario.
# Es IDEMPOTENTE: sirve para el primer despliegue y para futuras actualizaciones.
# Uso rápido (modo avanzado, variables opcionales por entorno):
#   RG_NAME=rg-logistica-prueba APP_NAME=mi-api bash deploy-azure.sh
# =============================================================================
set -euo pipefail

RG_NAME="${RG_NAME:-rg-logistica-prueba}"
PLAN_NAME="${PLAN_NAME:-plan-logistica-prueba}"
BASE_APP_NAME="${APP_NAME:-logistica-prueba-inter-daniel}"
REPO_URL="${REPO_URL:-https://github.com/danieldmngz96/Front_Prueba_Inter.git}"
REPO_BRANCH="${REPO_BRANCH:-master}"
CORS_LOCAL="http://localhost:4200"
CORS_PROD="${CORS_PROD:-https://front-prueba-inter.vercel.app}"
REGIONS_PREFERENCE="${REGIONS_PREFERENCE:-eastus eastus2 centralus westus2 southcentralus}"

export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_NOLOGO=1

echo "======================================================================"
echo " Despliegue Logistica API -> Azure App Service (Plan F1 GRATIS - \$0)"
echo "======================================================================"

# 1. Verificar sesión y suscripción en Cloud Shell
if ! command -v az >/dev/null 2>&1; then
  echo "ERROR: No se encontró 'az'. Este script debe ejecutarse dentro de Azure Cloud Shell."
  exit 1
fi
if ! az account show -o none 2>/dev/null; then
  echo "ERROR: No hay una sesión activa de az en esta terminal."
  exit 1
fi

if [[ -n "${SUBSCRIPTION_ID:-}" ]]; then
  az account set --subscription "$SUBSCRIPTION_ID"
fi

echo ">> Cuenta y suscripción que se usarán (verifica que sea tu cuenta personal):"
az account show --query '{Suscripcion:name, SubscriptionId:id, Estado:state, Tenant:tenantId}' -o table

if ! az group exists --name "$RG_NAME" -o tsv >/dev/null 2>&1; then
  echo "ERROR inesperado al consultar recursos de la suscripción."
  exit 1
fi

echo ">> Registrando proveedor de recursos Microsoft.Web (gratis, solo si falta)..."
az provider register --namespace Microsoft.Web -o none
for i in $(seq 1 30); do
  STATE=$(az provider show --namespace Microsoft.Web --query registrationState -o tsv 2>/dev/null || echo "Unknown")
  if [[ "$STATE" == "Registered" ]]; then
    break
  fi
  echo "   Esperando registro de Microsoft.Web (estado: $STATE)..."
  sleep 5
done

WORK_DIR="$HOME/logistica-deploy-work"
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"

# 2. Asegurar .NET 10 SDK (dentro del contenedor temporal de Cloud Shell)
has_dotnet10() {
  command -v dotnet >/dev/null 2>&1 && dotnet --list-sdks 2>/dev/null | grep -q '^10\.'
}

if has_dotnet10; then
  echo ">> .NET 10 SDK ya disponible en Cloud Shell: $(dotnet --version)"
else
  echo ">> Instalando .NET 10 SDK en \$HOME/.dotnet (temporal, solo en esta sesión de Cloud Shell)..."
  curl -sSL https://dot.net/v1/dotnet-install.sh -o "$WORK_DIR/dotnet-install.sh"
  bash "$WORK_DIR/dotnet-install.sh" --channel 10.0 --install-dir "$HOME/.dotnet"
  export DOTNET_ROOT="$HOME/.dotnet"
  export PATH="$HOME/.dotnet:$PATH"
  echo ">> SDK instalado: $(dotnet --version)"
fi

# 3. Clonar master y compilar Release
echo ">> Clonando rama '$REPO_BRANCH' desde GitHub..."
git clone --depth 1 --branch "$REPO_BRANCH" "$REPO_URL" "$WORK_DIR/src" 2>&1

echo ">> Compilando API con dotnet publish (Release)..."
dotnet publish "$WORK_DIR/src/API/Logistica.Api/Logistica.Api.csproj" -c Release -o "$WORK_DIR/publish" --nologo

echo ">> Empaquetando publicación en app.zip..."
python3 -c "import shutil; shutil.make_archive('$WORK_DIR/app', 'zip', '$WORK_DIR/publish')"
ls -lh "$WORK_DIR/app.zip"

# 4. Grupo de recursos y App Service Plan F1 (gratis)
if az group exists --name "$RG_NAME" -o tsv | grep -qi '^true$'; then
  echo ">> El grupo de recursos '$RG_NAME' ya existe (se reutiliza)."
else
  echo ">> Creando grupo de recursos '$RG_NAME'..."
  az group create --name "$RG_NAME" --location "${LOCATION_OVERRIDE:-eastus}" -o none
fi

LOCATION=""
if az appservice plan show -g "$RG_NAME" -n "$PLAN_NAME" -o none 2>/dev/null; then
  LOCATION=$(az appservice plan show -g "$RG_NAME" -n "$PLAN_NAME" --query location -o tsv)
  CURRENT_SKU=$(az appservice plan show -g "$RG_NAME" -n "$PLAN_NAME" --query sku.name -o tsv)
  echo ">> El Plan '$PLAN_NAME' ya existe en '$LOCATION' (SKU actual: $CURRENT_SKU)."
  if [[ "${CURRENT_SKU,,}" != "f1" ]]; then
    echo ">> Ajustando Plan a SKU F1 (gratis)..."
    az appservice plan update -g "$RG_NAME" -n "$PLAN_NAME" --sku F1 -o none
  fi
else
  CREATED_PLAN=false
  for loc in $REGIONS_PREFERENCE; do
    echo ">> Intentando crear Plan F1 (gratis, Linux) en región '$loc'..."
    if az appservice plan create -g "$RG_NAME" -n "$PLAN_NAME" --location "$loc" --is-linux --sku F1 -o none 2>"$WORK_DIR/plan-error.log"; then
      LOCATION="$loc"
      CREATED_PLAN=true
      echo ">> Plan F1 creado con éxito en '$loc' (\$0/mes)."
      break
    else
      echo "   No hay cupo F1 Linux en '$loc'. Probando siguiente región..."
    fi
  done
  if [[ "$CREATED_PLAN" != "true" ]]; then
    echo "ERROR: No se pudo crear el Plan F1 en ninguna de las regiones: $REGIONS_PREFERENCE"
    echo "Último error de Azure:"
    cat "$WORK_DIR/plan-error.log" || true
    echo "Verifica que tu suscripción esté activa (Enabled) y permita el nivel F1."
    exit 1
  fi
fi

# 5. Runtime y Web App (nombre globalmente único, o reutilizar el existente)
RUNTIME="DOTNETCORE:10.0"
RUNTIME_LIST=$(az webapp list-runtimes --os linux -o tsv 2>/dev/null || true)
FOUND_RUNTIME=$(echo "$RUNTIME_LIST" | grep -m 1 -E '^DOTNETCORE\|10\.0' || true)
if [[ -n "$FOUND_RUNTIME" ]]; then
  RUNTIME="${FOUND_RUNTIME//|/:}"
fi
echo ">> Runtime seleccionado: $RUNTIME"

APP_NAME="$BASE_APP_NAME"
if az webapp show -g "$RG_NAME" -n "$APP_NAME" -o none 2>/dev/null; then
  echo ">> La Web App '$APP_NAME' ya existe (actualización)."
  az webapp config set -g "$RG_NAME" -n "$APP_NAME" --linux-fx-version "$RUNTIME" --always-on false -o none
else
  CREATED_APP=false
  for intento in 1 2 3 4 5; do
    echo ">> Creando Web App '$APP_NAME' (intento $intento)..."
    if az webapp create -g "$RG_NAME" -p "$PLAN_NAME" -n "$APP_NAME" --runtime "$RUNTIME" -o none 2>"$WORK_DIR/app-error.log"; then
      CREATED_APP=true
      break
    else
      APP_NAME="${BASE_APP_NAME}-$(openssl rand -hex 2)"
      echo "   Nombre ocupado o no disponible; probando con '$APP_NAME'..."
    fi
  done
  if [[ "$CREATED_APP" != "true" ]]; then
    echo "ERROR: No se pudo crear la Web App. Detalle:"
    cat "$WORK_DIR/app-error.log" || true
    exit 1
  fi
fi

az webapp update -g "$RG_NAME" -n "$APP_NAME" --https-only true -o none

# 6. Variables de entorno SOLO en Azure (sin tocar appsettings.json local)
EXISTING_JWT=$(az webapp config appsettings list -g "$RG_NAME" -n "$APP_NAME" --query "[?name=='Jwt__SecretKey'].value | [0]" -o tsv 2>/dev/null || true)
if [[ -n "$EXISTING_JWT" && "$EXISTING_JWT" != "None" ]]; then
  JWT_SECRET="$EXISTING_JWT"
  echo ">> Se reutiliza la clave Jwt__SecretKey ya configurada en Azure."
else
  JWT_SECRET=$(openssl rand -hex 32)
  echo ">> Se generó una nueva clave Jwt__SecretKey segura para producción."
fi

echo ">> Configurando App Settings (CORS, SQLite persistente en /home/data, JWT, paquete)..."
az webapp config appsettings set -g "$RG_NAME" -n "$APP_NAME" -o none --settings \
  "WEBSITES_ENABLE_APP_SERVICE_STORAGE=true" \
  "WEBSITES_RUN_FROM_PACKAGE=1" \
  "ConnectionStrings__DefaultConnection=Data Source=/home/data/logistica.db" \
  "Cors__OrigenesPermitidos__0=$CORS_LOCAL" \
  "Cors__OrigenesPermitidos__1=$CORS_PROD" \
  "Jwt__SecretKey=$JWT_SECRET"

# Evitar telemetría facturable si quedó alguna clave previa (App Service F1 no la requiere)
az webapp config appsettings delete -g "$RG_NAME" -n "$APP_NAME" --setting-names APPLICATIONINSIGHTS_CONNECTION_STRING APPINSIGHTS_INSTRUMENTATIONKEY -o none >/dev/null 2>&1 || true

# 7. Despliegue del paquete precompilado (ZIP)
echo ">> Subiendo paquete a Azure App Service..."
az webapp deploy -g "$RG_NAME" -n "$APP_NAME" --src-path "$WORK_DIR/app.zip" --type zip --async false --clean true

HOST=$(az webapp show -g "$RG_NAME" -n "$APP_NAME" --query defaultHostName -o tsv)
APP_URL="https://$HOST"

# 8. Pruebas de humo (con reintentos por cold start de F1 + migraciones + semilla)
echo ">> Esperando arranque de la API (Swagger + migraciones + semilla). Puede tardar 1-3 min la 1.ª vez..."
READY=false
for i in $(seq 1 35); do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 25 "$APP_URL/swagger/v1/swagger.json" 2>/dev/null || true)
  echo "   Intento $i/35 -> Swagger HTTP ${CODE:-sin-respuesta}"
  if [[ "$CODE" == "200" ]]; then
    READY=true
    break
  fi
  sleep 5
done

if [[ "$READY" != "true" ]]; then
  echo "ERROR: Swagger no respondió 200 a tiempo. Revisa App Service > Log stream en el portal."
  exit 1
fi

echo ">> Probando login semilla (operador)..."
LOGIN_JSON=$(curl -s --max-time 30 -X POST "$APP_URL/api/auth/login" -H "Content-Type: application/json" -H "Origin: $CORS_PROD" -d '{"usuario":"operador","password":"Operador2026*"}')
TOKEN=$(echo "$LOGIN_JSON" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('token') or d.get('Token') or '')" 2>/dev/null || true)
if [[ -z "$TOKEN" ]]; then
  echo "ERROR: No se obtuvo token en el login. Respuesta recibida:"
  echo "$LOGIN_JSON"
  exit 1
fi
echo "   Login OK (token JWT recibido)."

echo ">> Probando GET /api/ciudades con Bearer token..."
CITIES_CODE=$(curl -s -o "$WORK_DIR/ciudades.json" -w "%{http_code}" --max-time 30 "$APP_URL/api/ciudades" -H "Authorization: Bearer $TOKEN" || true)
CITIES_COUNT=$(python3 -c "import json; print(len(json.load(open('$WORK_DIR/ciudades.json'))))" 2>/dev/null || echo "?")
if [[ "$CITIES_CODE" != "200" ]]; then
  echo "ERROR: /api/ciudades respondió HTTP $CITIES_CODE"
  exit 1
fi
echo "   Ciudades OK (HTTP 200, $CITIES_COUNT registros)."

echo ">> Verificando cabecera CORS para Vercel ($CORS_PROD)..."
CORS_HEADER=$(curl -s -D - -o /dev/null --max-time 20 "$APP_URL/api/ciudades" -H "Origin: $CORS_PROD" 2>/dev/null | tr -d '\r' | grep -i '^access-control-allow-origin:' || true)
echo "   $CORS_HEADER"

rm -rf "$WORK_DIR"

echo ""
echo "======================================================================"
echo " DESPLIEGUE COMPLETADO Y PROBADO CON ÉXITO  (F1 GRATIS = \$0/mes)"
echo "======================================================================"
echo " Nombre de la App : $APP_NAME"
echo " Grupo recursos   : $RG_NAME"
echo " App URL          : $APP_URL"
echo " API base URL     : $APP_URL/api"
echo " Swagger UI       : $APP_URL/swagger"
echo " Login            : usuario = operador | password = Operador2026*"
echo "======================================================================"
echo " Copia y pega esta línea en el chat para conectar el front en Vercel:"
echo " API_BASE=$APP_URL/api"
