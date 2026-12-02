const API_URL = "api/motor.php";

const formRegistro = document.getElementById("formRegistro");
const tablaRegistros = document.getElementById("tablaRegistros");
const contadorRegistros = document.getElementById("contadorRegistros");
const tituloFormulario = document.getElementById("tituloFormulario");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");

document.addEventListener("DOMContentLoaded", () => {
    cargarRegistros();

    formRegistro.addEventListener("submit", (e) => {
        e.preventDefault();
        guardarRegistro();
    });

    btnCancelar.addEventListener("click", () => {
        limpiarFormulario();
    });
});

function cargarRegistros() {
    axios.get(API_URL, {
        params: { accion: "listar" }
    })
        .then((respuesta) => {
            const data = respuesta.data;
            tablaRegistros.innerHTML = "";

            if (!data.ok || data.datos.length === 0) {
                contadorRegistros.textContent = "0 mascotas";
                tablaRegistros.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center text-muted">No hay mascotas registradas.</td>
                    </tr>`;
                return;
            }

            contadorRegistros.textContent = `${data.datos.length} mascota(s)`;

            data.datos.forEach((item) => {
                const fila = document.createElement("tr");
                fila.innerHTML = `
                    <td>${item.id}</td>
                    <td class="fw-semibold">${escaparHTML(item.nombre)}</td>
                    <td><span class="badge bg-info text-dark">${escaparHTML(item.especie)}</span></td>
                    <td>${escaparHTML(item.raza)}</td>
                    <td>${item.edad} año(s)</td>
                    <td class="text-center">
                        <button class="btn btn-warning btn-sm me-1" onclick="editarRegistro(${item.id})">Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="eliminarRegistro(${item.id})">Eliminar</button>
                    </td>
                `;
                tablaRegistros.appendChild(fila);
            });
        })
        .catch((error) => {
            console.error("Error al listar con Axios:", error);
            tablaRegistros.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-danger">No se pudo conectar con api/motor.php</td>
                </tr>`;
        });
}

function guardarRegistro() {
    const id = document.getElementById("id").value.trim();
    const accion = id === "" ? "insertar" : "actualizar";
    const datos = new FormData(formRegistro);

    axios.post(`${API_URL}?accion=${accion}`, datos)
        .then((respuesta) => {
            const data = respuesta.data;

            if (data.ok) {
                Swal.fire({
                    icon: "success",
                    title: "¡Listo!",
                    text: data.mensaje,
                    timer: 1600,
                    showConfirmButton: false
                });
                limpiarFormulario();
                cargarRegistros();
            } else {
                Swal.fire("Error", data.mensaje || "No se pudo guardar el registro", "error");
            }
        })
        .catch((error) => {
            console.error("Error al guardar con Axios:", error);
            Swal.fire("Error de conexión", "No se pudo comunicar con el servidor PHP", "error");
        });
}

function editarRegistro(id) {
    axios.get(API_URL, {
        params: {
            accion: "obtener",
            id: id
        }
    })
        .then((respuesta) => {
            const data = respuesta.data;

            if (data.ok && data.dato) {
                document.getElementById("id").value = data.dato.id;
                document.getElementById("nombre").value = data.dato.nombre;
                document.getElementById("especie").value = data.dato.especie;
                document.getElementById("raza").value = data.dato.raza;
                document.getElementById("edad").value = data.dato.edad;

                tituloFormulario.textContent = "Editar Mascota";
                btnGuardar.textContent = "Actualizar";
                btnGuardar.classList.replace("btn-primary", "btn-warning");
                btnCancelar.classList.remove("d-none");
            } else {
                Swal.fire("Error", "No se encontró el registro", "error");
            }
        })
        .catch((error) => {
            console.error("Error al obtener con Axios:", error);
            Swal.fire("Error", "No se pudieron cargar los datos para editar", "error");
        });
}

function eliminarRegistro(id) {
    Swal.fire({
        title: "¿Eliminar mascota?",
        text: "Esta acción no se puede deshacer",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            const datos = new FormData();
            datos.append("id", id);

            axios.post(`${API_URL}?accion=eliminar`, datos)
                .then((respuesta) => {
                    const data = respuesta.data;

                    if (data.ok) {
                        Swal.fire({
                            icon: "success",
                            title: "Eliminado",
                            text: data.mensaje,
                            timer: 1500,
                            showConfirmButton: false
                        });
                        cargarRegistros();
                    } else {
                        Swal.fire("Error", data.mensaje || "No se pudo eliminar", "error");
                    }
                })
                .catch((error) => {
                    console.error("Error al eliminar con Axios:", error);
                    Swal.fire("Error", "Error de conexión al intentar eliminar", "error");
                });
        }
    });
}

function limpiarFormulario() {
    formRegistro.reset();
    document.getElementById("id").value = "";
    tituloFormulario.textContent = "Registrar Mascota";
    btnGuardar.textContent = "Guardar";
    btnGuardar.classList.replace("btn-warning", "btn-primary");
    btnCancelar.classList.add("d-none");
}

function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}