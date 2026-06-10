/**
 * script.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Validación de Cédula de Identidad Ecuatoriana — Algoritmo Módulo 10
 * ─────────────────────────────────────────────────────────────────────────────
 * Autor  : Formulario de Entrega de Tarea Académica
 * País   : Ecuador 🇪🇨
 * Método : Módulo 10 (estándar oficial del Registro Civil del Ecuador)
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 1 — REFERENCIAS AL DOM
   Capturamos los elementos HTML que vamos a manipular con JavaScript.
═══════════════════════════════════════════════════════════════════════════ */

const form        = document.getElementById("registroForm");
const btnValidar  = document.getElementById("btnValidar");
const btnEnviar   = document.getElementById("btnEnviar");
const successBanner = document.getElementById("successBanner");
const successMsg    = document.getElementById("successMsg");

// Año dinámico en el footer
document.getElementById("anio").textContent = new Date().getFullYear();


/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 2 — FUNCIÓN PRINCIPAL: validarCedula(cedula)
   ─────────────────────────────────────────────────────────────────────────
   Esta función implementa el algoritmo oficial "Módulo 10" que utiliza el
   Registro Civil del Ecuador para verificar si una cédula de identidad
   es auténtica o no.

   Parámetro:
     cedula {string}  — cadena de 10 dígitos a evaluar

   Retorna:
     { valida: boolean, pasos: Array<{label, ok}> }
     → "valida" indica si la cédula es correcta
     → "pasos"  contiene el detalle de cada verificación (para mostrar en pantalla)
═══════════════════════════════════════════════════════════════════════════ */

function validarCedula(cedula) {

  // Contenedor de resultados paso a paso (se mostrará en el panel de validación)
  const pasos = [];

  // ─── PASO 1: Longitud ───────────────────────────────────────────────────
  // La cédula ecuatoriana SIEMPRE tiene exactamente 10 dígitos.
  const longitudCorrecta = cedula.length === 10;
  pasos.push({
    label: `Longitud: ${cedula.length} dígito(s) (se requieren 10)`,
    ok: longitudCorrecta
  });

  // Si la longitud es incorrecta no tiene sentido continuar.
  if (!longitudCorrecta) {
    return { valida: false, pasos };
  }

  // ─── PASO 2: Solo dígitos ───────────────────────────────────────────────
  // Verificamos que la cadena contenga únicamente caracteres numéricos.
  const soloDigitos = /^\d{10}$/.test(cedula);
  pasos.push({
    label: `Solo dígitos numéricos: ${soloDigitos ? "Sí ✓" : "No, contiene caracteres inválidos"}`,
    ok: soloDigitos
  });

  if (!soloDigitos) {
    return { valida: false, pasos };
  }

  // ─── PASO 3: Código de provincia (dígitos 1 y 2) ────────────────────────
  // Los dos primeros dígitos representan la provincia de emisión.
  // Ecuador tiene 24 provincias (01–24). El código 30 corresponde a
  // personas jurídicas o ecuatorianos en el exterior.
  const provincia = parseInt(cedula.substring(0, 2), 10);
  const provinciaValida = (provincia >= 1 && provincia <= 24) || provincia === 30;
  pasos.push({
    label: `Código de provincia: ${String(provincia).padStart(2,"0")} (válido: 01–24 o 30)`,
    ok: provinciaValida
  });

  if (!provinciaValida) {
    return { valida: false, pasos };
  }

  // ─── PASO 4: Tercer dígito ───────────────────────────────────────────────
  // El tercer dígito identifica el tipo de persona:
  //   0–5 → persona natural (cédula de identidad o RUC de persona natural)
  //   6   → entidad pública
  //   9   → persona jurídica privada / sociedad de hecho
  // Para cédulas de persona natural, el tercer dígito debe ser MENOR que 6.
  const tercerDigito = parseInt(cedula.charAt(2), 10);
  const tercerDigitoValido = tercerDigito < 6;
  pasos.push({
    label: `Tercer dígito: ${tercerDigito} (debe ser menor que 6 para cédula de persona natural)`,
    ok: tercerDigitoValido
  });

  if (!tercerDigitoValido) {
    return { valida: false, pasos };
  }

  // ─── PASO 5: Cálculo Módulo 10 ───────────────────────────────────────────
  //
  // Este es el núcleo del algoritmo. Se trabaja solo con los primeros 9 dígitos;
  // el dígito 10 (índice 9) es el "dígito verificador" calculado.
  //
  // Coeficientes oficiales que se multiplican con cada dígito:
  //   Posición →  1  2  3  4  5  6  7  8  9
  //   Coeficiente 2  1  2  1  2  1  2  1  2
  //
  // Regla de multiplicación:
  //   - Si el resultado de (dígito × coeficiente) ≥ 10, se le RESTAN 9.
  //   - Se suman todos los resultados parciales → "sumaTotal"
  //
  // Cálculo del dígito verificador esperado:
  //   - Si (sumaTotal % 10) === 0  → el verificador es 0
  //   - Caso contrario             → verificador = 10 - (sumaTotal % 10)
  //
  // Si el dígito verificador calculado coincide con cedula[9], la cédula es válida.

  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sumaTotal = 0;

  for (let i = 0; i < coeficientes.length; i++) {
    let producto = parseInt(cedula.charAt(i), 10) * coeficientes[i];

    // Regla: si el producto es mayor o igual a 10, restamos 9.
    if (producto >= 10) {
      producto -= 9;
    }

    sumaTotal += producto;
  }

  // Calculamos el dígito verificador esperado
  const residuo           = sumaTotal % 10;
  const verificadorEsperado = residuo === 0 ? 0 : 10 - residuo;

  // Dígito verificador real (décimo dígito de la cédula)
  const verificadorReal   = parseInt(cedula.charAt(9), 10);

  const modulo10Valido = verificadorEsperado === verificadorReal;
  pasos.push({
    label: `Módulo 10: suma=${sumaTotal}, verificador esperado=${verificadorEsperado}, dígito real=${verificadorReal}`,
    ok: modulo10Valido
  });

  // ─── RESULTADO FINAL ─────────────────────────────────────────────────────
  return {
    valida: modulo10Valido,
    pasos
  };
}


