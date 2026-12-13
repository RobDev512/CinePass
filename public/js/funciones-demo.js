/* Única fuente de funciones DEMO para Detalle, Asientos y reservas de Iván.
   En GitHub Pages usa datos estáticos. En Express consulta /api/funciones. Los IDs históricos de Sombras se conservan. */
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
  // En Pages permanece la vista estática; Express utiliza su propia programación.
  window.CinePassFuncionesLista=(async()=>{
    if(location.protocol==='file:'||location.hostname.endsWith('.github.io'))return window.CinePassFuncionesDemo;
    try{
      const respuesta=await fetch('/api/funciones',{cache:'no-store',headers:{Accept:'application/json'}});
      if(!respuesta.ok)throw new Error('HTTP '+respuesta.status);
      const datos=await respuesta.json();
      if(!Array.isArray(datos)||datos.some(f=>!f||typeof f.id!=='string'||typeof f.peliculaId!=='string'||typeof f.fechaISO!=='string'||typeof f.hora!=='string'||typeof f.sala!=='string'))throw new Error('Programación no válida');
      datos.forEach(Object.freeze);
      const indice=Object.freeze(Object.fromEntries(datos.map(f=>[f.id,f])));
      const vigenteAPI=f=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mazatlan',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return !!f && f.fechaISO+'T'+f.hora>`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;};
      return window.CinePassFuncionesDemo=Object.freeze({porId:indice,vigente:vigenteAPI,listar:id=>datos.filter(f=>f.peliculaId===id&&vigenteAPI(f)).sort((a,b)=>(a.fechaISO+a.hora).localeCompare(b.fechaISO+b.hora))});
    }catch(error){console.error('CinePass: no se pudo consultar la programación.',error);window.CinePassFuncionesDemo=null;return null;}
  })();
})();
