"use strict";
const path = require("path");
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  Header, Footer, PageNumber, VerticalAlign, PageBreak,
} = require("docx");

// ─── COLOR PALETTE (consistente con Plan_Pruebas_Software_RespiCare) ─────────
const C = {
  darkBlue:   "1F3864",
  medBlue:    "2E75B6",
  accentBlue: "1F4E79",
  rowAlt:     "D6E4F0",
  white:      "FFFFFF",
  green:      "00B050",
  red:        "FF0000",
  amber:      "FFC000",
  lightGray:  "F2F2F2",
  black:      "000000",
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const bold  = (text, size=24, color=C.black) => new TextRun({ text, bold:true, size, color, font:"Calibri" });
const normal= (text, size=24, color=C.black) => new TextRun({ text, size, color, font:"Calibri" });
const code  = (text, color="C7254E") => new TextRun({ text, font:"Consolas", size:19, color });
const br    = () => new TextRun({ break:1 });

const para = (children, opts={}) => new Paragraph({
  children: Array.isArray(children) ? children : [normal(children)],
  spacing:{ after:120, before:opts.before||0 },
  alignment: opts.align || AlignmentType.JUSTIFIED,
  ...opts,
});

const heading1 = (text) => new Paragraph({
  children:[new TextRun({ text, bold:true, size:32, color:C.white, font:"Calibri" })],
  heading: HeadingLevel.HEADING_1,
  spacing:{ before:400, after:200 },
  shading:{ type:ShadingType.CLEAR, fill:C.darkBlue, color:C.darkBlue },
  indent:{ left:200 },
});

const heading2 = (text) => new Paragraph({
  children:[new TextRun({ text, bold:true, size:26, color:C.white, font:"Calibri" })],
  heading: HeadingLevel.HEADING_2,
  spacing:{ before:300, after:160 },
  shading:{ type:ShadingType.CLEAR, fill:C.medBlue, color:C.medBlue },
  indent:{ left:160 },
});

const bullet = (text, level=0) => new Paragraph({
  children:[normal(text)],
  bullet:{ level },
  spacing:{ after:80 },
});

const pgBreak = () => new Paragraph({ children:[new PageBreak()] });

// Bloque de "consola" monoespaciado para evidencia real de ejecución
const consoleBlock = (lines) => new Table({
  width:{ size:9360, type:WidthType.DXA },
  columnWidths:[9360],
  rows:[ new TableRow({ children:[ new TableCell({
    width:{ size:9360, type:WidthType.DXA },
    shading:{ type:ShadingType.CLEAR, fill:"1E1E1E", color:"1E1E1E" },
    margins:{ top:120, bottom:120, left:160, right:160 },
    children: lines.map(l => new Paragraph({
      children:[ new TextRun({ text:l, font:"Consolas", size:18, color:"D4D4D4" }) ],
      spacing:{ after:20 },
    })),
  })]})],
});

const cell = (text, opts={}) => new TableCell({
  children:[new Paragraph({
    children: opts.bold
      ? [new TextRun({ text, bold:true, size:opts.size||22, color:opts.color||C.black, font:"Calibri" })]
      : [new TextRun({ text, size:opts.size||22, color:opts.color||C.black, font:"Calibri" })],
    alignment: opts.align || AlignmentType.LEFT,
    spacing:{ before:60, after:60 },
  })],
  shading: opts.fill ? { type:ShadingType.CLEAR, fill:opts.fill, color:opts.fill } : undefined,
  verticalAlign: VerticalAlign.CENTER,
  margins:{ top:80, bottom:80, left:120, right:120 },
  columnSpan: opts.span,
  width: opts.width ? { size:opts.width, type:WidthType.DXA } : undefined,
});

const headerRow = (...labels) => new TableRow({
  children: labels.map(l => cell(l, { bold:true, color:C.white, fill:C.darkBlue, size:22 })),
  tableHeader: true,
});

const dataRow = (cells, isAlt=false) => new TableRow({
  children: cells.map(c =>
    typeof c === "string"
      ? cell(c, { fill: isAlt ? C.rowAlt : C.white })
      : cell(c.text, { fill: isAlt ? C.rowAlt : C.white, bold:c.bold, color:c.color, align:c.align })
  ),
});

const makeTable = (rows, widths) => new Table({
  width:{ size: widths.reduce((a,b)=>a+b,0), type:WidthType.DXA },
  columnWidths: widths,
  rows,
});

const border = { style:BorderStyle.SINGLE, size:4, color:"BFBFBF" };
const borders = { top:border, bottom:border, left:border, right:border };

// ─── PORTADA ──────────────────────────────────────────────────────────────────
const portada = [
  new Paragraph({ children:[br(),br(),br(),br()] }),
  new Paragraph({
    children:[new TextRun({ text:"INFORME DE EVIDENCIA DE CASOS DE PRUEBA", bold:true, size:44, color:C.darkBlue, font:"Calibri" })],
    alignment: AlignmentType.CENTER,
    spacing:{ after:200 },
  }),
  new Paragraph({
    children:[new TextRun({ text:"EPIC-03: Sistema de Diagnóstico Inteligente de Síntomas Respiratorios", italics:true, size:28, color:C.medBlue, font:"Calibri" })],
    alignment: AlignmentType.CENTER,
    spacing:{ after:400 },
  }),
  new Paragraph({
    children:[new TextRun({ text:"RespiCare — Sistema Web y Móvil para la Detección de Enfermedades Respiratorias en Tacna", size:22, color:C.black, font:"Calibri" })],
    alignment: AlignmentType.CENTER,
    spacing:{ after:800 },
  }),
  new Paragraph({
    children:[new TextRun({ text:"Unidad III — Semana 01 — Evidencia de Pruebas de Software", bold:true, size:24, color:C.black, font:"Calibri" })],
    alignment: AlignmentType.CENTER,
    spacing:{ after:120 },
  }),
  new Paragraph({
    children:[new TextRun({ text:`Fecha de ejecución: ${new Date().toISOString().slice(0,10)}`, size:22, color:C.black, font:"Calibri" })],
    alignment: AlignmentType.CENTER,
    spacing:{ after:1200 },
  }),
  pgBreak(),
];

// ─── HISTORIAL DE REVISIÓN ────────────────────────────────────────────────────
const seccionHistorial = [
  heading1("Historial de Revisión"),
  makeTable([
    headerRow("Fecha","No. de Revisión","Descripción","Autor"),
    dataRow([new Date().toISOString().slice(0,10),"001","Elaboración del informe de evidencia de ejecución real para los 10 casos de prueba CP-EPIC03-001 a CP-EPIC03-010, con salida de consola capturada de ejecuciones efectivas (Jest / Pytest).","Equipo RespiCare"],false),
  ],[2200,2200,4200,760]),
  para(""),
  para("Este informe documenta la ejecución real de los casos de prueba definidos en el Plan de Pruebas de Software RespiCare (ver docs/testing/Plan_Pruebas_Software_RespiCare.docx, Sección 8). A diferencia de capturas de pantalla estáticas, la evidencia de los casos automatizados corresponde a la salida textual completa obtenida al ejecutar los comandos documentados, reproducible en cualquier momento con el mismo comando."),
];

// ─── RESUMEN EJECUTIVO ────────────────────────────────────────────────────────
const resumenRows = [
  ["CP-EPIC03-001","Predicción exitosa con síntomas válidos","Automatizada (Jest)","✅ PASSED — 25/25 tests"],
  ["CP-EPIC03-002","Síntomas inválidos → error de validación","Automatizada (Jest)","✅ PASSED — 11/11 tests (filtro \"400\")"],
  ["CP-EPIC03-003","Predicción IA con confidence alta","Automatizada (Pytest)","✅ PASSED — 31/31 tests"],
  ["CP-EPIC03-004","Predicción IA con confidence baja","Automatizada (Pytest)","✅ PASSED — 6/6 tests (golden dataset urgencia)"],
  ["CP-EPIC03-005","Circuit breaker ante caída del servicio IA","Automatizada (Jest)","✅ PASSED — 39/39 tests"],
  ["CP-EPIC03-006","Grabación de audio de tos en Android","Manual (dispositivo físico)","⬜ Pendiente — requiere grabación en video, ver GUIA_VIDEO_EVIDENCIA_PRUEBAS.md"],
  ["CP-EPIC03-007","Análisis CNN con audio de tos válido","Automatizada (Pytest)","✅ PASSED — incluido en 12/12 tests"],
  ["CP-EPIC03-008","Análisis CNN con audio corrupto/silencio","Automatizada (Pytest)","✅ PASSED — incluido en 12/12 tests"],
  ["CP-EPIC03-009","Panel del doctor — predicciones pendientes","⚠️ Parcial","Vista genérica /dashboard SÍ existe; vista específica de predicciones pendientes NO está implementada en el frontend actual"],
  ["CP-EPIC03-010","Validación de predicción por el doctor","⚠️ No cubierto en UI real","Test automatizado (Cypress) referencia ruta /doctor/dashboard inexistente — ver hallazgo de integridad más abajo"],
];

const seccionResumen = [
  heading1("1. Resumen Ejecutivo"),
  para("De los 10 casos de prueba formales definidos para EPIC-03, 7 cuentan con evidencia de ejecución automatizada 100% real (verificada el día de elaboración de este informe), 1 requiere grabación manual con dispositivo físico, y 2 presentan una inconsistencia entre la prueba automatizada existente y el estado real del frontend (ver Sección 3)."),
  makeTable([
    headerRow("Caso","Descripción","Tipo","Resultado"),
    ...resumenRows.map((r,i)=>dataRow(r, i%2===1)),
  ],[1500,3300,1800,2760]),
  pgBreak(),
];

// ─── BLOQUES DE EVIDENCIA POR CASO ───────────────────────────────────────────
const casoHeader = (id, titulo) => new Paragraph({
  children:[new TextRun({ text:`${id} — ${titulo}`, bold:true, size:24, color:C.white, font:"Calibri" })],
  shading:{ type:ShadingType.CLEAR, fill:C.accentBlue, color:C.accentBlue },
  spacing:{ before:240, after:0 },
  indent:{ left:160 },
});

const metaTable = (comando, fecha, resultado, color) => makeTable([
  dataRow([{text:"Comando ejecutado",bold:true,color:C.accentBlue}, comando],false),
  dataRow([{text:"Fecha/hora de ejecución",bold:true,color:C.accentBlue}, fecha],true),
  dataRow([{text:"Resultado",bold:true,color:C.accentBlue}, {text:resultado,color:color||C.green,bold:true}],false),
],[3000,6360]);

const casoAutomatizado = (id, titulo, comando, fecha, resultado, lineas, nota) => [
  casoHeader(id, titulo),
  metaTable(comando, fecha, resultado),
  para(""),
  para([bold("Evidencia de consola (salida real capturada):")]),
  consoleBlock(lineas),
  ...(nota ? [para(""), para([bold("Nota: "), normal(nota)])] : []),
  para("", { after:160 }),
];

const seccionCasos = [
  heading1("2. Evidencia Detallada por Caso de Prueba"),

  ...casoAutomatizado(
    "CP-EPIC03-001",
    "Registro de síntomas válidos y predicción exitosa",
    "cd backend && npx jest tests/integration/symptomAnalyzer.integration.test.ts --coverage=false",
    "2026-11-20 20:18:10",
    "PASSED — 25/25 tests",
    [
      "✓ retorna 200 con paciente autenticado (10 ms)",
      "✓ retorna 200 con doctor autenticado (14 ms)",
      "✓ retorna 200 o 503 con datos válidos (AI service puede no estar disponible) (23 ms)",
      "...",
      "Test Suites: 1 passed, 1 total",
      "Tests:       25 passed, 25 total",
      "Time:        3.987 s",
    ],
    "Los tests de predicción exitosa aceptan 200 o 503 como respuesta válida porque el endpoint real degrada de forma controlada cuando el servicio de IA no está disponible (ver CP-EPIC03-005, circuit breaker). Esto es comportamiento esperado documentado en el Plan de Pruebas, no un falso positivo."
  ),

  ...casoAutomatizado(
    "CP-EPIC03-002",
    "Registro de síntomas con campos inválidos — validación",
    'cd backend && npx jest tests/integration/symptomAnalyzer.integration.test.ts -t "400" --coverage=false',
    "2026-11-20 20:18:25",
    "PASSED — 11/11 tests (14 omitidos por el filtro -t)",
    [
      "✓ retorna 400 sin symptoms (63 ms)",
      "✓ retorna 400 con symptoms vacío (10 ms)",
      "✓ retorna 400 con síntoma sin nombre (16 ms)",
      "✓ retorna 400 con severity inválida (7 ms)",
      "✓ retorna 400 con patient_age mayor a 150 (7 ms)",
      "✓ retorna 400 con patientId inválido (no ObjectId) (7 ms)",
      "...",
      "Test Suites: 1 passed, 1 total",
      "Tests:       14 skipped, 11 passed, 25 total",
    ]
  ),

  ...casoAutomatizado(
    "CP-EPIC03-003 / CP-EPIC03-004",
    "Predicción IA con confidence alta / baja",
    "cd ai-services && source venv/bin/activate && pytest tests/services/test_symptom_analysis_service.py -v --no-cov",
    "2026-11-20 20:18:29",
    "PASSED — 31/31 tests",
    [
      "tests/services/test_symptom_analysis_service.py::TestSymptomAnalysisService::",
      "  test_analyze_symptoms_comprehensive_risk_assessment PASSED [ 12%]",
      "  test_assess_health_risks_high PASSED",
      "  test_assess_health_risks_moderate PASSED",
      "  test_assess_health_risks_low PASSED",
      "  test_assess_health_risks PASSED [ 93%]",
      "...",
      "======================== 31 passed, 4 warnings in 7.37s ========================",
    ],
    "Complementario — golden dataset de urgencia:"
  ),
  consoleBlock([
    "$ pytest tests/llm/test_response_quality.py -v -k \"TestUrgency\" --no-cov",
    "tests/llm/test_response_quality.py::TestUrgencyCoherenceEvals::",
    "  test_escalating_symptoms_produce_escalating_urgency PASSED",
    "  test_critical_scenario_has_immediate_recommendations PASSED",
    "  test_low_urgency_does_not_recommend_emergency PASSED",
    "  test_conversation_context_contains_message_length PASSED",
    "  test_conversation_context_keywords_detected_flag PASSED",
    "  test_multi_turn_history_does_not_break_analysis PASSED",
    "================= 6 passed, 57 deselected, 4 warnings in 0.03s =================",
  ]),
  para("", { after:160 }),

  ...casoAutomatizado(
    "CP-EPIC03-005",
    "Circuit breaker activado cuando el servicio IA no responde",
    "cd backend && npx jest tests/unit/services/aiIntegration.test.ts --coverage=false",
    "2026-11-20 20:18:39",
    "PASSED — 39/39 tests",
    [
      "circuit breaker",
      "  ✓ abre el circuito tras 5 fallos consecutivos y bloquea siguientes requests (12 ms)",
      "  ✓ pasa a HALF_OPEN después del tiempo de recuperación (1 ms)",
      "✓ processMedicalHistory lanza AppError 503 cuando el circuit breaker está abierto",
      "...",
      "Test Suites: 1 passed, 1 total",
      "Tests:       39 passed, 39 total",
    ]
  ),

  casoHeader("CP-EPIC03-006", "Grabación de audio de tos en Android 13+"),
  metaTable("(manual — requiere dispositivo Android físico o emulador)", "Pendiente", "⬜ PENDIENTE DE GRABACIÓN", C.amber),
  para(""),
  para([normal("Este caso no puede automatizarse en CI por depender de hardware real de micrófono. Debe capturarse en video durante la grabación de evidencia, siguiendo el Caso F-04 de "), code("GUIA_VIDEO_EVIDENCIA_PRUEBAS.md"), normal(". Si no se cuenta con dispositivo físico, queda cubierto parcialmente por el test automatizado de permisos (Detox) — insuficiente como evidencia completa de este caso.")]),
  para("", { after:160 }),

  ...casoAutomatizado(
    "CP-EPIC03-007 / CP-EPIC03-008",
    "Análisis CNN con audio de tos válido / corrupto",
    "cd ai-services && source venv/bin/activate && pytest tests/api/test_audio_analyzer_endpoints.py -v --no-cov",
    "2026-11-20 20:18:40",
    "PASSED — 12/12 tests",
    [
      "✓ test_analyze_cough_success PASSED [  8%]",
      "✓ test_analyze_cough_invalid_base64 PASSED [ 16%]",
      "✓ test_analyze_cough_missing_audio PASSED [ 25%]",
      "✓ test_analyze_cough_service_error PASSED [ 33%]",
      "✓ test_transcribe_audio_success PASSED [ 41%]",
      "✓ test_transcribe_audio_invalid_base64 PASSED [ 50%]",
      "✓ test_transcribe_audio_whisper_not_installed PASSED [ 58%]",
      "✓ test_transcribe_audio_service_error PASSED [ 66%]",
      "✓ test_transcribe_audio_different_formats PASSED [ 75%]",
      "✓ test_analyze_cough_different_formats PASSED [ 83%]",
      "✓ test_analyze_cough_response_structure PASSED [ 91%]",
      "✓ test_transcribe_audio_response_structure PASSED [100%]",
      "======================== 12 passed, 4 warnings in 0.09s ========================",
    ]
  ),

  casoHeader("CP-EPIC03-009", "Panel del doctor — visualización de predicciones pendientes"),
  metaTable("(manual — navegador, con backend/web reales levantados)", "Pendiente de captura en video", "⚠️ PARCIAL", C.amber),
  para(""),
  para([normal("La vista genérica del panel del doctor existe en producción ("), code("web/src/pages/Dashboard.js"), normal(", ruta "), code("/dashboard"), normal(", protegida para roles "), code("['doctor','admin']"), normal("). Sin embargo, la funcionalidad específica descrita en el caso — lista de predicciones de IA pendientes de validación con nivel de confianza coloreado — no está implementada como pantalla propia; solo existe como especificación en el Plan de Pruebas. La evidencia de este caso debe limitarse a mostrar el panel genérico real durante la grabación (Caso F-03 de la guía de video).")]),
  para("", { after:160 }),

  casoHeader("CP-EPIC03-010", "Validación de predicción por el doctor (aceptar/rechazar/ajustar)"),
  metaTable("npx cypress run --spec \"cypress/e2e/doctor-validation.cy.js\"", "No ejecutado en este informe", "❌ HALLAZGO DE INTEGRIDAD", C.red),
  para(""),
  para([bold("Hallazgo: "), normal("El test automatizado "), code("web/cypress/e2e/doctor-validation.cy.js"), normal(" visita la ruta "), code("http://localhost:3000/doctor/dashboard"), normal(" y verifica botones \"Aceptar Diagnóstico\" / \"Rechazar\" / \"Ajustar\". Esa ruta y esos componentes "), bold("no existen"), normal(" en el frontend real: "), code("web/src/App.js"), normal(" solo define la ruta "), code("/dashboard"), normal(" (vista genérica), y "), code("web/src/pages/Dashboard.js"), normal(" no contiene lógica de validación de predicciones IA.")]),
  para([bold("Impacto: "), normal("el Plan de Pruebas cita este test como \"CUBIERTO\" para CP-EPIC03-010, pero en la práctica el test probablemente falla o prueba una funcionalidad inexistente/obsoleta. Se recomienda, antes de la entrega final: (a) implementar la pantalla real de validación de predicciones en el panel del doctor, o (b) actualizar el Plan de Pruebas para marcar este caso como pendiente de implementación, en vez de cubierto.")]),
  para("", { after:160 }),
];

// ─── CONCLUSIÓN ───────────────────────────────────────────────────────────────
const seccionConclusion = [
  heading1("3. Conclusión"),
  para("De los 10 casos de prueba del Plan de Pruebas de Software RespiCare para EPIC-03, 7 (CP-EPIC03-001, 002, 003, 004, 005, 007, 008) cuentan con evidencia de ejecución automatizada 100% real, reproducible con los comandos documentados en este informe y en la guía de grabación. El caso CP-EPIC03-006 requiere evidencia manual con dispositivo físico, pendiente de captura en el video. Los casos CP-EPIC03-009 y CP-EPIC03-010 revelan una brecha entre lo documentado como \"cubierto\" en el Plan de Pruebas y el estado real del frontend de producción, documentada aquí como hallazgo de integridad para su corrección en una iteración posterior."),
];

// ─── DOCUMENTO FINAL ──────────────────────────────────────────────────────────
const doc = new Document({
  styles:{ default:{ document:{ run:{ font:"Calibri", size:22 } } } },
  sections:[{
    properties:{
      page:{
        size:{ width:11906, height:16838 },
        margin:{ top:1134, right:1134, bottom:1134, left:1134 },
      },
    },
    headers:{ default: new Header({ children:[ new Paragraph({
      children:[ new TextRun({ text:"RespiCare — Informe de Evidencia de Casos de Prueba — EPIC-03", size:16, color:C.medBlue, font:"Calibri" }) ],
      alignment:AlignmentType.CENTER,
    })]})},
    footers:{ default: new Footer({ children:[ new Paragraph({
      children:[ new TextRun({ text:"Página ", size:16 }), new TextRun({ children:[PageNumber.CURRENT], size:16 }) ],
      alignment:AlignmentType.CENTER,
      border:{ top:{ style:BorderStyle.SINGLE, size:6, color:C.medBlue, space:1 } },
    })]})},
    children:[
      ...portada,
      ...seccionHistorial,
      ...seccionResumen,
      ...seccionCasos,
      ...seccionConclusion,
    ],
  }],
});

const outDir = path.resolve(__dirname, "../../docs/testing");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "Informe_Evidencia_Casos_Prueba_RespiCare.docx");

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  const kb = (buf.length / 1024).toFixed(1);
  console.log(`Documento generado exitosamente.`);
  console.log(`Ruta: ${outPath}`);
  console.log(`Tamano: ${kb} KB`);
}).catch(err => {
  console.error("Error al generar el documento:", err);
  process.exit(1);
});
