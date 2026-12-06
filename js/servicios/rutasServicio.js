app.service('RutasServicio', function($http) {
    var baseUrl = 'http://localhost:8080/api';

    this.listarCiudades = function() {
        return $http.get(baseUrl + '/ciudades/');
    };

    this.listarTipos = function() {
        return $http.get(baseUrl + '/tipos/');
    };

    this.listarRutasPorCiudad = function(idCiudad) {
        return $http.get(baseUrl + '/rutas/ciudad/' + idCiudad);
    };

    this.agregarRuta = function(ruta) {
        return $http.post(baseUrl + '/rutas/', ruta);
    };

    this.actualizarRuta = function(ruta) {
        return $http.put(baseUrl + '/rutas/', ruta);
    };

    this.eliminarRuta = function(id) {
        return $http.delete(baseUrl + '/rutas/' + id);
    };

    this.listarParadasPorRuta = function(idRuta) {
        return $http.get(baseUrl + '/paradas/ruta/' + idRuta);
    };

    this.agregarParada = function(parada) {
        return $http.post(baseUrl + '/paradas/', parada);
    };

    this.actualizarParada = function(parada) {
        return $http.put(baseUrl + '/paradas/', parada);
    };

    this.eliminarParada = function(id) {
        return $http.delete(baseUrl + '/paradas/' + id);
    };
});