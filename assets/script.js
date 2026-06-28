const precio = 400000;

let cantidad = 0;

const cantidadHTML = document.querySelector("#cantidad");
const totalHTML = document.querySelector("#total");

function actualizar() {
    cantidadHTML.innerHTML = cantidad;
    totalHTML.innerHTML = precio * cantidad;
}

function sumar() {
    cantidad++;
    actualizar();
}

function restar() {
    if (cantidad > 0) {
        cantidad--;
        actualizar();
    }
}

actualizar();