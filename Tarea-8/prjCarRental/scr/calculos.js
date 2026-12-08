// ========== Elementos del formulario ==========

const formulario = document.querySelector('.search');
const campos = formulario.elements;

const botonCalcular = document.getElementById('btnCalcular');
const botonGuardar = document.getElementById('btnGuardar');

const CLAVE_COTIZACION = 'cotizacionBestCarRental';
const MILISEGUNDOS_DIA = 86400000;

let cotizacionActual = null;


// ========== Información de los seguros ==========

const seguros = {
    PBO: 'Cubre daños al vehículo rentado y daños a vehículos terceros involucrados en un accidente de tránsito.',

    PED: 'Cubre la Protección Básica Obligatoria (PBO) más daños a propiedades de terceros, incendio e inundaciones.',

    PGM: 'Cubre la Protección Extendida de Daños (PED) más gastos médicos para los ocupantes del vehículo.'
};


// Mostrar la información del seguro seleccionado
function mostrarSeguro() {
    const opcion = campos.seguro.selectedOptions[0];

    alert(
        opcion.text + '\n' +
        seguros[opcion.id] +
        '\nCosto de alquiler diario: $' +
        Number(opcion.value).toFixed(2) +
        ' por día.'
    );
}


// ========== Datos del formulario ==========

function obtenerDatos() {
    return {
        fechaRetiro: campos.fechaRetiro.value,
        fechadevolucion: campos.fechadevolucion.value,
        nacionalidad: campos.nacionalidad.value,
        tipoVehiculo: campos.tipoVehiculo.value,
        seguro: campos.seguro.value
    };
}


// ========== Cálculo de días ==========

function calcularDias(retiro, devolucion) {
    const diferencia = Date.parse(devolucion) - Date.parse(retiro);

    return diferencia / MILISEGUNDOS_DIA;
}


// ========== Descuento por días ==========

function obtenerDescuentoDias(dias) {
    if (dias >= 120) {
        return 0.25;
    }

    if (dias > 30) {
        return 0.15;
    }

    return 0;
}


// ========== Mostrar resultados ==========

function mostrarResultados(cotizacion) {
    campos.dias.value = cotizacion.dias;

    campos.td.value = cotizacion.td.toFixed(2);

    campos.totalPagar.value = cotizacion.totalPagar.toFixed(2);
}


// Limpiar los resultados anteriores
function limpiarResultados() {
    cotizacionActual = null;

    campos.dias.value = '';
    campos.td.value = '';
    campos.totalPagar.value = '';

    botonGuardar.disabled = true;
}


// ========== Calcular cotización ==========

async function calcularCotizacion() {
    limpiarResultados();

    const datos = obtenerDatos();

    const dias = calcularDias(
        datos.fechaRetiro,
        datos.fechadevolucion
    );

    // Validar la cantidad de días
    if (!Number.isFinite(dias) || dias < 3 || dias > 365) {
        alert('Los días de alquiler deben estar entre 3 y 365.');
        return;
    }

    // Validar la nacionalidad
    if (!datos.nacionalidad) {
        alert('Seleccione una nacionalidad válida.');
        return;
    }

    botonCalcular.disabled = true;

    try {
        // Obtener el descuento regional
        const descuentoRegional =
            await obtenerDescuentoRegional(datos.nacionalidad);

        // Evitar utilizar datos anteriores si cambia el formulario
        if (JSON.stringify(datos) !== JSON.stringify(obtenerDatos())) {
            return;
        }

        // Sumar el precio del vehículo y del seguro
        const tarifaBase =
            Number(datos.tipoVehiculo) + Number(datos.seguro);

        // Calcular tarifa diaria con descuento
        const td = tarifaBase * (1 - obtenerDescuentoDias(dias));

        // Calcular el total con descuento regional
        const totalPagar = td * dias * (1 - descuentoRegional);

        // Guardar temporalmente los resultados
        cotizacionActual = {
            ...datos,
            dias,
            td,
            totalPagar
        };

        mostrarResultados(cotizacionActual);

        botonGuardar.disabled = false;

    } catch (error) {
        alert('No se pudo calcular la cotización. ' + error.message);

    } finally {
        botonCalcular.disabled = false;
    }
}


// ========== Guardar cotización ==========

function guardarCotizacion() {
    if (!cotizacionActual) {
        return;
    }

    try {
        localStorage.setItem(
            CLAVE_COTIZACION,
            JSON.stringify(cotizacionActual)
        );

        alert('Cotización guardada correctamente.');

    } catch (error) {
        alert('No se pudo guardar la cotización.');
    }
}


// ========== Recuperar cotización ==========

async function iniciarFormulario() {
    botonCalcular.disabled = true;
    botonGuardar.disabled = true;

    let guardada = null;

    try {
        guardada = JSON.parse(
            localStorage.getItem(CLAVE_COTIZACION)
        );

        if (guardada) {
            const nombresCampos = [
                'fechaRetiro',
                'fechadevolucion',
                'tipoVehiculo',
                'seguro'
            ];

            for (const nombre of nombresCampos) {
                campos[nombre].value = guardada[nombre];
            }

            mostrarResultados(guardada);
        }

    } catch (error) {
        guardada = null;
        limpiarResultados();
    }

    try {
        // Cargar los países y recuperar la nacionalidad
        await cargarPaises(guardada?.nacionalidad);

        if (guardada && JSON.stringify(obtenerDatos()) === JSON.stringify({
            fechaRetiro: guardada.fechaRetiro,
            fechadevolucion: guardada.fechadevolucion,
            nacionalidad: guardada.nacionalidad,
            tipoVehiculo: guardada.tipoVehiculo,
            seguro: guardada.seguro
        })) {
            cotizacionActual = guardada;
            botonGuardar.disabled = false;

        } else {
            limpiarResultados();
        }

        botonCalcular.disabled = false;

    } catch (error) {
        alert('No se pudieron cargar los países. Revise la conexión y recargue la página.');
    }
}


// ========== Eventos del formulario ==========

formulario.addEventListener('submit', evento => {
    evento.preventDefault();
});

formulario.addEventListener('change', limpiarResultados);

document.getElementById('lblSeguro')
    .addEventListener('click', mostrarSeguro);

botonCalcular.addEventListener('click', calcularCotizacion);

botonGuardar.addEventListener('click', guardarCotizacion);


// ========== Inicialización ==========

iniciarFormulario();