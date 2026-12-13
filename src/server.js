const express = require("express");
const path = require("node:path");
const rutasPeliculas = require("./rutas/peliculas");
const { rutasSalas, rutasFunciones } = require("./rutas/programacion");

const rutasReservaciones = require("./rutas/reservaciones");

const {router: rutasUsuarios, escrituraAdmin} = require("./rutas/usuarios");
const app = express();
const PORT = process.env.PORT || 3000;

// Permite recibir información JSON.
app.use(express.json({limit:"32kb"}));
// No aceptar escrituras iniciadas por páginas de otros orígenes.
app.use("/api", (req,res,next)=>{
    if (!["GET","HEAD","OPTIONS"].includes(req.method) && req.get("Sec-Fetch-Site") && req.get("Sec-Fetch-Site")!=="same-origin" && req.get("Sec-Fetch-Site")!=="none") return res.status(403).json({mensaje:"Origen no autorizado."});
    next();
});
app.use("/api/usuarios", rutasUsuarios);

// Ruta de prueba de CinePass.
app.get("/api/salud", (req, res) => {
    res.status(200).json({
        proyecto: "CinePass",
        estado: "Funcionando",
        mensaje: "Servidor conectado correctamente"
    });
});

// API REST de películas.
app.use("/api/peliculas", escrituraAdmin, rutasPeliculas);
app.use("/api/salas", escrituraAdmin, rutasSalas);
app.use("/api/funciones", escrituraAdmin, rutasFunciones);
app.use("/api/reservaciones", rutasReservaciones);

// Los recursos de API desconocidos también responden en JSON.
app.use("/api", (req, res) => {
    res.status(404).json({ mensaje: "Ruta de API no encontrada." });
});

// Carpeta de archivos públicos.
app.use(express.static(path.join(__dirname, "../public")));

// Respuesta JSON para errores de la API, incluido JSON mal formado.
app.use((err, req, res, next) => {
    if (!req.path.startsWith("/api/") && req.path !== "/api") return next(err);
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ mensaje: "El cuerpo no contiene JSON válido." });
    }
    const codigo = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (codigo === 500) console.error(err);
    res.status(codigo).json({ mensaje: codigo === 500 ? "Error interno del servidor." : "Solicitud no válida." });
});

// Iniciar servidor cuando se ejecuta directamente (npm start).
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`CinePass funcionando en http://localhost:${PORT}`);
        const correo = (process.env.CINEPASS_ADMIN_EMAIL || "admin@cinepass.test").trim().toLowerCase();
        const pass = process.env.CINEPASS_ADMIN_PASSWORD || "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || correo.length > 254 || pass.length < 8 || pass.length > 128) {
            console.warn("Administración no configurada: revisa el correo y la contraseña (8 a 128 caracteres) antes de iniciar Express.");
        } else {
            console.log(`Acceso administrativo configurado: ${correo}`);
        }
    });
}

module.exports = app;
