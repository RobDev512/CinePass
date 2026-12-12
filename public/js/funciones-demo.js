/* Fuente de funciones de Detalle. Reutiliza los IDs y fechas de Iván para
   Sombras; el resto son ejemplos para la fase visual, sin reservaciones reales.
   En v0.6.0 Asientos podrá consultar porId; posteriormente se sustituirá por fetch. */
(function () {
  'use strict';
  const catalogo = window.CinePassCatalogo;
  const reserva = window.CinePassReserva;
  function fechaRelativa(dias) {
    const f = new Date();
    f.setHours(12,0,0,0);
    f.setDate(f.getDate()+dias);
    return [f.getFullYear(),String(f.getMonth()+1).padStart(2,'0'),String(f.getDate()).padStart(2,'0')].join('-');
  }
  const hoy = fechaRelativa(0);
  const funciones = Object.values(reserva.FUNCIONES).filter(f => f.fechaISO >= hoy).map(f => Object.freeze({...f}));
  catalogo.peliculas.filter(p => p.id !== 'sombras').forEach(p => {
    for (let dia = 1; dia <= 3; dia++) {
      const fechaISO = fechaRelativa(dia);
      // Horarios y salas del diseño original de Lance (DEMO).
      [['17:10','Sala 3'],['19:30','Sala 5'],['23:10','Sala 1']].forEach(([hora,sala],i) => {
        funciones.push(Object.freeze({id:`detalle-${p.id}-${fechaISO}-${i+1}`,peliculaId:p.id,fechaISO,hora,sala}));
      });
    }
  });
  const porId = Object.freeze(Object.fromEntries(funciones.map(f => [f.id,f])));
  function listar(peliculaId) {
    return funciones.filter(f => f.peliculaId === peliculaId).sort((a,b) => (a.fechaISO+a.hora).localeCompare(b.fechaISO+b.hora));
  }
  window.CinePassFuncionesDemo = Object.freeze({listar,porId});
})();
