// Lee el CSV real y crea los gráficos de las máquinas conectadas.
const errorDatos = document.getElementById("error-datos");
const selectorMaquina = document.getElementById("selector-maquina");
const fechaDesde = document.getElementById("fecha-desde");
const fechaHasta = document.getElementById("fecha-hasta");
let registros = [];
let graficos = {};

function mostrarError(texto) {
  errorDatos.textContent = texto;
  errorDatos.classList.add("visible");
}

function convertirFecha(texto) {
  return new Date(texto.replace(" ", "T"));
}

function formatoFecha(fecha) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(fecha);
}

function formatoNumero(numero, decimales) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales
  }).format(numero);
}

function filtrarRegistros() {
  const maquina = selectorMaquina.value;
  const desde = fechaDesde.value ? new Date(fechaDesde.value + "T00:00:00") : null;
  const hasta = fechaHasta.value ? new Date(fechaHasta.value + "T23:59:59") : null;

  return registros.filter((registro) =>
    registro.maquina === maquina &&
    (!desde || registro.fecha >= desde) &&
    (!hasta || registro.fecha <= hasta)
  );
}

function agregarPorHora(datos) {
  const grupos = new Map();

  datos.forEach((registro) => {
    const clave = registro.fecha.getFullYear() + "-" +
      String(registro.fecha.getMonth() + 1).padStart(2, "0") + "-" +
      String(registro.fecha.getDate()).padStart(2, "0") + " " +
      String(registro.fecha.getHours()).padStart(2, "0");
    if (!grupos.has(clave)) {
      grupos.set(clave, {
        fecha: new Date(registro.fecha.getFullYear(), registro.fecha.getMonth(), registro.fecha.getDate(), registro.fecha.getHours()),
        temp: [], vibracion: [], rpm: [], consumo: [], piezas: [], estado: []
      });
    }
    const grupo = grupos.get(clave);
    grupo.temp.push(registro.temperatura);
    grupo.vibracion.push(registro.vibracion);
    grupo.rpm.push(registro.rpm);
    grupo.consumo.push(registro.consumo);
    grupo.piezas.push(registro.contador);
    grupo.estado.push(registro.estado);
  });

  return Array.from(grupos.values()).sort((a, b) => a.fecha - b.fecha).map((grupo) => ({
    fecha: grupo.fecha,
    temperatura: promedio(grupo.temp),
    vibracion: promedio(grupo.vibracion),
    rpm: promedio(grupo.rpm),
    consumo: promedio(grupo.consumo),
    piezas: grupo.piezas[grupo.piezas.length - 1],
    estado: grupo.estado[grupo.estado.length - 1]
  }));
}

function promedio(valores) {
  return valores.reduce((total, valor) => total + valor, 0) / valores.length;
}

function crearGrafico(id, etiqueta, datos, color, umbrales) {
  const canvas = document.getElementById(id);
  if (graficos[id]) graficos[id].destroy();
  const datasets = [{
    label: etiqueta,
    data: datos.map((dato) => dato.valor),
    borderColor: color,
    backgroundColor: color + "33",
    pointRadius: 0,
    borderWidth: 2,
    tension: .18
  }];

  if (umbrales) {
    umbrales.forEach((umbral) => {
      datasets.push({
        label: umbral.etiqueta,
        data: datos.map(() => umbral.valor),
        borderColor: umbral.color,
        borderDash: [6, 5],
        pointRadius: 0,
        borderWidth: 1.5
      });
    });
  }

  graficos[id] = new Chart(canvas, {
    type: "line",
    data: {
      labels: datos.map((dato) => formatoFecha(dato.fecha)),
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "bottom" } },
      scales: { x: { ticks: { maxTicksLimit: 8 } } }
    }
  });
}

