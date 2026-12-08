// Información de los vehículos

const vehiculos = {
    COM: {
        prefijo: 'Compacto',
        modelos: [
            'KIA PICANTO, Año 2016',
            'FORD FIESTA ST, Año 2015',
            'PEUGEOT 308, Año 2018'
        ]
    },

    MED: {
        prefijo: 'Mediano',
        modelos: [
            'HONDA CITY CAR, Año 2017',
            'MERCEDES SLS, Año 2015',
            'FORD FIESTA ST, Año 2016'
        ]
    },

    '4WD': {
        prefijo: 'TodoTerreno',
        modelos: [
            'TOYOTA FJ CRUISER, Año 2016',
            'TOYOTA Prado, Año 2018',
            'NISSAN JUKE, Año 2017'
        ]
    },

    FAM: {
        prefijo: 'Familiar',
        modelos: [
            'TOYOTA SIENNA, Año 2018',
            'DODGE GRAND CARAVANE, Año 2015',
            'HYUNDAI ELANTRA, Año 2016'
        ]
    }
};


// Obtener la categoría seleccionada

function obtenerCategoria() {
    const selector = document.getElementById('tipoVehiculo');
    const codigo = selector.options[selector.selectedIndex].id;

    return vehiculos[codigo];
}


// Obtener la ruta de la imagen

function obtenerRuta(categoria, numero) {
    return 'images/' + categoria.prefijo + numero + '.png';
}


// Mostrar las tres imágenes de la categoría

function mostrarTodo() {
    const categoria = obtenerCategoria();

    for (let numero = 1; numero <= 3; numero++) {
        const imagen = document.getElementById('img' + numero);

        imagen.src = obtenerRuta(categoria, numero);
        imagen.alt = categoria.modelos[numero - 1];
    }

    mostrarImagen(1);
}


// Mostrar la imagen principal y su descripción

function mostrarImagen(numero) {
    const categoria = obtenerCategoria();

    const imagen = document.getElementById('imgVista');
    const descripcion = document.getElementById('infTCar');

    imagen.src = obtenerRuta(categoria, numero);
    imagen.alt = categoria.modelos[numero - 1];

    descripcion.textContent = categoria.modelos[numero - 1];
}