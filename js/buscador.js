// Buscador sencillo de la portada.
const buscador = document.getElementById("formulario-busqueda");
const textoBuscado = document.getElementById("texto-busqueda");
const resultados = document.getElementById("resultados");

const paginas = [
  { nombre: "La nube en TXIRBIL", texto: "nube cloud iaas paas saas servicios", enlace: "nube.html" },
  { nombre: "Partes de trabajo", texto: "parte formulario tablet qr operario", enlace: "partes.html" },
  { nombre: "Máquinas conectadas", texto: "iot sensores tc-02 cm-02 vibración temperatura", enlace: "maquina-conectada.html" },
  { nombre: "Tecnologías habilitadoras", texto: "industria 4.0 robot inteligencia artificial", enlace: "tecnologias.html" },
  { nombre: "Propuesta de digitalización", texto: "compra presupuesto inversión prioridad", enlace: "propuesta.html" },
  { nombre: "Parque de maquinaria", texto: "máquinas torno centro mecanizado", enlace: "parque-empresa.html" }
];

if (buscador) {
  buscador.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const consulta = textoBuscado.value.trim().toLowerCase();
    resultados.innerHTML = "";

    if (!consulta) {
      resultados.innerHTML = '<p class="mensaje error visible">Escribe una palabra para buscar.</p>';
      return;
    }

    const coincidencias = paginas.filter((pagina) =>
      (pagina.nombre + " " + pagina.texto).toLowerCase().includes(consulta)
    );

    if (coincidencias.length === 0) {
      resultados.innerHTML = '<p class="mensaje error visible">No se ha encontrado esa sección.</p>';
      return;
    }

    coincidencias.forEach((pagina) => {
      const enlace = document.createElement("a");
      enlace.href = pagina.enlace;
      enlace.className = "boton";
      enlace.textContent = pagina.nombre;
      resultados.appendChild(enlace);
    });
  });
}
