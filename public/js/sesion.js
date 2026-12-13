/* Sesión de CinePass. La cookie HttpOnly la gestiona Express. */
(function(){
  'use strict';
  const demo=location.protocol==='file:'||location.hostname.endsWith('.github.io');
  const paginas=['index.html','cartelera.html','detalle-pelicula.html','asientos.html','confirmacion.html','mis-boletos.html','admin.html','demo.html','roadmap.html'];
  function retorno(valor){
    if(typeof valor!=='string')return 'index.html';
    const [ruta]=valor.split('?');
    return paginas.includes(ruta)&&!valor.includes('#')&&!valor.includes('\\')?valor:'index.html';
  }
  function destinoActual(){return retorno((location.pathname.split('/').pop()||'index.html')+location.search);}
  function acceso(){
    if(api.error){
      const main=document.querySelector('main');
      if(main){
        const aviso=document.createElement('section');aviso.className='cp-sesion-error';aviso.setAttribute('role','alert');
        const titulo=document.createElement('h1');titulo.textContent='No se pudo verificar tu sesión';
        const texto=document.createElement('p');texto.textContent=api.error+' No se ha confirmado un cierre de sesión.';
        const boton=document.createElement('button');boton.type='button';boton.textContent='Volver a intentar';boton.onclick=()=>location.reload();
        aviso.append(titulo,texto,boton);main.replaceChildren(aviso);
      }
      return;
    }
    location.replace('cuenta.html?volver='+encodeURIComponent(destinoActual()));
  }
  async function peticion(ruta,datos){
    const r=await fetch('/api/usuarios/'+ruta,{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8000),...(datos===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)})});
    const d=await r.json().catch(()=>null);
    if(!r.ok||!d){const e=new Error(d?.mensaje||'No se pudo consultar la sesión.');e.status=r.status;throw e;}return d;
  }
  const claveLayout='cinepass_perfil_layout_v1';
  // Solo una pista visual del ancho del menú; nunca autentica ni concede permisos.
  function leerLayout(){try{const r=sessionStorage.getItem(claveLayout);return ['admin','cliente'].includes(r)?r:'visitante';}catch{return 'visitante';}}
  function guardarLayout(rol){try{sessionStorage.setItem(claveLayout,rol);}catch{}}
  const nav=document.querySelector('.cp-site-nav');
  const layoutInicial=demo?'demo':leerLayout();
  if(nav){nav.dataset.cpLayout=layoutInicial;nav.dataset.cpSesion=demo?'lista':'pendiente';}
  async function consultarSesion(reintentarVacia=false){
    for(let i=0;i<3;i++){
      try{
        const d=await peticion('sesion');
        if(!d||!Object.prototype.hasOwnProperty.call(d,'usuario'))throw new Error('Respuesta de sesión no válida.');
        if(d.usuario||!reintentarVacia||i===2)return d.usuario;
      }catch(e){if(i===2||(e.status&&e.status<500))throw e;}
      await new Promise(r=>setTimeout(r,200*(i+1)));
    }
  }
  const api={demo,retorno,acceso,peticion,consultarSesion,guardarLayout};window.CinePassSesion=api;

  // Extra funcional: menú de perfil compartido. Los permisos siguen en Express.
  function crearMenuPerfil(){
    const nav=document.querySelector('.cp-site-nav');
    if(!nav)return ()=>{};
    const original=nav.querySelector('.cp-site-avatar')||nav.querySelector('a[href="cuenta.html"]');
    if(!original)return ()=>{};
    const perfil=document.createElement('button');
    perfil.type='button';perfil.className='cp-site-avatar';
    perfil.setAttribute('aria-label','Abrir menú de cuenta');perfil.title='Mi cuenta';
    perfil.setAttribute('aria-expanded','false');perfil.setAttribute('aria-controls','cp-menu-perfil');
    // SVG fijo del proyecto; nunca se inserta información del usuario como HTML.
    perfil.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c.3-4.4 3.5-7 8-7s7.7 2.6 8 7"/></svg>';
    const menu=document.createElement('section');menu.id='cp-menu-perfil';menu.className='cp-menu-perfil';menu.hidden=true;menu.setAttribute('aria-label','Mi cuenta');
    const wrap=document.createElement('div');wrap.className='cp-perfil-wrap';
    original.replaceWith(wrap);wrap.append(perfil,menu);
    function texto(clase,valor,tag='p'){const e=document.createElement(tag);e.className=clase;e.textContent=valor;return e;}
    function enlace(titulo,url,principal=false){const a=texto('cp-perfil-accion'+(principal?' cp-perfil-principal':''),titulo,'a');a.href=url;return a;}
    function posicionar(){
      if(perfil.getAttribute('aria-expanded')!=='true')return;
      const r=perfil.getBoundingClientRect(),ancho=document.documentElement.clientWidth;
      menu.style.left=Math.max(8,Math.min(r.right-menu.offsetWidth,ancho-menu.offsetWidth-8))+'px';
      menu.style.top=(r.bottom+10)+'px';
      menu.style.maxHeight=Math.max(100,window.innerHeight-r.bottom-18)+'px';
    }
    function abierto(){return perfil.getAttribute('aria-expanded')==='true';}
    function mostrar(abrir){perfil.setAttribute('aria-expanded',String(abrir));if(window.CinePassExtras)window.CinePassExtras.menu(menu,abrir);else menu.hidden=!abrir;}
    function cerrar(foco=false){if(foco||menu.contains(document.activeElement))perfil.focus();mostrar(false); }
    perfil.addEventListener('click',()=>{if(abierto()){cerrar();return;}mostrar(true);posicionar();});
    document.addEventListener('click',e=>{if(abierto()&&!wrap.contains(e.target))cerrar();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&abierto()){e.preventDefault();cerrar(true);}});
    window.addEventListener('resize',posicionar);window.addEventListener('scroll',posicionar,{passive:true});
    menu.append(texto('cp-perfil-nota','Consultando sesión…'));
    return function actualizar(usuario){
      menu.replaceChildren();
      perfil.classList.toggle('cp-perfil-admin',usuario?.rol==='admin');
      perfil.classList.toggle('cp-perfil-cliente',usuario?.rol==='cliente');
      const rol=usuario?.rol==='admin'?'Administrador':'Cliente';
      perfil.title=usuario?usuario.nombre+' · '+rol:'Mi cuenta';
      perfil.setAttribute('aria-label',usuario?'Abrir menú de '+rol:'Abrir menú de cuenta');
      const encabezado=document.createElement('div');encabezado.className='cp-perfil-cabecera';
      encabezado.append(texto('cp-perfil-nombre',usuario?usuario.nombre:'Mi cuenta','strong'));
      encabezado.append(texto('cp-perfil-nota',usuario?usuario.correo:demo?'Modo DEMO · sitio estático':api.error?'Sesión sin verificar':'No has iniciado sesión'));
      if(usuario)encabezado.append(texto('cp-perfil-rol '+(usuario.rol==='admin'?'cp-rol-admin':'cp-rol-cliente'),rol,'span'));
      menu.append(encabezado);
      const acciones=document.createElement('div');acciones.className='cp-perfil-acciones';menu.append(acciones);
      if(usuario){
        acciones.append(enlace('Mi cuenta','cuenta.html'));
        const salir=texto('cp-perfil-accion cp-perfil-salir','Cerrar sesión','button');salir.type='button';acciones.append(salir);
        const aviso=texto('cp-perfil-nota','');aviso.setAttribute('role','status');menu.append(aviso);
        salir.addEventListener('click',async()=>{salir.disabled=true;try{await api.peticion('logout',{});sessionStorage.removeItem('cinepass_actual_api_v1');guardarLayout('visitante');window.CinePassExtras?.siguiente('Sesión cerrada.','index.html');location.replace('index.html');}catch(e){aviso.textContent=e.message;window.CinePassExtras?.notificar(e.message,'error',false);salir.disabled=false;posicionar();}});
      }else if(demo){acciones.append(texto('cp-perfil-nota','El acceso requiere el servidor Express.'),enlace('Mi cuenta','cuenta.html'));}
      else if(api.error){acciones.append(texto('cp-perfil-nota','No se pudo consultar la sesión. Comprueba el servidor.'),enlace('Ir a Mi cuenta','cuenta.html'));}
      else{
        const volver=encodeURIComponent(destinoActual());
        acciones.append(enlace('Iniciar sesión','cuenta.html?volver='+volver,true),enlace('Crear cuenta','cuenta.html?modo=registro&volver='+volver));
      }
      posicionar();
    };
  }
  const actualizarMenu=crearMenuPerfil();
  window.CinePassSesionLista=(async()=>{
    let usuario=null;
    if(!demo){try{usuario=await consultarSesion(layoutInicial!=='visitante');}catch(error){api.error=error.message;}}
    api.usuario=usuario;
    const rol=usuario?.rol==='admin'?'admin':usuario?'cliente':'visitante';
    if(!demo&&!api.error)guardarLayout(rol);
    if(nav){nav.dataset.cpLayout=demo?'demo':api.error?layoutInicial:rol;nav.dataset.cpSesion=api.error?'error':'lista';}
    actualizarMenu(usuario);
    return usuario;
  })();
  // Si se vuelve a una página privada con el historial, comprobar la sesión otra vez.
  window.addEventListener('pageshow',e=>{if(e.persisted&&!demo)location.reload();});
})();
