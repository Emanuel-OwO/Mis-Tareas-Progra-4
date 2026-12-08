// Dirección de la API
const URL_PAISES = 'https://countries.dev';

// Consultar información de la API
async function consultarAPI(ruta) {
    const respuesta = await fetch(URL_PAISES + ruta);

    if (!respuesta.ok) {
        throw new Error('Error HTTP: ' + respuesta.status);
    }

    return await respuesta.json();
}

// Cargar las nacionalidades
async function cargarPaises(codigoGuardado = 'CRI') {
    const nacionalidad = document.getElementById('nacionalidad');

    try {
        const paises = await consultarAPI(
            '/countries?fields=name,alpha2Code,alpha3Code,region'
        );

        const nombres = new Intl.DisplayNames(['es'], {
            type: 'region'
        });

        // Preparar los nombres en español
        const opciones = paises.map(pais => ({
            codigo: pais.alpha3Code,
            nombre: nombres.of(pais.alpha2Code)
        }));

        // Ordenar alfabéticamente
        opciones.sort((a, b) =>
            a.nombre.localeCompare(b.nombre, 'es')
        );

        nacionalidad.innerHTML = '';

        // Agregar los países al selector
        for (const pais of opciones) {
            nacionalidad.add(
                new Option(pais.nombre, pais.codigo)
            );
        }

        // Seleccionar Costa Rica
        nacionalidad.value = codigoGuardado;

        console.log('Países cargados:', paises.length);

    } catch (error) {
        console.error('Error al cargar nacionalidades:', error);
        throw error;
    }
}

// Obtener descuento según la región
async function obtenerDescuentoRegional(codigo) {
    const pais = await consultarAPI('/alpha/' + codigo);

    const region = pais.region;

    if (region === 'Americas' || region === 'Europe') {
        return 0.10;
    }

    if (region === 'Africa') {
        return 0.05;
    }

    return 0;
}