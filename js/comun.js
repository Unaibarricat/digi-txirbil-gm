// Controla el menú de hamburguesa en móvil.
const botonMenu = document.getElementById("boton-menu");
const menu = document.getElementById("menu-principal");

if (botonMenu && menu) {
  botonMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
    document.body.classList.toggle("menu-abierto", abierto);
  });

  menu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      menu.classList.remove("abierto");
      botonMenu.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-abierto");
    });
  });
}