/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 3 — HELPERS DE INTERFAZ
   Funciones auxiliares para actualizar el estado visual de los campos.
═══════════════════════════════════════════════════════════════════════════ */

/**
 * setFieldState — aplica las clases CSS de válido/inválido a un campo.
 * @param {string} fieldId   — prefijo del ID del campo (ej. "cedula")
 * @param {boolean} isValid  — ¿el campo es válido?
 * @param {string} errorMsg  — mensaje a mostrar si es inválido
 */
function setFieldState(fieldId, isValid, errorMsg = "") {
  const group = document.getElementById(`group-${fieldId}`);
  const error = document.getElementById(`error-${fieldId}`);

  // Limpiamos estados previos
  group.classList.remove("is-valid", "is-invalid");

  if (isValid) {
    group.classList.add("is-valid");
    error.textContent = "";
  } else {
    group.classList.add("is-invalid");
    error.textContent = errorMsg;
  }
}

/**
 * clearFieldState — elimina cualquier estado de un campo.
 * @param {string} fieldId
 */
function clearFieldState(fieldId) {
  const group = document.getElementById(`group-${fieldId}`);
  group.classList.remove("is-valid", "is-invalid");
  document.getElementById(`error-${fieldId}`).textContent = "";
}

/**
 * mostrarPanelValidacion — inyecta en el DOM un panel con el paso a paso
 * del algoritmo Módulo 10.
 * @param {Array} pasos  — array de { label, ok } devuelto por validarCedula()
 */
function mostrarPanelValidacion(pasos) {
  // Eliminamos panel anterior si existe
  const panelExistente = document.getElementById("panelValidacion");
  if (panelExistente) panelExistente.remove();

  const panel = document.createElement("div");
  panel.id = "panelValidacion";
  panel.className = "validation-panel";

  const header = document.createElement("div");
  header.className = "validation-panel-header";
  header.textContent = "Detalle de validación — Algoritmo Módulo 10";
  panel.appendChild(header);

  const lista = document.createElement("ul");
  lista.className = "validation-list";

  pasos.forEach(paso => {
    const li = document.createElement("li");
    li.className = `validation-item ${paso.ok ? "ok" : "err"}`;
    li.innerHTML = `<span class="vi-icon">${paso.ok ? "✅" : "❌"}</span> ${paso.label}`;
    lista.appendChild(li);
  });

  panel.appendChild(lista);

  // Insertamos el panel justo antes del botón de acciones dentro de la tarjeta
  const formActions = document.querySelector(".form-actions");
  form.insertBefore(panel, formActions);
}


/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 4 — VALIDACIÓN EN TIEMPO REAL (campo cédula)
   Mientras el usuario escribe, validamos la cédula al instante.
═══════════════════════════════════════════════════════════════════════════ */

const campoCedula = document.getElementById("cedula");

