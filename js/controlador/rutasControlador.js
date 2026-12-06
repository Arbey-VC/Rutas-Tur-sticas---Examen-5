app.controller('RutasControlador', function($scope, RutasServicio) {
    $scope.ciudades = [];
    $scope.tipos = [];
    $scope.rutas = [];
    $scope.paradas = [];

    $scope.ciudadSeleccionada = null;
    $scope.rutaSeleccionada = null;

    $scope.mostrandoFormRuta = false;
    $scope.rutaForm = {};

    $scope.mostrandoFormParada = false;
    $scope.paradaForm = {};

    var mapa = L.map('mapaRuta').setView([4.7110, -74.0721], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapa);
    var capaMarcadores = L.layerGroup().addTo(mapa);

    function inicializar() {
        RutasServicio.listarCiudades().then(function(resp) {
            $scope.ciudades = resp.data;
            if ($scope.ciudades.length > 0) {
                $scope.seleccionarCiudad($scope.ciudades[0]);
            }
        });

        RutasServicio.listarTipos().then(function(resp) {
            $scope.tipos = resp.data;
        });
    }

    $scope.seleccionarCiudad = function(ciudad) {
        $scope.ciudadSeleccionada = ciudad;
        $scope.rutaSeleccionada = null;
        $scope.paradas = [];
        $scope.cancelarFormRuta();
        $scope.cancelarFormParada();
        limpiarMapa();

        if (ciudad.latitud && ciudad.longitud) {
            mapa.setView([ciudad.latitud, ciudad.longitud], 12);
        }

        cargarRutas(ciudad.id);
    };

    function cargarRutas(idCiudad) {
        RutasServicio.listarRutasPorCiudad(idCiudad).then(function(resp) {
            $scope.rutas = resp.data;
            if ($scope.rutas.length > 0) {
                $scope.seleccionarRuta($scope.rutas[0]);
            }
        });
    }

    $scope.abrirFormRuta = function() {
        $scope.rutaForm = { id: 0, nombre: '', tipoId: null, descripcion: '' };
        $scope.mostrandoFormRuta = true;
    };

    $scope.editarRuta = function(ruta) {
        $scope.rutaForm = {
            id: ruta.id,
            nombre: ruta.nombre,
            tipoId: ruta.tipo ? ruta.tipo.id : null,
            descripcion: ruta.descripcion
        };
        $scope.mostrandoFormRuta = true;
    };

    $scope.cancelarFormRuta = function() {
        $scope.mostrandoFormRuta = false;
        $scope.rutaForm = {};
    };

    $scope.guardarRuta = function() {
        var tipoObj = $scope.tipos.find(function(t) { return t.id === $scope.rutaForm.tipoId; });
        var payload = {
            id: $scope.rutaForm.id || 0,
            nombre: $scope.rutaForm.nombre,
            ciudad: $scope.ciudadSeleccionada,
            tipo: tipoObj,
            descripcion: $scope.rutaForm.descripcion || ''
        };

        var peticion = payload.id > 0 
            ? RutasServicio.actualizarRuta(payload) 
            : RutasServicio.agregarRuta(payload);

        peticion.then(function() {
            $scope.cancelarFormRuta();
            cargarRutas($scope.ciudadSeleccionada.id);
        }, function(err) {
            alert('Error al guardar la ruta. Verifica que el nombre no esté repetido.');
            console.error(err);
        });
    };

    $scope.eliminarRuta = function(ruta) {
        if (confirm('¿Seguro que deseas eliminar la ruta "' + ruta.nombre + '"?')) {
            RutasServicio.eliminarRuta(ruta.id).then(function() {
                if ($scope.rutaSeleccionada && $scope.rutaSeleccionada.id === ruta.id) {
                    $scope.rutaSeleccionada = null;
                    $scope.paradas = [];
                    limpiarMapa();
                }
                cargarRutas($scope.ciudadSeleccionada.id);
            }, function(err) {
                alert('No se puede eliminar la ruta (verifica que no tenga paradas asociadas).');
                console.error(err);
            });
        }
    };

    $scope.seleccionarRuta = function(ruta) {
        $scope.rutaSeleccionada = ruta;
        $scope.cancelarFormParada();
        cargarParadas(ruta.id);
    };

    function cargarParadas(idRuta) {
        RutasServicio.listarParadasPorRuta(idRuta).then(function(resp) {
            $scope.paradas = resp.data;
            actualizarMapa($scope.paradas);
        });
    }

    $scope.abrirFormParada = function() {
        var siguienteOrden = $scope.paradas.length + 1;
        $scope.paradaForm = {
            id: 0,
            orden: siguienteOrden,
            nombre: '',
            latitud: null,
            longitud: null,
            tiempo: 15,
            descripcion: ''
        };
        $scope.mostrandoFormParada = true;
    };

    $scope.editarParada = function(parada) {
        $scope.paradaForm = {
            id: parada.id,
            orden: parada.orden,
            nombre: parada.nombre,
            latitud: parada.latitud,
            longitud: parada.longitud,
            tiempo: parada.tiempo,
            descripcion: parada.descripcion
        };
        $scope.mostrandoFormParada = true;
    };

    $scope.cancelarFormParada = function() {
        $scope.mostrandoFormParada = false;
        $scope.paradaForm = {};
    };

    $scope.guardarParada = function() {
        var payload = {
            id: $scope.paradaForm.id || 0,
            orden: parseInt($scope.paradaForm.orden),
            nombre: $scope.paradaForm.nombre,
            ruta: $scope.rutaSeleccionada,
            latitud: parseFloat($scope.paradaForm.latitud),
            longitud: parseFloat($scope.paradaForm.longitud),
            tiempo: $scope.paradaForm.tiempo ? parseInt($scope.paradaForm.tiempo) : null,
            descripcion: $scope.paradaForm.descripcion || ''
        };

        var peticion = payload.id > 0 
            ? RutasServicio.actualizarParada(payload) 
            : RutasServicio.agregarParada(payload);

        peticion.then(function() {
            $scope.cancelarFormParada();
            cargarParadas($scope.rutaSeleccionada.id);
        }, function(err) {
            alert('Error al guardar la parada. Revisa los datos ingresados.');
            console.error(err);
        });
    };

    $scope.eliminarParada = function(parada) {
        if (confirm('¿Eliminar la parada "' + parada.nombre + '"?')) {
            RutasServicio.eliminarParada(parada.id).then(function() {
                cargarParadas($scope.rutaSeleccionada.id);
            });
        }
    };

    function limpiarMapa() {
        capaMarcadores.clearLayers();
    }

    function actualizarMapa(paradas) {
        limpiarMapa();
        if (!paradas || paradas.length === 0) return;

        var ordenadas = angular.copy(paradas).sort(function(a, b) { return a.orden - b.orden; });
        var puntos = [];

        ordenadas.forEach(function(p) {
            if (p.latitud != null && p.longitud != null) {
                var coord = [p.latitud, p.longitud];
                puntos.push(coord);
                L.marker(coord)
                    .bindPopup('<b>' + p.orden + '. ' + p.nombre + '</b><br>' + (p.descripcion || ''))
                    .addTo(capaMarcadores);
            }
        });

        if (puntos.length > 1) {
            L.polyline(puntos, { color: '#0d6efd', weight: 4 }).addTo(capaMarcadores);
        }

        if (puntos.length > 0) {
            var bounds = L.latLngBounds(puntos);
            mapa.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
        }
    }

    inicializar();
});