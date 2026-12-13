const {conDatos}=require('../almacenamiento/ruta');
const express = require('express');
const peliculas = require('../datos/peliculas');
const router = express.Router();
const { funciones, conflicto } = require('../datos/programacion');
// La baja se protege por sus relaciones actuales, no por ser una película inicial.

const clasificaciones = ['AA', 'A', 'B', 'B15', 'C', 'D'];
const estados = ['En cartelera', 'Próximamente'];

function normalizar(texto) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().trim().replace(/\s+/g, ' ');
}

function validar(datos) {
    const errores = [];
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return ['Se requiere un objeto JSON.'];
    }
    if (typeof datos.nombre !== 'string' || !datos.nombre.trim() || datos.nombre.trim().length > 120) {
        errores.push('El nombre debe contener entre 1 y 120 caracteres.');
    }
    if (typeof datos.genero !== 'string' || !datos.genero.trim() || datos.genero.trim().length > 80) {
        errores.push('El género debe contener entre 1 y 80 caracteres.');
    }
    if (!Number.isInteger(datos.duracion) || datos.duracion < 1 || datos.duracion > 600) {
        errores.push('La duración debe ser un número entero entre 1 y 600 minutos.');
    }
    if (!clasificaciones.includes(datos.clasificacion)) {
        errores.push('Clasificación no válida.');
    }
    if (typeof datos.precioBoleto !== 'number' || !Number.isFinite(datos.precioBoleto) || datos.precioBoleto <= 0 || datos.precioBoleto > 10000 || Math.abs(datos.precioBoleto * 100 - Math.round(datos.precioBoleto * 100)) > 1e-7) {
        errores.push('El precio debe ser mayor que cero, hasta 10000 MXN, con máximo dos decimales.');
    }
    if (datos.estado !== undefined && !estados.includes(datos.estado)) {
        errores.push('Estado no válido.');
    }
    if (datos.sinopsis !== undefined && (typeof datos.sinopsis !== 'string' || datos.sinopsis.length > 2000)) {
        errores.push('La sinopsis debe ser texto de hasta 2000 caracteres.');
    }
    if (datos.estreno !== undefined && datos.estreno !== null) {
        const fecha = typeof datos.estreno === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(datos.estreno)
            ? new Date(datos.estreno + 'T00:00:00Z') : new Date(NaN);
        if (isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== datos.estreno) {
            errores.push('El estreno debe ser una fecha válida (AAAA-MM-DD) o null.');
        }
    }
    if (datos.destacada !== undefined && typeof datos.destacada !== 'boolean') {
        errores.push('El campo destacada debe ser verdadero o falso.');
    }
    for(const clave of ['cartel','trailer']) {
        if(datos[clave]===undefined || datos[clave]==='') continue;
        try { const u=new URL(datos[clave]); if(typeof datos[clave]!=='string'||datos[clave].length>2048||u.protocol!=='https:'||u.username||u.password) throw new Error(); }
        catch (_) { errores.push('El campo '+clave+' debe ser una URL HTTPS válida o estar vacío.'); }
    }
    return errores;
}

// Seleccionamos únicamente los campos editables; nunca se cambia el ID.
function campos(datos) {
    const resultado = {
        nombre: datos.nombre.trim(), genero: datos.genero.trim(),
        duracion: datos.duracion, clasificacion: datos.clasificacion,
        precioBoleto: datos.precioBoleto
    };
    for (const clave of ['estado', 'estreno', 'destacada', 'cartel', 'trailer']) {
        if (datos[clave] !== undefined) resultado[clave] = datos[clave];
    }
    if (datos.sinopsis !== undefined) resultado.sinopsis = datos.sinopsis.trim();
    return resultado;
}

function existeNombre(nombre, idExcluido) {
    return peliculas.some(p => p.id !== idExcluido && normalizar(p.nombre) === normalizar(nombre));
}

function generarId(nombre) {
    const base = normalizar(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pelicula';
    let id = base;
    let numero = 2;
    while (peliculas.some(p => p.id === id)) id = `${base}-${numero++}`;
    return id;
}

// GET: consulta del catálogo completo.
router.get('/', conDatos((req, res) => res.status(200).json(peliculas)));

// GET: consulta por identificador.
router.get('/:id', conDatos((req, res) => {
    const pelicula = peliculas.find(p => p.id === req.params.id);
    if (!pelicula) return res.status(404).json({ mensaje: 'Película no encontrada.' });
    res.status(200).json(pelicula);
}));

// POST: alta de una película.
router.post('/', conDatos((req, res) => {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ mensaje: 'Datos no válidos.', errores });
    if (existeNombre(req.body.nombre)) return res.status(409).json({ mensaje: 'Ya existe una película con ese nombre.' });
    const pelicula = {
        id: generarId(req.body.nombre), estado: 'En cartelera', estreno: null,
        sinopsis: '', destacada: false, cartel: '', trailer: '', posterClase: 'poster-uno',
        simbolo: '✦', lema: 'CINEPASS', ...campos(req.body)
    };
    peliculas.push(pelicula);
    res.location(`/api/peliculas/${pelicula.id}`).status(201).json(pelicula);
}));

// PUT: actualización de campos básicos; conserva los metadatos del catálogo.
router.put('/:id', conDatos((req, res) => {
    const indice = peliculas.findIndex(p => p.id === req.params.id);
    if (indice === -1) return res.status(404).json({ mensaje: 'Película no encontrada.' });
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ mensaje: 'Datos no válidos.', errores });
    if (existeNombre(req.body.nombre, req.params.id)) return res.status(409).json({ mensaje: 'Ya existe una película con ese nombre.' });
    const anterior = peliculas[indice];
    const actualizada = { ...anterior, ...campos(req.body) };
    if (actualizada.cartel !== anterior.cartel || actualizada.trailer !== anterior.trailer) delete actualizada.fuente;
    if (actualizada.duracion !== anterior.duracion && funciones.some(f => f.peliculaId === anterior.id && conflicto(f, actualizada.duracion, f.id, actualizada))) return res.status(409).json({mensaje:'La nueva duración cruza funciones programadas.'});
    if (actualizada.estado === 'Próximamente' && funciones.some(f => f.peliculaId === anterior.id)) return res.status(409).json({mensaje:'Retira las funciones programadas antes de cambiar el estado.'});
    if (actualizada.genero !== anterior.genero) delete actualizada.generoDetalle;
    peliculas[indice] = actualizada;
    res.status(200).json(actualizada);
}));

// DELETE: baja en memoria. Las películas iniciales están protegidas hasta migrar funciones y reservas.
router.delete('/:id', conDatos((req, res) => {
    const indice = peliculas.findIndex(p => p.id === req.params.id);
    if (indice === -1) return res.status(404).json({ mensaje: 'Película no encontrada.' });
    if (funciones.some(f => f.peliculaId === req.params.id)) return res.status(409).json({mensaje: "La película tiene funciones asignadas."});
    peliculas.splice(indice, 1);
    res.status(200).json({ mensaje: 'Película eliminada.', id: req.params.id });
}));

module.exports = router;
