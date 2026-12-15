// Guarda los partes en el navegador y muestra el historial.
const CLAVE_PARTES = "txirbil-partes";
const formularioPartes = document.getElementById("formulario-partes");
const mensajeParte = document.getElementById("mensaje-parte");
const tablaPartes = document.getElementById("tabla-partes");
const filtroMaquina = document.getElementById("filtro-maquina");
const filtroFecha = document.getElementById("filtro-fecha");

function leerPartes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PARTES) || "[]");
  } catch (error) {
    mostrarMensaje("No se pudieron leer los partes guardados.", true);
    return [];
  }
}

function guardarPartes(partes) {
  try {
    localStorage.setItem(CLAVE_PARTES, JSON.stringify(partes));
    return true;
  } catch (error) {
    mostrarMensaje("El navegador no pudo guardar el parte.", true);
    return false;
  }
}

function mostrarMensaje(texto, esError) {
  mensajeParte.textContent = texto;
  mensajeParte.classList.add("visible");
  mensajeParte.classList.toggle("error", Boolean(esError));
}

function formatoEspañol(numero) {
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(numero);
}

function fechaLegible(fecha) {
  if (!fecha) return "";
  const partes = fecha.split("-");
  return partes.length === 3 ? partes[2] + "/" + partes[1] + "/" + partes[0] : fecha;
}

function crearCelda(texto) {
  const celda = document.createElement("td");
  celda.textContent = texto;
  return celda;
}

function actualizarTabla() {
  const todos = leerPartes();
  const maquina = filtroMaquina.value;
  const fecha = filtroFecha.value;
  const filtrados = todos.filter((parte) =>
    (!maquina || parte.maquina === maquina) &&
    (!fecha || parte.fecha === fecha)
  ).sort((a, b) => b.creado - a.creado);

  tablaPartes.innerHTML = "";
  if (filtrados.length === 0) {
    tablaPartes.innerHTML = '<tr><td colspan="9">No hay partes con esos filtros.</td></tr>';
  } else {
    filtrados.forEach((parte) => {
      const fila = document.createElement("tr");
      if (parte.incidencias === "Sí") fila.classList.add("conectada");
      fila.appendChild(crearCelda(fechaLegible(parte.fecha)));
      fila.appendChild(crearCelda(parte.nombre));
      fila.appendChild(crearCelda(parte.maquina));
      fila.appendChild(crearCelda(parte.turno));
      fila.appendChild(crearCelda(formatoEspañol(parte.piezas)));
      fila.appendChild(crearCelda(formatoEspañol(parte.defectuosas)));
      fila.appendChild(crearCelda(formatoEspañol(parte.tiempo) + " h"));
      fila.appendChild(crearCelda(parte.incidencias));
      fila.appendChild(crearCelda(parte.observaciones));
      tablaPartes.appendChild(fila);
    });
  }

  document.getElementById("total-partes").textContent = filtrados.length;
  document.getElementById("total-piezas").textContent =
    formatoEspañol(filtrados.reduce((total, parte) => total + parte.piezas, 0));
  document.getElementById("total-defectuosas").textContent =
    formatoEspañol(filtrados.reduce((total, parte) => total + parte.defectuosas, 0));
  document.getElementById("total-incidencias").textContent =
    filtrados.filter((parte) => parte.incidencias === "Sí").length;
}

if (formularioPartes) {
  document.getElementById("fecha").value = new Date().toISOString().slice(0, 10);

  formularioPartes.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = new FormData(formularioPartes);
    const piezas = Number(datos.get("piezas"));
    const defectuosas = Number(datos.get("defectuosas"));

    if (defectuosas > piezas) {
      mostrarMensaje("Las piezas defectuosas no pueden superar las piezas fabricadas.", true);
      return;
    }

    const parte = {
      nombre: datos.get("nombre").trim(),
      maquina: datos.get("maquina"),
      fecha: datos.get("fecha"),
      turno: datos.get("turno"),
      piezas,
      defectuosas,
      tiempo: Number(datos.get("tiempo")),
      incidencias: datos.get("incidencias"),
      observaciones: datos.get("observaciones").trim(),
      creado: Date.now()
    };

    const partes = leerPartes();
    partes.push(parte);
    if (!guardarPartes(partes)) return;
    mostrarMensaje("Parte enviado y guardado correctamente.", false);
    formularioPartes.reset();
    document.getElementById("fecha").value = new Date().toISOString().slice(0, 10);
    actualizarTabla();
  });

  document.getElementById("limpiar-formulario").addEventListener("click", () => {
    formularioPartes.reset();
    document.getElementById("fecha").value = new Date().toISOString().slice(0, 10);
  });
}

document.getElementById("actualizar-partes").addEventListener("click", actualizarTabla);
filtroMaquina.addEventListener("change", actualizarTabla);
filtroFecha.addEventListener("change", actualizarTabla);

if (window.QRCode) {
  const direccion = window.location.href.split("#")[0] + "#formulario-parte";
  new QRCode(document.getElementById("codigo-qr"), {
    text: direccion,
    width: 180,
    height: 180,
    correctLevel: QRCode.CorrectLevel.H
  });
}

actualizarTabla();
