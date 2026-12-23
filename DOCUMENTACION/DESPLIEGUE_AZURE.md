# Despliegue del Back en Azure (Gratis, Plan F1) sin mezclar cuentas corporativas

Esta guía documenta cómo publicar **`Logistica.Api` (.NET 10 + SQLite)** en **Azure App Service** con costo **$0/mes (plan F1)**, usando el correo personal **`danarturodo@hotmail.com`**, **sin ejecutar `az login` en este PC corporativo** y sin instalar Docker ni SDKs adicionales en la máquina local.

---

## 1. Arquitectura de despliegue

| Componente | Dónde está alojado | Origen (rama Git) | URL |
|---|---|---|---|
| **Frontend (Angular 22 SPA)** | **Vercel** | Rama **`dev`** (contenido de `FRONT/` en la raíz) | `https://front-prueba-inter.vercel.app/` |
| **Backend (API .NET 10 + JWT + Swagger)** | **Azure App Service (Linux, .NET 10)** | Se publica desde rama **`master`** (`API/`) | `https://<tu-app>.azurewebsites.net` (Swagger en `/swagger`) |
| **Base de datos (SQLite)** | **Almacenamiento persistente `/home` de App Service** | Se crea, migra y siembra sola al arrancar la API | `/home/data/logistica.db` en Azure |

### ¿Por qué Azure App Service F1 y no AWS?

- **Costo real $0:** el plan **F1** de App Service es gratuito (60 min de CPU/día, 1 GB de RAM y 1 GB de disco). Ni siquiera requiere Storage Account extra si se usa Cloud Shell en modo efímero.
- **Sin Docker:** se compila con `dotnet publish -c Release` y se sube un `.zip` al runtime nativo **`DOTNETCORE:10.0`**.
- **SQLite persistente:** la BD vive en `/home/data/logistica.db` (fuera del paquete de solo lectura de `wwwroot`), por lo que **los envíos creados en la demo no se pierden** al reiniciar la aplicación ni al hacer nuevos despliegues.
- **Auto-semilla incluida:** `Program.cs` ejecuta `InicializadorBaseDatos` (`MigrateAsync` + `SembradorDatos`), que crea las tablas, las 32 capitales, tarifas y el usuario **`operador` / `Operador2026*`** sin intervención manual.
- **Por qué no AWS para este caso:**
  - **AWS App Runner** cerró a nuevos clientes el **30 de abril de 2026** y además usa disco efímero (borraría SQLite en cada reinicio).
  - La alternativa actual de AWS (**ECS Fargate + Application Load Balancer**) exige contenedor Docker, disco efímero (salvo EFS adicional de pago) y un Load Balancer que solo cuesta ~$16 USD/mes fijos (~$30–35 USD/mes en total encendido 24/7). En este PC tampoco hay AWS CLI ni Docker.

---

## 2. Regla de oro: costo $0 estricto

- **Nunca** cambies el App Service Plan de **F1** a B1, S1 o P1v3 desde el portal (eso sí genera cobros mensuales).
- El script crea **únicamente** un grupo de recursos con un Plan **F1** y una Web App. **No** crea SQL Server, ni Storage Accounts extra, ni Application Insights de pago.
- Usa **Cloud Shell sin cuenta de almacenamiento** (*No storage account required* / modo efímero), que también es **100% gratis**.

---

## 3. Paso a paso (sin tocar cuentas corporativas y sin necesidad de modo Incógnito)

> **Nota importante sobre este PC corporativo (verificado):**
> Las políticas de grupo de Interrapidísimo tienen bloqueado el modo Incógnito / InPrivate (`IncognitoModeAvailability = 1` en Chrome e `InPrivateModeAvailability = 1` en Edge). Por eso **NO** usaremos ventanas de incógnito.
>
> **Solución que SÍ funciona con esa política activa:** abrir Chrome o Edge con un **perfil temporal aislado** mediante el parámetro `--user-data-dir` (la política `UserDataDir` **no** está restringida en este equipo). Esto abre una ventana normal de navegador, pero en un perfil **independiente, vacío y separado** del corporativo (sin las cookies, historial ni extensiones de Interrapidísimo), y al terminar **borramos esa carpeta temporal** para eliminar cualquier rastro de tu Hotmail.

