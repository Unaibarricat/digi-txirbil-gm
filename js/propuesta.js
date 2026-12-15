// Calcula el tiempo de recuperación de una inversión.
const botonCalcular = document.getElementById("calcular-retorno");
const resultadoRetorno = document.getElementById("resultado-retorno");

function formatoEuros(numero) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2
  }).format(numero);
}

if (botonCalcular) {
  botonCalcular.addEventListener("click", () => {
    const inversion = Number(document.getElementById("inversion").value);
    const ahorro = Number(document.getElementById("ahorro").value);

    if (inversion <= 0 || ahorro <= 0) {
      resultadoRetorno.textContent = "Introduce una inversión y un ahorro mensual mayores que cero.";
      return;
    }

    const meses = inversion / ahorro;
    resultadoRetorno.textContent =
      "La inversión de " + formatoEuros(inversion) +
      " se recuperaría en " + new Intl.NumberFormat("es-ES", {
        maximumFractionDigits: 1
      }).format(meses) + " meses con un ahorro de " +
      formatoEuros(ahorro) + " al mes.";
  });
}
