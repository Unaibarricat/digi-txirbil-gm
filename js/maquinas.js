// Lee el archivo CSV y crea una tarjeta por cada máquina.
const listaMaquinas = document.getElementById("lista-maquinas");

function mostrarErrorMaquinas() {
  listaMaquinas.innerHTML =
    '<p class="mensaje-error">No se pudo cargar el archivo datos/maquinas.csv.</p>';
}

function crearTarjeta(maquina) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta tarjeta-azul";

  const codigo = document.createElement("span");
  codigo.className = "codigo-maquina";
  codigo.textContent = maquina.codigo;

  const titulo = document.createElement("h3");
  titulo.textContent = maquina.nombre;

  const año = document.createElement("p");
  año.textContent = "Año de adquisición: " + maquina.anio_adquisicion;

  tarjeta.appendChild(codigo);
  tarjeta.appendChild(titulo);
  tarjeta.appendChild(año);
  return tarjeta;
}

function cargarMaquinas() {
  if (!window.Papa) {
    mostrarErrorMaquinas();
    return;
  }

  Papa.parse("datos/maquinas.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: (resultado) => {
      if (resultado.errors.length > 0 || resultado.data.length === 0) {
        mostrarErrorMaquinas();
        return;
      }

      listaMaquinas.innerHTML = "";
      resultado.data.forEach((maquina) => {
        listaMaquinas.appendChild(crearTarjeta(maquina));
      });
    },
    error: mostrarErrorMaquinas
  });
}

cargarMaquinas();