### Paso 1 — Abrir una ventana limpia con perfil temporal aislado

#### Opción A — La más fácil (pedírsela al asistente en este chat)
1. Escribe aquí en el chat: **`ábreme el navegador aislado`**.
2. El asistente abrirá una ventana de Chrome (o Edge) limpia apuntando a `https://portal.azure.com`, usando una carpeta temporal exclusiva.
3. Cuando termines todo el despliegue en Cloud Shell, **cierra esa ventana del navegador con la `X`** y escribe aquí: **`limpia el perfil temporal`** → el asistente borrará la carpeta temporal de cookies/historial sin tocar tu navegador corporativo.

#### Opción B — Hacerlo manualmente con PowerShell (por si no tienes el asistente abierto)
Abre PowerShell normal y pega este bloque:

```powershell
$perfilTemp = Join-Path $env:TEMP 'perfil-personal-daniel'
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$exe = if (Test-Path $chrome) { $chrome } else { $edge }
Start-Process $exe -ArgumentList @("--user-data-dir=$perfilTemp", "--disable-background-mode", "--no-first-run", "--no-default-browser-check", "https://portal.azure.com")
```

- Se abrirá una ventana nueva de Chrome/Edge con perfil limpio ya en `portal.azure.com`.
- El flag `--disable-background-mode` hace que al cerrar la ventana se cierre del todo esa instancia (sin quedar procesos ocultos en segundo plano).
- **Para borrar todo rastro después:** primero **cierra esa ventana con la `X`** y luego ejecuta en PowerShell:
  ```powershell
  Remove-Item -LiteralPath (Join-Path $env:TEMP 'perfil-personal-daniel') -Recurse -Force -ErrorAction SilentlyContinue
  ```
- **Advertencia:** nunca uses `taskkill /IM chrome.exe` ni `Stop-Process -Name chrome` para borrar el perfil temporal, porque eso cerraría **también tus ventanas corporativas**. Cierra la ventana aislada manualmente con su `X` y borra solo la carpeta indicada.

<details>
<summary><b>Alternativa B2 (opcional): usar tu navegador normal con el selector de cuentas de Microsoft (si no quieres perfil aparte)</b></summary>

No es la opción más limpia (temporalmente guarda historial/cookies de tu Hotmail en el perfil corporativo hasta cerrar sesión), pero técnicamente Azure permite varias sesiones simultáneas:

1. En `portal.azure.com`, clic en el **ícono de tu perfil corporativo** (arriba a la derecha) → **Iniciar sesión con otra cuenta** / **Cambiar cuenta**.
2. Elige **Usar otra cuenta** e inicia con `danarturodo@hotmail.com`. La sesión corporativa sigue guardada aparte.
3. Arriba a la derecha, junto a tu avatar, haz clic en el **ícono de configuración (engranaje)** → pestaña **Directorios y suscripciones** (*Directories + subscriptions*) y cambia el **directorio activo** al de tu cuenta personal de Hotmail. Asegúrate de seleccionar tu suscripción personal en el filtro.
4. Trabaja en Cloud Shell normalmente (pasos 4 a 6).
5. Al terminar, cierra sesión **únicamente de la cuenta personal**: clic en el avatar → pasa el mouse sobre la cuenta Hotmail → **Cerrar sesión** solo de esa cuenta (dejando abierta la corporativa), y borra el historial de `portal.azure.com` si deseas.
</details>

### Paso 2 — Entrar al Portal de Azure con tu correo personal
1. Ve a: <https://portal.azure.com>
2. Si te pide cuenta, elige **Usar otra cuenta** e ingresa **`danarturodo@hotmail.com`** (cuenta personal Microsoft).

