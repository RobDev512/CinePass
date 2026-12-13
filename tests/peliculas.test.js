// Ejecutar desde la raíz: node --test tests/peliculas.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/server');

test('CRUD de películas y respuestas HTTP', async () => {
    process.env.CINEPASS_ADMIN_EMAIL = 'admin@cinepass.test'; process.env.CINEPASS_ADMIN_PASSWORD = 'Prueba-local-123';
    const servidor = app.listen(0, '127.0.0.1');
    try {
        await once(servidor, 'listening');
        const base = `http://127.0.0.1:${servidor.address().port}`;
        const login=await fetch(base+'/api/usuarios/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({correo:'admin@cinepass.test',contrasena:process.env.CINEPASS_ADMIN_PASSWORD})});
        assert.equal(login.status,200);
        const cookie=login.headers.get('set-cookie').split(';')[0];
        async function peticion(metodo, ruta, cuerpo) {
            const opciones = { method: metodo, headers:{Cookie:cookie} };
            if (cuerpo !== undefined) {
                opciones.headers['Content-Type'] = 'application/json';
                opciones.body = JSON.stringify(cuerpo);
            }
            const respuesta = await fetch(base + ruta, opciones);
            return { codigo: respuesta.status, datos: await respuesta.json(), location: respuesta.headers.get('location') };
        }
        const ejemplo = { nombre: 'Prueba CRUD', genero: 'Aventura', duracion: 100, clasificacion: 'B', precioBoleto: 80, estreno: '2026-12-20' };
        assert.equal((await peticion('GET', '/api/salud')).codigo, 200);
        const inicial = await peticion('GET', '/api/peliculas');
        assert.equal(inicial.codigo, 200);
        assert.equal(inicial.datos.length, 6);
        assert.equal((await peticion('GET', '/api/peliculas/sombras')).datos.nombre, 'Sombras del Faro');
        assert.equal((await peticion('DELETE', '/api/peliculas/sombras')).codigo, 409);
        assert.equal((await peticion('GET', '/api/peliculas/no-existe')).codigo, 404);
        assert.equal((await peticion('POST', '/api/peliculas', {})).codigo, 400);
        assert.equal((await peticion('POST', '/api/peliculas', { ...ejemplo, duracion: '100' })).codigo, 400);
        assert.equal((await peticion('POST', '/api/peliculas', { ...ejemplo, estreno: '2026-02-30' })).codigo, 400);
        assert.equal((await peticion('POST', '/api/peliculas', { ...ejemplo, nombre: '  ORBITA 9 ' })).codigo, 409);
        const creada = await peticion('POST', '/api/peliculas', ejemplo);
        assert.equal(creada.codigo, 201);
        assert.equal(creada.datos.id, 'prueba-crud');
        const ruta = '/api/peliculas/' + creada.datos.id;
        assert.equal(creada.location, ruta);
        assert.equal((await peticion('GET', '/api/peliculas')).datos.length, 7);
        assert.equal((await peticion('POST', '/api/peliculas', ejemplo)).codigo, 409);
        const editada = await peticion('PUT', ruta, { ...ejemplo, nombre: 'Prueba editada', duracion: 110, precioBoleto: 85, id: 'otro' });
        assert.equal(editada.codigo, 200);
        assert.equal(editada.datos.id, 'prueba-crud');
        assert.equal((await peticion('GET', ruta)).datos.duracion, 110);
        assert.equal((await peticion('PUT', ruta, { ...ejemplo, nombre: 'Órbita 9' })).codigo, 409);
        assert.equal((await peticion('PUT', ruta, {})).codigo, 400);
        assert.equal((await peticion('DELETE', ruta)).codigo, 200);
        assert.equal((await peticion('GET', ruta)).codigo, 404);
        assert.equal((await peticion('DELETE', ruta)).codigo, 404);
        assert.equal((await peticion('GET', '/api/peliculas')).datos.length, 6);
        assert.equal((await peticion('GET', '/api/desconocida')).codigo, 404);
        const invalido = await fetch(base + '/api/peliculas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
        assert.equal(invalido.status, 400);
        assert.equal((await invalido.json()).mensaje, 'El cuerpo no contiene JSON válido.');
    } finally {
        await new Promise((resolve, reject) => servidor.close(err => err ? reject(err) : resolve()));
    }
});