campoCedula.addEventListener("input", function () {
  // Eliminamos cualquier carácter que no sea dígito (seguridad extra)
  this.value = this.value.replace(/\D/g, "");

  // Solo validamos en tiempo real cuando hay 10 dígitos ingresados
  if (this.value.length === 0) {
    clearFieldState("cedula");
    // Eliminamos panel si existe
    const p = document.getElementById("panelValidacion");
    if (p) p.remove();
    return;
  }

  if (this.value.length === 10) {
    const { valida } = validarCedula(this.value);
    if (valida) {
      setFieldState("cedula", true);
    } else {
      setFieldState("cedula", false, "La cédula ingresada no es válida según el Módulo 10.");
    }
  } else {
    // Mientras el usuario sigue escribiendo (< 10), no mostramos error aún
    clearFieldState("cedula");
    const p = document.getElementById("panelValidacion");
    if (p) p.remove();
  }
});


/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 5 — BOTÓN "Validar toda la información"
   Valida los tres campos y muestra el panel detallado de Módulo 10.
═══════════════════════════════════════════════════════════════════════════ */

btnValidar.addEventListener("click", function () {
  // Ocultamos banner de éxito si estaba visible
  successBanner.hidden = true;

  let todoCorrecto = true;

  // — Validar Nombre —
  const nombre = document.getElementById("nombre").value.trim();
  if (nombre.length < 2) {
    setFieldState("nombre", false, "Por favor ingresa tu nombre completo.");
    todoCorrecto = false;
  } else {
    setFieldState("nombre", true);
  }

  // — Validar Correo —
  const correo = document.getElementById("correo").value.trim();
  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexCorreo.test(correo)) {
    setFieldState("correo", false, "Ingresa un correo electrónico válido.");
    todoCorrecto = false;
  } else {
    setFieldState("correo", true);
  }

  // — Validar Cédula con Módulo 10 —
  const cedula = campoCedula.value.trim();
  const { valida, pasos } = validarCedula(cedula);

  // Mostramos el panel paso a paso con cada verificación
  mostrarPanelValidacion(pasos);

  if (!valida) {
    setFieldState("cedula", false, "La cédula ingresada no es válida según el algoritmo Módulo 10.");
    todoCorrecto = false;
  } else {
    setFieldState("cedula", true);
  }

  // Scroll suave al panel de validación
  const panel = document.getElementById("panelValidacion");
  if (panel) {
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return todoCorrecto;
});


/* ═══════════════════════════════════════════════════════════════════════════
   SECCIÓN 6 — EVENTO SUBMIT DEL FORMULARIO
   Interceptamos el envío para hacer la validación final completa.
   Si algo falla, se previene el envío con e.preventDefault().
═══════════════════════════════════════════════════════════════════════════ */

form.addEventListener("submit", function (e) {
  // Siempre prevenimos el comportamiento por defecto primero
  e.preventDefault();

  let formularioValido = true;

  // — Nombre —
  const nombre = document.getElementById("nombre").value.trim();
  if (nombre.length < 2) {
    setFieldState("nombre", false, "Por favor ingresa tu nombre completo.");
    formularioValido = false;
  } else {
    setFieldState("nombre", true);
  }

  // — Correo —
  const correo = document.getElementById("correo").value.trim();
  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regexCorreo.test(correo)) {
    setFieldState("correo", false, "Ingresa un correo electrónico válido.");
    formularioValido = false;
  } else {
    setFieldState("correo", true);
  }

  // — Cédula (Módulo 10) —
  const cedula = campoCedula.value.trim();
  const { valida, pasos } = validarCedula(cedula);

  // Mostramos el panel de validación detallado
  mostrarPanelValidacion(pasos);

  if (!valida) {
    // ⚠ e.preventDefault() ya fue llamado al inicio, aquí solo marcamos el estado
    setFieldState("cedula", false, "La cédula ingresada no es válida según el algoritmo Módulo 10.");
    formularioValido = false;
  } else {
    setFieldState("cedula", true);
  }

  // Si TODOS los campos son válidos, simulamos el envío exitoso
  if (formularioValido) {
    // Eliminamos panel de validación (ya no es necesario mostrarlo)
    const panel = document.getElementById("panelValidacion");
    if (panel) panel.remove();

    // Mostramos el banner de éxito
    successMsg.textContent = `Registro de "${nombre}" enviado correctamente. Cédula verificada: ${cedula}`;
    successBanner.hidden = false;
    successBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // Limpiamos el formulario y los estados visuales tras 3 segundos
    setTimeout(() => {
      form.reset();
      ["nombre", "correo", "cedula"].forEach(clearFieldState);
      successBanner.hidden = true;
    }, 5000);
  }
});