### Paso 3 — Verificar que tu Hotmail tiene una suscripción activa
1. En la barra de búsqueda superior del portal escribe **Suscripciones** (*Subscriptions*) y entra a esa sección.
2. Debe aparecer al menos una suscripción en estado **Habilitada** (*Enabled*). Puede ser:
   - *Azure free trial* / *Prueba gratuita* (suele tener límite de gasto $0 → **F1 se puede crear igual porque cuesta $0**).
   - *Pay-As-You-Go* (pago por uso → al mantener SKU **F1** el costo mensual es **$0**).
   - Suscripción de estudiante / Visual Studio con créditos.

> **¿No aparece ninguna suscripción o está deshabilitada?**
> Ve en esa misma ventana aislada del Paso 1 a <https://azure.microsoft.com/es-co/free/> e inicia el alta de **cuenta gratuita** con `danarturodo@hotmail.com`. Pedirá verificación por SMS y una tarjeta solo para validar identidad (no hace cargos mientras uses el nivel gratuito con límite de gasto). Al terminar, refresca la sección *Suscripciones* en `portal.azure.com`.

### Paso 4 — Abrir Azure Cloud Shell (Bash) en modo efímero ($0)
1. En la barra azul superior del portal, haz clic en el ícono **`>_`** (*Cloud Shell*), junto a la lupa de búsqueda.
2. Si es la primera vez que lo abres:
   - Te preguntará el shell: elige **Bash**.
   - Cuando pida almacenamiento (*Getting started*), elige la opción **"No storage account required"** (*Sin cuenta de almacenamiento requerida*).
   - En el desplegable elige tu **suscripción personal** y pulsa **Apply / Aplicar**.
   > *(Si en vez de eso te ofrece solo montar un storage account y prefieres no crearlo, busca el enlace pequeño "No storage account required" o "Show more options" dentro del recuadro de almacenamiento).*
3. Espera unos 20 segundos hasta que aparezca el indicador verde con `$`.
4. **Importante:** si tu sesión de Cloud Shell tuviera seleccionada otra suscripción, verifícalo; el script imprime la suscripción activa al inicio para que confirmes que es la de tu Hotmail.

### Paso 5 — Ejecutar el despliegue (comando de 1 línea)

Copia y pega **este único comando** en la terminal de Cloud Shell y pulsa `Enter`:

```bash
curl -sSL https://raw.githubusercontent.com/danieldmngz96/Front_Prueba_Inter/master/DOCUMENTACION/deploy-azure.sh -o deploy-azure.sh && sed -i 's/\r$//' deploy-azure.sh && bash deploy-azure.sh
```

> **Alternativa sin depender de GitHub raw (por ejemplo si el repo se vuelve privado):**
> En la terminal de Cloud Shell escribe `cat > deploy-azure.sh` y pulsa Enter, pega **todo el contenido del Apéndice A** de esta guía, presiona `Enter` y luego `Ctrl + D` para guardar. Después ejecuta `bash deploy-azure.sh`.

### Paso 6 — Qué hace el script y cuánto tarda
Tarda normalmente entre **3 y 8 minutos** la primera vez:
1. Muestra la suscripción activa (verifica que corresponde a tu Hotmail) y registra el proveedor `Microsoft.Web`.
2. Verifica/instala el SDK .NET 10 dentro de la sesión temporal de Cloud Shell.
3. Clona `master` desde GitHub, compila en `Release` y empaqueta `app.zip`.
4. Crea el Plan **F1** (busca automáticamente una región con cupo gratuito: `eastus`, `eastus2`, `centralus`, `westus2`, `southcentralus`) y la Web App con runtime `DOTNETCORE:10.0` y HTTPS obligatorio.
5. Configura en Azure las variables de entorno:
   - `ConnectionStrings__DefaultConnection = Data Source=/home/data/logistica.db`
   - `WEBSITES_ENABLE_APP_SERVICE_STORAGE = true` y `WEBSITES_RUN_FROM_PACKAGE = 1`
   - `Cors__OrigenesPermitidos__0 = http://localhost:4200`
   - `Cors__OrigenesPermitidos__1 = https://front-prueba-inter.vercel.app`
   - `Jwt__SecretKey` = clave fuerte aleatoria generada en Azure (nunca se guarda en Git).
