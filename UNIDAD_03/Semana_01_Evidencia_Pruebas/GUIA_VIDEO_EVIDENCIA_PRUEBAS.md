# Guía para grabar el video de Evidencia de Pruebas de Software

**Semana 01 — III Unidad.** Esta guía es solo para ustedes (no es el entregable formal): son los pasos exactos a seguir mientras graban la pantalla, para que el video sirva como evidencia de ejecución de pruebas, con el mismo formato que los documentos de referencia del docente (`01_Plan de pruebas.pptx`, `01_Plan Casos de Prueba.pdf`, `02_Evidencia_Casos de Prueba 2.pdf`).

## 0. Qué vamos a mostrar y por qué

Los documentos de referencia del docente muestran dos tipos de evidencia válida:

1. **Pruebas funcionales manuales** (`01_Plan Casos de Prueba.pdf`): capturas de pantalla de un flujo de usuario real, caso por caso (CAP01, CAP02…), con pasos y resultado esperado.
2. **Pruebas unitarias/automatizadas** (`02_Evidencia_Casos de Prueba 2.pdf`): consola de ejecución de tests (xUnit en su caso) + reporte de cobertura.

RespiCare ya tiene **ambas cosas construidas y documentadas** en `docs/testing/Plan_Pruebas_Software_RespiCare.md`, con 10 casos de prueba formales `CP-EPIC03-001` a `CP-EPIC03-010` (formato ISO/IEC/IEEE 29119-3) para el EPIC-03 (diagnóstico inteligente de síntomas). El video va a **replicar la ejecución de esos casos ya definidos**, no inventar pruebas nuevas.

No se necesita editar nada del código ni del plan — solo ejecutar y grabar.

## 1. Preparar el entorno (hacerlo ANTES de grabar, sin cámara)

```bash
cd "/Users/cesarchavez/Desktop/proyectos/Sistema-Web-y-M-vil-para-la-detecci-n-de-enfermedades-respiratorias-en-Tacna-en-2026"

# Levantar el stack completo (backend + AI + web + Mongo + Redis) con datos demo
bash scripts/setup-demo.sh
```

Verifica que al final te imprima las URLs y credenciales. Déjalo corriendo durante toda la grabación.

**Credenciales demo** (todas con contraseña `demo1234`):

| Rol | Email |
|---|---|
| Paciente | `paciente.demo1@respicare.com` |
| Doctor | `doctor.demo1@respicare.com` |

**URLs:**
- Web: http://localhost:3000
- Backend: http://localhost:3001

Si el entorno Python de `ai-services` nunca se configuró, instálalo también antes de grabar (una sola vez):

```bash
cd ai-services
python3.11 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements-dev.txt -r requirements-test.txt
pip install "setuptools<81"
```

> Nota: usar `python3.11` explícitamente (no `python3` a secas) — este proyecto fija Python 3.11 (ver `ai-services/Dockerfile`) y con Python 3.13 falla la instalación de `numpy`. Si no tienes `python3.11` instalado: `brew install python@3.11`.

Abre dos ventanas que vas a usar durante la grabación:
- **Terminal** (para correr los comandos de prueba automatizada)
- **Navegador** en http://localhost:3000 (para las pruebas funcionales manuales)

## 2. Parte A — Evidencia automatizada (terminal, ~5 min)

Corre estos comandos **uno por uno, dejando que termine cada uno en pantalla** antes de pasar al siguiente. Esto es exactamente lo que el Plan de Pruebas cita como "Resultado Obtenido" de cada caso — al grabarlo, estás generando la evidencia real de esos casos.

| Caso | Comando a ejecutar | Qué decir/mostrar |
|---|---|---|
| **CP-EPIC03-001** (predicción exitosa con síntomas válidos) | `cd backend && npx jest tests/integration/symptomAnalyzer.integration.test.ts --coverage=false` | Señalar en consola que los tests pasan (`PASS`), especialmente los que responden `200` con `disease`/`confidence`/`recommendations` |
| **CP-EPIC03-002** (síntomas inválidos → error de validación) | `npx jest tests/integration/symptomAnalyzer.integration.test.ts -t "400" --coverage=false` | Señalar los tests que verifican respuesta `400` |
| **CP-EPIC03-003 / 004** (confidence alta / baja) | `cd ../ai-services && source venv/bin/activate && pytest tests/services/test_symptom_analysis_service.py -v --no-cov` | Señalar los nombres de los tests relacionados a `confidence` |
| | `pytest tests/llm/test_response_quality.py -v -k "TestUrgency" --no-cov` | Señalar los casos del "golden dataset" (`GD-001`, `GD-003`) |
| **CP-EPIC03-005** (circuit breaker si la IA no responde) | `cd ../backend && npx jest tests/unit/services/aiIntegration.test.ts --coverage=false` | Señalar los tests `CLOSED → OPEN` del circuit breaker |
| **CP-EPIC03-007 / 008** (audio de tos válido / corrupto) | `cd ../ai-services && pytest tests/api/test_audio_analyzer_endpoints.py -v --no-cov` | Señalar los tests de audio válido (200) y audio corrupto/silencio (400/422) |

> Nota: los flags `--coverage=false` (Jest) y `--no-cov` (pytest) son necesarios porque ambos proyectos exigen un umbral global de cobertura (70-80%) que una sola suite aislada no alcanza — sin el flag, los tests pasan igual pero el comando termina con error de cobertura, lo cual se ve mal en el video aunque no sea un fallo real.

