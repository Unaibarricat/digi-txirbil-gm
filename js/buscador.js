// Contenido que puede encontrar el buscador.
const contenidoDisponible = [
  {
    titulo: "Mecanizado",
    descripcion: "Procesos industriales para fabricar piezas con precisión.",
    palabras: "mecanizado fabricación piezas industria"
  },
  {
    titulo: "Tecnología industrial",
    descripcion: "Máquinas y sistemas digitales aplicados al trabajo de precisión.",
    palabras: "tecnología máquinas digitales cnc"
  },
  {
    titulo: "Precisión",
    descripcion: "Control de medidas y acabados para obtener piezas de calidad.",
    palabras: "precisión medidas calidad control"
  },
  {
    titulo: "Innovación industrial",
    descripcion: "Nuevas soluciones que hacen más eficiente la producción.",
    palabras: "innovación industrial producción eficiencia"
  },
  {
    titulo: "Torno CNC",
    descripcion: "Maquinaria de control numérico para mecanizar piezas.",
    palabras: "torno cnc maquinaria máquina"
  },
  {
    titulo: "Fresadora",
    descripcion: "Herramienta industrial para cortar y dar forma a materiales.",
    palabras: "fresadora corte forma materiales"
  }
];

const formulario = document.getElementById("formulario-busqueda");
const entrada = document.getElementById("texto-busqueda");
const contenedorResultados = document.getElementById("resultados");

// Busca coincidencias en el título, descripción y palabras clave.
function buscarContenido(texto) {
  const textoNormalizado = texto.trim().toLowerCase();

  if (textoNormalizado === "") {
    return [];
  }

  return contenidoDisponible.filter((contenido) => {
    const textoContenido = (
      contenido.titulo + " " +
      contenido.descripcion + " " +
      contenido.palabras
    ).toLowerCase();

    return textoContenido.includes(textoNormalizado);
  });
}

// Muestra los resultados dentro de la portada.
function mostrarResultados(resultados) {
  contenedorResultados.innerHTML = "";

  if (resultados.length === 0) {
    contenedorResultados.innerHTML =
      '<p class="sin-resultados">No se encontraron resultados. Prueba con "CNC" o "precisión".</p>';
    return;
  }

  resultados.forEach((resultado) => {
    const elemento = document.createElement("div");
    elemento.className = "resultado";
    elemento.innerHTML =
      "<strong>" + resultado.titulo + "</strong>" +
      "<span>" + resultado.descripcion + "</span>";
    contenedorResultados.appendChild(elemento);
  });
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const resultados = buscarContenido(entrada.value);
  mostrarResultados(resultados);
});