function crearGraficoEstado(datos) {
  const mapa = { "Trabajando": 1, "Parada": 2, "Alarma": 3, "Averiada": 4 };
  const valores = datos.map((dato) => ({
    fecha: dato.fecha,
    valor: mapa[dato.estado]
  }));
  const canvas = document.getElementById("grafico-estado");
  if (graficos["grafico-estado"]) graficos["grafico-estado"].destroy();
  graficos["grafico-estado"] = new Chart(canvas, {
    type: "line",
    data: {
      labels: valores.map((dato) => formatoFecha(dato.fecha)),
      datasets: [{
        label: "Estado",
        data: valores.map((dato) => dato.valor),
        borderColor: "#0878b8",
        backgroundColor: "#0878b833",
        pointRadius: 0,
        stepped: true,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: {
        y: {
          min: 1,
          max: 4,
          ticks: {
            stepSize: 1,
            callback: (valor) => ["", "Trabajando", "Parada", "Alarma", "Averiada"][valor]
          }
        },
        x: { ticks: { maxTicksLimit: 8 } }
      }
    }
  });
}

function actualizarSemaforo(registro) {
  const luz = document.getElementById("semaforo-luz");
  const texto = document.getElementById("semaforo-texto");
  luz.className = "semaforo-luz";

  if (!registro) {
    texto.textContent = "No hay datos en el periodo seleccionado.";
    return;
  }

  let estado = "verde";
  let explicacion = "Normal: vibración menor que 2,8 mm/s.";
  if (registro.vibracion >= 2.8 && registro.vibracion <= 7.1) {
    estado = "amarillo";
    explicacion = "Vigilar: planificar una revisión.";
  } else if (registro.vibracion > 7.1) {
    estado = "rojo";
    explicacion = "Parar la máquina y revisarla.";
  }

  luz.classList.add(estado);
  luz.setAttribute("aria-label", estado);
  texto.textContent =
    formatoNumero(registro.vibracion, 2) + " mm/s · " +
    formatoFecha(registro.fecha) + ". " + explicacion;
}

function actualizarDatos() {
  const filtrados = filtrarRegistros();
  if (filtrados.length === 0) {
    mostrarError("No hay registros para esos filtros.");
    return;
  }

  errorDatos.classList.remove("visible");
  const datosHora = agregarPorHora(filtrados);
  const ultimo = filtrados[filtrados.length - 1];
  const valor = (campo) => datosHora.map((dato) => ({ fecha: dato.fecha, valor: dato[campo] }));

  document.getElementById("indicador-vibracion").textContent =
    formatoNumero(ultimo.vibracion, 2) + " mm/s";
  document.getElementById("indicador-temperatura").textContent =
    formatoNumero(ultimo.temperatura, 1) + " °C";
  document.getElementById("indicador-consumo").textContent =
    formatoNumero(ultimo.consumo, 2) + " kW";
  document.getElementById("indicador-piezas").textContent =
    formatoNumero(ultimo.contador, 0);
  const horasTrabajando = filtrados.filter((dato) => dato.estado === "Trabajando").length * 10 / 60;
  const horasParadas = filtrados.filter((dato) => dato.estado === "Parada").length * 10 / 60;
  const piezasPeriodo = Math.max(0, ultimo.contador - filtrados[0].contador);
  const vibracionMaxima = Math.max(...filtrados.map((dato) => dato.vibracion));
  document.getElementById("indicador-horas-trabajando").textContent =
    formatoNumero(horasTrabajando, 1) + " h";
  document.getElementById("indicador-horas-paradas").textContent =
    formatoNumero(horasParadas, 1) + " h";
  document.getElementById("indicador-piezas-periodo").textContent =
    formatoNumero(piezasPeriodo, 0);
  document.getElementById("indicador-vibracion-maxima").textContent =
    formatoNumero(vibracionMaxima, 2) + " mm/s";

  crearGrafico("grafico-temperatura", "Temperatura (°C)", valor("temperatura"), "#dc3b3b", [
    { valor: 45, etiqueta: "Aviso 45 °C", color: "#f0b429" }
  ]);
  crearGrafico("grafico-vibracion", "Vibración (mm/s)", valor("vibracion"), "#0878b8", [
    { valor: 2.8, etiqueta: "Amarillo 2,8", color: "#f0b429" },
    { valor: 7.1, etiqueta: "Rojo 7,1", color: "#dc3b3b" }
  ]);
  crearGrafico("grafico-rpm", "RPM", valor("rpm"), "#2fad67");
  crearGrafico("grafico-consumo", "Consumo (kW)", valor("consumo"), "#8b5cf6");
  crearGrafico("grafico-piezas", "Contador de piezas", valor("piezas"), "#0878b8");
  crearGraficoEstado(datosHora);
  actualizarSemaforo(ultimo);
}

function iniciar() {
  if (!window.Papa || !window.Chart) {
    mostrarError("No se pudieron cargar las librerías de gráficos.");
    return;
  }

  Papa.parse("datos/sensores_maquinas.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: (resultado) => {
      registros = resultado.data.map((fila) => ({
        fecha: convertirFecha(fila.fecha_hora),
        maquina: fila.maquina,
        estado: fila.estado,
        rpm: Number(fila.rpm),
        temperatura: Number(fila.temperatura_husillo_c),
        vibracion: Number(fila.vibracion_mm_s),
        consumo: Number(fila.consumo_kw),
        contador: Number(fila.contador_piezas)
      })).filter((registro) => !Number.isNaN(registro.fecha.getTime()));

      if (registros.length === 0) {
        mostrarError("El CSV no contiene registros válidos.");
        return;
      }

      const fechas = registros.map((registro) => registro.fecha);
      const minimo = new Date(Math.min(...fechas));
      const maximo = new Date(Math.max(...fechas));
      fechaDesde.min = minimo.toISOString().slice(0, 10);
      fechaDesde.max = maximo.toISOString().slice(0, 10);
      fechaHasta.min = minimo.toISOString().slice(0, 10);
      fechaHasta.max = maximo.toISOString().slice(0, 10);
      fechaDesde.value = minimo.toISOString().slice(0, 10);
      fechaHasta.value = maximo.toISOString().slice(0, 10);

      selectorMaquina.addEventListener("change", actualizarDatos);
      fechaDesde.addEventListener("change", actualizarDatos);
      fechaHasta.addEventListener("change", actualizarDatos);
      actualizarDatos();
    },
    error: () => mostrarError("No se pudo cargar datos/sensores_maquinas.csv.")
  });
}

iniciar();
