(async function(){
 'use strict';
 const $=id=>document.getElementById(id),api=window.CinePassSesion,u=await window.CinePassSesionLista;
 const destino=api.retorno(new URLSearchParams(location.search).get('volver'));
 const permitido=usuario=>destino.split('?')[0]!=='admin.html'||usuario?.rol==='admin';
 const aviso=$('cuenta-aviso'),form=$('cuenta-form');let registro=new URLSearchParams(location.search).get('modo')==='registro';
 const ojo=$('cuenta-ojo'),password=$('cuenta-password');
 function mostrarPassword(visible){password.type=visible?'text':'password';ojo.setAttribute('aria-pressed',String(visible));ojo.setAttribute('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');ojo.title=visible?'Ocultar contraseña':'Mostrar contraseña';}
 mostrarPassword(false);ojo.onclick=()=>mostrarPassword(password.type==='password');
 if(api.demo){$('cuenta-intro').textContent='GitHub Pages: el inicio de sesión requiere el servidor Express. Puedes seguir explorando el modo DEMO.';return;}
 if(api.error){$('cuenta-intro').textContent='No hay conexión con Express. '+api.error;return;}
 if(u){$('cuenta-titulo').textContent='Hola, '+u.nombre;$('cuenta-intro').textContent=u.correo+' · '+(u.rol==='admin'?'Administrador':'Cliente');$('cuenta-activa').hidden=false;
  $('cuenta-continuar').href=permitido(u)?destino==='index.html'?(u.rol==='admin'?'admin.html':'cartelera.html'):destino:'cartelera.html';if(!permitido(u))aviso.textContent='Tu cuenta no tiene acceso a Administración.';
  $('cuenta-salir').onclick=async()=>{try{await api.peticion('logout',{});sessionStorage.removeItem('cinepass_actual_api_v1');api.guardarLayout('visitante');window.CinePassExtras?.siguiente('Sesión cerrada.','index.html');location.replace('index.html');}catch(e){aviso.textContent=e.message;window.CinePassExtras?.notificar(e.message,'error',false);}};return;
 }
 function modo(){ $('cuenta-titulo').textContent=registro?'Crear cuenta':'Bienvenido de nuevo';$('cuenta-intro').textContent=registro?'Registra una cuenta de cliente.':'Inicia sesión con tu cuenta de CinePass.';$('cuenta-nombre-wrap').hidden=!registro;$('cuenta-nombre').required=registro;$('cuenta-password').autocomplete=registro?'new-password':'current-password';$('cuenta-enviar').textContent=registro?'Registrarme':'Iniciar sesión';$('cuenta-modo').textContent=registro?'Ya tengo una cuenta':'Crear cuenta';aviso.textContent='';}
 form.hidden=false;modo();$('cuenta-modo').onclick=()=>{registro=!registro;modo();};
 form.onsubmit=async e=>{e.preventDefault();$('cuenta-enviar').disabled=true;$('cuenta-modo').disabled=true;aviso.textContent='';try{const usuario=await api.peticion(registro?'registro':'login',{nombre:$('cuenta-nombre').value,correo:$('cuenta-correo').value,contrasena:$('cuenta-password').value});const comprobado=await api.consultarSesion(true);if(!comprobado||comprobado.correo!==usuario.correo||comprobado.rol!==usuario.rol)throw new Error('El servidor aceptó tus datos, pero no reconoce la cookie de sesión. Comprueba la configuración del despliegue.');api.guardarLayout(comprobado.rol);const siguiente=permitido(comprobado)?(destino==='index.html'&&usuario.rol==='admin'?'admin.html':destino):'cuenta.html?volver=admin.html';window.CinePassExtras?.siguiente(registro?'Cuenta creada correctamente.':'Sesión iniciada correctamente.',siguiente);location.replace(siguiente);}catch(err){aviso.textContent=err.message;window.CinePassExtras?.notificar(err.message,'error',false);}finally{$('cuenta-password').value='';mostrarPassword(false);$('cuenta-enviar').disabled=false;$('cuenta-modo').disabled=false;}};
})();