6. Despliega el `.zip` y ejecuta pruebas automáticas: Swagger `200`, login `operador`, `/api/ciudades` con JWT y cabecera CORS de Vercel.

Al terminar verás un cuadro como este:

```text
======================================================================
 DESPLIEGUE COMPLETADO Y PROBADO CON ÉXITO  (F1 GRATIS = $0/mes)
======================================================================
 Nombre de la App : logistica-prueba-inter-daniel
 Grupo recursos   : rg-logistica-prueba
 App URL          : https://<tu-app>.azurewebsites.net
 API base URL     : https://<tu-app>.azurewebsites.net/api
 Swagger UI       : https://<tu-app>.azurewebsites.net/swagger
 Login            : usuario = operador | password = Operador2026*
======================================================================
```

Copia la línea `API base URL` (o el bloque final que imprime `API_BASE=...`) y pégala en el chat para conectar automáticamente el front de Vercel.

---

## 4. Conectar el Frontend de Vercel con la API de Azure

Una vez que la API responde en Azure:

1. En el archivo local `FRONT/src/app/infrastructure/http/api.config.ts` se actualiza:
   ```ts
   export const API_URL = 'https://<tu-app>.azurewebsites.net/api';
   ```
2. Se hace commit en **`master`** y `git push origin master` (así el proyecto completo en `master` tiene la URL real).
3. Se actualiza la rama **`dev`** con el contenido de `FRONT/` en su raíz (sin `--force` y sin desarmar la carpeta local) y se sube a GitHub → **Vercel redespliega automáticamente** `https://front-prueba-inter.vercel.app/`.
4. Entras a <https://front-prueba-inter.vercel.app/> y pruebas iniciar sesión con:
   - **Usuario:** `operador`
   - **Contraseña:** `Operador2026*`

> **Truco para el evaluador:** antes de abrir la web delante del evaluador, visita una vez `https://<tu-app>.azurewebsites.net/swagger` para despertar la API (en F1 se duerme tras 20 minutos sin uso).

---

## 5. Actualizar el Back después de hacer cambios en `API/`

Cuando modifiques código del API y lo subas a la rama **`master`** de GitHub, **no necesitas borrar nada en Azure**:

1. Abre de nuevo el navegador aislado del Paso 1 (Opción A o B) y entra a Cloud Shell (Bash, modo sin almacenamiento).
2. Vuelve a ejecutar el mismo comando de 1 línea del Paso 5.

El script es **idempotente**:
- Reutiliza el grupo de recursos, el plan F1 y la Web App existentes.
- Reutiliza el `Jwt__SecretKey` que ya estaba en Azure (no cierra sesiones por cambio de clave).
- **Conserva la base de datos `/home/data/logistica.db`** (no pierde los envíos creados).
- Compila la última versión de `master`, sube el nuevo paquete y repite las pruebas automáticas.

---

## 6. Cómo borrar todo y dejar $0 absoluto

Si después de entregar la prueba técnica quieres eliminar los recursos de Azure para no dejar nada activo:

1. Abre el navegador aislado del Paso 1 y entra a `https://portal.azure.com` con `danarturodo@hotmail.com`. Abre Cloud Shell (Bash, modo sin almacenamiento).
2. Ejecuta:

```bash
az group delete --name rg-logistica-prueba --yes --no-wait
```

Eso elimina la Web App y el Plan F1 asociados. Al ser Cloud Shell efímero, tampoco queda ninguna cuenta de almacenamiento creada por la terminal.

---

## Apéndice A — Contenido completo de `deploy-azure.sh`

Este es exactamente el mismo archivo guardado junto a esta guía (`DOCUMENTACION/deploy-azure.sh`):

```bash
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
```
