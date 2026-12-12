/* Única fuente de funciones DEMO para Detalle, Asientos y reservas de Iván.
   No consulta servidor. Los IDs históricos de Sombras se conservan. */
(function () {
  'use strict';
  // Los horarios DEMO pertenecen solamente al catálogo original.
  const catalogo = window.CinePassCatalogoDemo || window.CinePassCatalogo;
  function fechaRelativa(dias) {
    const f = new Date(); f.setHours(12,0,0,0); f.setDate(f.getDate()+dias);
    return [f.getFullYear(),String(f.getMonth()+1).padStart(2,'0'),String(f.getDate()).padStart(2,'0')].join('-');
  }
  const funciones = [
    {id:'demo-01',peliculaId:'sombras',fechaISO:fechaRelativa(2),hora:'19:30',sala:'Sala 3'},
    {id:'demo-02',peliculaId:'sombras',fechaISO:fechaRelativa(6),hora:'17:10',sala:'Sala 3'},
    {id:'demo-00',peliculaId:'sombras',fechaISO:fechaRelativa(-4),hora:'20:00',sala:'Sala 1'}
  ];
  const salas = {'orbita-9':'Sala 2','ruta-salvaje':'Sala 4','ultima-toma':'Sala 6','codigo-eclipse':'Sala 7'};
  catalogo.peliculas.filter(p => p.id !== 'sombras').forEach(p => {
    for (let dia=1;dia<=3;dia++) {
      const fechaISO=fechaRelativa(dia);
      // Horarios de Lance; salas ficticias diferenciadas para evitar superposición.
      [['17:10','Sala 3'],['19:30','Sala 5'],['23:10','Sala 1']].forEach(([hora,sala],i)=>{
        funciones.push({id:`detalle-${p.id}-${fechaISO}-${i+1}`,peliculaId:p.id,fechaISO,hora,sala:salas[p.id]||sala});
      });
    }
  });
  funciones.forEach(Object.freeze);
  const porId=Object.freeze(Object.fromEntries(funciones.map(f=>[f.id,f])));
  function vigente(f) { return !!f && new Date(f.fechaISO+'T'+f.hora+':00').getTime()>Date.now(); }
  function listar(peliculaId) { return funciones.filter(f=>f.peliculaId===peliculaId&&vigente(f)).sort((a,b)=>(a.fechaISO+a.hora).localeCompare(b.fechaISO+b.hora)); }
  window.CinePassFuncionesDemo=Object.freeze({listar,porId,vigente});
})();