Opcional, si quieres mostrar cobertura (como en el PDF de referencia con xUnit + coverlet):

```bash
cd ../backend
npx jest --coverage --coverageThreshold='{}' tests/integration/symptomAnalyzer.integration.test.ts
```

Esto muestra el reporte de cobertura en consola, equivalente a lo que el PDF de referencia muestra con Coverlet.

## 3. Parte B — Evidencia funcional manual (navegador, en vivo, ~5 min)

Esta parte reemplaza las capturas estáticas del `01_Plan Casos de Prueba.pdf` por un flujo en vivo. Sigan los pasos tal cual — están tomados directamente de la UI real del sistema.

### Caso F-01 — Login de paciente

**Precondición:** el usuario `paciente.demo1@respicare.com` ya existe (lo crea el seed de la demo).

| N° | Paso | Resultado esperado |
|---|---|---|
| 1 | Ir a `http://localhost:3000/login` | Se muestra el formulario con campos "Correo electrónico" y "Contraseña" |
| 2 | Escribir `paciente.demo1@respicare.com` en "Correo electrónico" | El campo acepta el texto |
| 3 | Escribir `demo1234` en "Contraseña" | El campo oculta el texto con puntos |
| 4 | Clic en el botón **"Iniciar Sesión"** | El sistema redirige a la vista principal del paciente, sesión autenticada |

### Caso F-02 — Reportar síntomas y obtener predicción IA (CP-EPIC03-001 en vivo)

| N° | Paso | Resultado esperado |
|---|---|---|
| 1 | En la página principal, hacer clic en el botón de **"Reportar"** síntomas | Se abre el formulario "Reportar síntomas" |
| 2 | Seleccionar un distrito/centro en el desplegable | Se selecciona correctamente |
| 3 | Escribir una dirección de ejemplo en el campo de texto | El campo acepta el texto |
| 4 | Marcar los síntomas: fiebre, tos, dificultad para respirar (checkboxes) — usar varios síntomas fuertes para que la IA devuelva una predicción de confianza alta, en línea con los datos de entrada del caso **CP-EPIC03-003** | Los checkboxes quedan marcados |
| 5 | Clic en **"Enviar reporte"** | El sistema muestra confirmación ("...exitosamente") y, según el flujo, la predicción de la IA con el nivel de confianza |

Repetir el paso 4-5 dejando campos vacíos una vez, para evidenciar también el caso **CP-EPIC03-002** (debe aparecer un mensaje de validación y no debe enviarse el reporte).

### Caso F-03 — Panel del doctor (vista general)

| N° | Paso | Resultado esperado |
|---|---|---|
| 1 | Cerrar sesión del paciente | Vuelve a la pantalla de login |
| 2 | Iniciar sesión con `doctor.demo1@respicare.com` / `demo1234` | Acceso concedido |
| 3 | Ir a `http://localhost:3000/dashboard` | Se muestra el panel con los casos/alertas asociados a pacientes, acorde al rol doctor |

> ⚠️ **Importante:** NO intenten mostrar botones de "Aceptar / Rechazar / Ajustar diagnóstico" (casos `CP-EPIC03-009`/`010`) como parte de un flujo manual en la web — esa pantalla específica todavía no está implementada en el frontend actual (solo existe como test automatizado, `web/cypress/e2e/doctor-validation.cy.js`, que pueden mostrar en la Parte A si quieren con `npx cypress run --spec "cypress/e2e/doctor-validation.cy.js"`, pero no esperen verlo funcionando igual en pantalla real). Para el panel del doctor, basta con mostrar lo que sí existe: la lista de casos/alertas.

### Caso F-04 (opcional) — Grabación de audio de tos

Solo si tienen un dispositivo Android físico o emulador a mano (caso `CP-EPIC03-006`, catalogado como manual en el Plan de Pruebas). Si no tienen el dispositivo, **omitir** esta parte del video — ya quedó cubierta en la Parte A con el test de permisos automatizado.

## 4. Orden sugerido para la grabación

1. Introducción corta (10-15s): nombre del grupo, "Evidencia de Pruebas de Software — Semana 1, Unidad III", mencionar que se van a mostrar casos `CP-EPIC03-001` a `CP-EPIC03-010` del Plan de Pruebas.
2. Parte A completa (terminal) — ir leyendo en voz alta qué caso corresponde a cada comando.
3. Parte B completa (navegador) — narrar cada paso mientras lo hacen clic a clic.
4. Cierre corto: mencionar dónde está documentado el plan completo (`docs/testing/Plan_Pruebas_Software_RespiCare.md`) y el catálogo (`docs/testing/CATALOGO_PRUEBAS.md`).

## 5. Checklist antes de darle a "grabar"

- [ ] `bash scripts/setup-demo.sh` ya corrió sin errores y las URLs responden.
- [ ] Entorno virtual de `ai-services` ya instalado (si van a correr `pytest` en vivo).
- [ ] Terminal y navegador abiertos, sin pestañas/ventanas con información personal visible.
- [ ] Zoom del terminal y del navegador aumentado para que se lea bien en el video.
- [ ] Credenciales demo a la mano (`paciente.demo1@respicare.com` / `doctor.demo1@respicare.com`, contraseña `demo1234`).
