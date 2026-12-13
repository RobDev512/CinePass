/* CinePass | Extras de movimiento y avisos. Sin dependencias ni llamadas a la API. */
(function () {
  'use strict';
  const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.22,.8,.25,1)';
  const animar = (el, frames, opciones) => !reducido() && el?.animate ? el.animate(frames, opciones) : null;
  const crear = (tag, clase, texto) => { const el = document.createElement(tag); el.className = clase; if (texto != null) el.textContent = texto; return el; };
  const pagina = url => { try { return new URL(url, location.href).pathname.split('/').pop() || 'index.html'; } catch (_) { return ''; } };
  const guardar = (clave, valor) => { try { sessionStorage.setItem(clave, JSON.stringify(valor)); } catch (_) {} };
  const leer = clave => { try { return JSON.parse(sessionStorage.getItem(clave)); } catch (_) { return null; } };
  const tomar = clave => { const valor=leer(clave); try { sessionStorage.removeItem(clave); } catch (_) {} return valor; };
  const claves = { aviso:'cinepass_extra_aviso', nav:'cinepass_extra_nav' };

  // Transición multipágina nativa: el texto del botón comparte nombre con el título
  // solamente cuando la navegación va de Inicio a Cartelera.
  const origen = document.querySelector('[data-cp-explorar]');
  const destino = document.querySelector('[data-cp-titulo-cartelera]');
  let nativa = false;
  window.addEventListener('pageswap', e => {
    if (reducido()) { e.viewTransition?.skipTransition(); return; }
    if (e.viewTransition && origen && leer(claves.nav)?.explorar && pagina(e.activation?.entry?.url) === 'cartelera.html') {
      origen.style.viewTransitionName = 'cp-cartelera';
      e.viewTransition.finished.catch(()=>{}).finally(()=>origen.style.viewTransitionName='');
    }
  });
  window.addEventListener('pagereveal', e => {
    nativa = !!e.viewTransition;
    if (reducido()) { e.viewTransition?.skipTransition(); return; }
    if (nativa && destino && leer(claves.nav)?.explorar && pagina(window.navigation?.activation?.from?.url) === 'index.html') {
      destino.style.viewTransitionName = 'cp-cartelera';
      e.viewTransition.finished.catch(()=>{}).finally(()=>destino.style.viewTransitionName='');
    }
  });
  // Indicador real en lugar de pseudo-elemento, para compartirlo entre documentos.
  const activo = document.querySelector('.cp-site-nav > a[aria-current="page"], .cp-site-nav > a.activo');
  let linea;
  if (activo && !activo.classList.contains('cp-site-avatar')) {
    linea = crear('span','cp-nav-indicador'); linea.setAttribute('aria-hidden','true');
    activo.classList.add('cp-nav-con-indicador'); activo.append(linea);
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
    const url = new URL(a.href,location.href);
    if (url.origin !== location.origin || pagina(url.href) === pagina(location.href)) return;
    if (a.matches('.cp-site-nav > a') || a.querySelector('[data-cp-explorar]')) {
      const r = linea?.getBoundingClientRect();
      guardar(claves.nav,{ hasta:pagina(url.href), fecha:Date.now(), explorar:!!a.querySelector('[data-cp-explorar]'), rect:r ? {x:r.x,y:r.y,w:r.width} : null });
    }
  });
  window.addEventListener('pageshow', () => {
    const anterior = tomar(claves.nav);
    if (nativa || !anterior || anterior.hasta !== pagina(location.href) || Date.now()-anterior.fecha > 15000 || reducido()) return;
    Promise.resolve(window.CinePassSesionLista).catch(()=>{}).then(()=>requestAnimationFrame(()=>{
      if (linea && anterior.rect) { const r = linea.getBoundingClientRect(); if(r.width && anterior.rect.w) animar(linea,[{transformOrigin:'left',transform:`translate(${anterior.rect.x-r.x}px, ${anterior.rect.y-r.y}px) scaleX(${anterior.rect.w/r.width})`},{transform:'none'}],{duration:260,easing:ease}); }
      if (destino && anterior.explorar) animar(destino,[{opacity:0,transform:'translateY(8px) scale(.97)'},{opacity:1,transform:'none'}],{duration:240,easing:ease});
    }));
  });

  // FLIP: los resultados conservados se deslizan a su nueva posición; los nuevos
  // aparecen con suavidad. El filtro sigue siendo inmediato y no bloquea escritura.
  const filtros = new WeakMap();
  function antesDeFiltrar(contenedor) {
    const rects = new Map([...contenedor.querySelectorAll('.tarjeta:not([hidden])')].map(el=>[el,el.getBoundingClientRect()]));
    const previo = filtros.get(contenedor); previo?.forEach(a=>a.cancel());
    return rects;
  }
  function despuesDeFiltrar(contenedor, antes) {
    if(reducido()) return;
    const animaciones = [];
    [...contenedor.querySelectorAll('.tarjeta:not([hidden])')].forEach(el=>{
      const actual=el.getBoundingClientRect(), previo=antes.get(el);
      if(!previo) { const a=animar(el,[{opacity:0,transform:'translateY(8px) scale(.985)'},{opacity:1,transform:'none'}],{duration:190,easing:ease}); if(a)animaciones.push(a); }
      else if(Math.abs(previo.x-actual.x)>1 || Math.abs(previo.y-actual.y)>1) { const a=animar(el,[{transform:`translate(${previo.x-actual.x}px,${previo.y-actual.y}px)`},{transform:'none'}],{duration:220,easing:ease}); if(a)animaciones.push(a); }
    });
    filtros.set(contenedor,animaciones);
  }

  const menus=new WeakMap();
  function menu(el, abrir) {
    const previa=menus.get(el); previa?.cancel();
    if(abrir) { el.hidden=false; el.inert=false; }
    else { el.inert=true; if(el.hidden)return; }
    const a=animar(el, abrir ? [{opacity:0,transform:'translateY(-6px) scale(.97)'},{opacity:1,transform:'none'}] : [{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-5px) scale(.98)'}],{duration:abrir?160:120,easing:ease});
    if(!a){el.hidden=!abrir;return;}
    menus.set(el,a);
    a.onfinish=()=>{if(menus.get(el)===a){el.hidden=!abrir;menus.delete(el);}};
  }

  // Cola de avisos. La barra y el cierre usan el mismo reloj; se pausa al pasar
  // el puntero o enfocar el botón. Los textos se insertan como texto, nunca HTML.
  let region, vivo, urgente;
  function notificar(texto, tipo='exito', anunciar=true) {
    texto=String(texto||'').trim(); if(!texto)return;
    if(!region){
      region=crear('div','cp-notificaciones'); region.setAttribute('aria-label','Notificaciones');
      vivo=crear('div','cp-notificacion-vivo'); vivo.setAttribute('role','status'); vivo.setAttribute('aria-atomic','true');
      urgente=crear('div','cp-notificacion-vivo'); urgente.setAttribute('role','alert'); urgente.setAttribute('aria-atomic','true');
      document.body.append(region,vivo,urgente);
    }
    if([...region.children].some(el=>el.dataset.texto===texto&&el.dataset.tipo===tipo))return;
    const aviso=crear('div','cp-notificacion'); aviso.dataset.tipo=tipo; aviso.dataset.texto=texto;
    const icono=crear('span','cp-notificacion-icono',tipo==='error'?'!':tipo==='info'?'i':'✓'); icono.setAttribute('aria-hidden','true');
    const contenido=crear('div','cp-notificacion-contenido'); contenido.append(crear('strong','',tipo==='error'?'Atención':tipo==='info'?'Información':'Operación completada'),crear('p','',texto));
    const cerrar=crear('button','','×'); cerrar.type='button'; cerrar.setAttribute('aria-label','Cerrar notificación');
    const barra=crear('span','cp-notificacion-tiempo'); barra.setAttribute('aria-hidden','true');
    aviso.append(icono,contenido,cerrar,barra); region.append(aviso);
    if(anunciar){const lector=tipo==='error'?urgente:vivo; lector.textContent=''; requestAnimationFrame(()=>lector.textContent=texto);}
    animar(aviso,[{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:180,easing:ease});
    const duracion=tipo==='error'?7000:4500;
    let restante=duracion, inicio=0, timer, cerrando=false;
    const progreso=!reducido()&&barra.animate?barra.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:duracion,easing:'linear',fill:'forwards'}):null;
    if(!progreso)barra.hidden=true;
    function quitar(){if(cerrando)return;cerrando=true;clearTimeout(timer);progreso?.cancel();const a=animar(aviso,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX(12px)'}],{duration:140,easing:ease});if(a)a.onfinish=()=>aviso.remove();else aviso.remove();}
    function pausar(){if(timer!==undefined){clearTimeout(timer);timer=undefined;restante=Math.max(0,restante-(performance.now()-inicio));progreso?.pause();}}
    function continuar(){if(cerrando||timer!==undefined||aviso.matches(':hover')||aviso.contains(document.activeElement))return;inicio=performance.now();progreso?.play();timer=setTimeout(quitar,restante);}
    cerrar.addEventListener('click',quitar); aviso.addEventListener('mouseenter',pausar); aviso.addEventListener('mouseleave',continuar);
    aviso.addEventListener('focusin',pausar); aviso.addEventListener('focusout',()=>requestAnimationFrame(continuar));
    continuar(); if(timer===undefined)progreso?.pause();
  }
  function siguiente(texto, url, tipo='exito') { guardar(claves.aviso,{texto,tipo,hasta:pagina(url),fecha:Date.now()}); }
  window.CinePassExtras={antesDeFiltrar,despuesDeFiltrar,menu,notificar,siguiente};
  document.addEventListener('invalid', e=>{ if(e.target.closest?.('form'))notificar('Revisa los campos señalados en el formulario.','error',false); },true);
  const pendiente=tomar(claves.aviso);
  if(pendiente && pendiente.hasta===pagina(location.href)&&Date.now()-pendiente.fecha<30000)notificar(pendiente.texto,pendiente.tipo);
})();
