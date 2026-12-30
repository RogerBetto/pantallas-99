const API='https://dveyqjklkstoxkdzttbs.supabase.co/functions/v1/pantallas',$=i=>document.getElementById(i);
const dn=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Carpeta de nsign → cómo llamamos al local. Una tienda nueva sale con el nombre de su carpeta.
const LOC=[['aribau','Aribau','Barcelona'],['gracia','Gran de Gràcia','Barcelona'],['canuda','Canuda','Barcelona'],['illa d',"L'Illa Diagonal",'Barcelona'],['maquinista','La Maquinista','Barcelona'],['splau','Splau','Cornellà'],['girona','Girona','Argenteria 11'],['chueca','Chueca','Madrid'],['felipe','Don Felipe','Madrid'],['parquesur','Parquesur','Madrid'],['princesa','Princesa','Madrid'],['cristobal','San Cristóbal','Madrid'],['mallorca','Palma','Sindicat 49'],['bilbao','Bilbao','Plaza Nueva 6'],['sevilla','Sevilla','Sagasta 24'],['bonaire','Bonaire','Valencia'],['valencia','Roger de Llúria','Valencia'],['zaragoza','Zaragoza','Alfonso 39'],['pamplona','Pamplona','Chapitela 7']];
const NOM={1267702:'Menú julio (castellano)',1267699:'Menú julio (inglés)',1268788:'Edición limitada mojito-pistacho',1332984:'Menú octubre (catalán)',1332987:'Menú octubre (castellano)',1332985:'Menú octubre (inglés)',1338086:'Top picks porciones',1374960:'Menú tamaños S, M y L (catalán)',1374959:'Menú tamaños S, M y L (castellano)',1374958:'Menú tamaños S, M y L (inglés)',1389910:'Top picks polvorón (catalán)',1377851:'Pack de cuatro',1374749:'Pack cine',1389864:'Top picks polvorón',1390002:'Top picks polvorón (castellano)',1371669:'Top picks porciones',1371830:'Tartas enteras',1371831:'Combos',1367712:'Pack cine',1389882:'Especial del mes: polvorón',1383300:'Menú tamaños S, M y L (castellano)',1383301:'Top picks con sabor secreto',1383303:'Pack cine',1385648:'Menú polvorón (catalán)',1385649:'Menú polvorón (castellano)',1385650:'Menú polvorón (inglés)',1385651:'Menú polvorón (euskera)',1385654:'Menú polvorón (catalán)',1385652:'Menú polvorón (castellano)',1385653:'Menú polvorón (inglés)',1385668:'Edición limitada: polvorón',1398851:'Menú sin Simpsons (castellano)',1398850:'Menú sin Simpsons (inglés)',1338018:'Combos',1351646:'Tartas enteras',1406553:'Tarta para Nochebuena sin reserva',1407016:'Menú especial del 24 (castellano)',1407017:'Menú especial del 24 (inglés)',1407815:'Reserva de roscón de Reyes',1345623:'Top picks porciones'};
// Pantallas que ya no existen (Pamplona cerrada y BCN02 FRONTAL): no se muestran aunque sigan en nsign.
const FUERA=[130573,130574,130576];
let D=null,E={},st=[],all=[],day=new Date().getDay(),tok=null,reloj=null;
try{tok=localStorage.getItem('pantallas99')}catch(e){}
async function api(accion,x={}){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion,token:tok,...x})});const o=await r.json().catch(()=>({error:'El servidor no responde.'}));if(!r.ok){if(r.status===401&&accion!=='entrar')salir();throw new Error(o.error||'Error')}return o}
function salir(){tok=null;clearTimeout(reloj);try{localStorage.removeItem('pantallas99')}catch(e){}$('ap').hidden=true;$('en').hidden=false}
const cuando=t=>new Date(t).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const nom=i=>NOM[i.id]||i.n||'Contenido '+i.id;
const img=i=>'https://media.nsign.tv/media/6925/resources/'+(+i.id)+'/thumb.png?v='+encodeURIComponent(E.leido||'');
function fecha(d){const f=new Date();f.setDate(f.getDate()+((d-f.getDay()+7)%7));return f.getFullYear()+'-'+String(f.getMonth()+1).padStart(2,'0')+'-'+String(f.getDate()).padStart(2,'0')}
// Qué se ve ese día (el próximo que toque de esa semana), sin repetir contenidos
function items(p,d){const s=D.parrillas[p.parrilla];if(!s)return[];const f=fecha(d),v=new Map();
for(const e of s.eventos){if(e.ini&&e.ini.slice(0,10)>f||e.fin&&e.fin.slice(0,10)<f)continue;if(e.dias&&!e.dias.split(',').map(Number).includes(d))continue;
const a=(e.ini||'').slice(11,16),b=(e.fin||'').slice(11,16),hora=!e.todo&&(a>'00:10'||b&&b<'23:50')?a+' a '+b:'';
for(const q of e.pl)for(const i of D.playlists[q]?.items||[]){if(i.ini&&i.ini.slice(0,10)>f||i.fin&&i.fin.slice(0,10)<f)continue;if(!v.has(i.id))v.set(i.id,{...i,hora})}}
return[...v.values()]}
function preparar(){const g=new Map(),ahora=Date.now();
for(const p of D.players){if(FUERA.includes(+p.id))continue;const t=p.ultima?Date.parse(p.ultima.slice(0,16).replace(' ','T')+'Z')||0:0;const l=LOC.find(x=>norm(p.carpeta+' '+p.nombre).includes(x[0]))||['',p.carpeta||'Sin local',''];
const q={...p,t,st:l[1],k:p.on?'on':ahora-t<864e5?'night':'off'};if(!g.has(l[1]))g.set(l[1],{a:l[1],c:l[2],o:LOC.indexOf(l),p:[]});g.get(l[1]).p.push(q)}
st=[...g.values()].sort((a,b)=>(a.o<0?99:a.o)-(b.o<0?99:b.o)||a.a.localeCompare(b.a));for(const s of st)s.p.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es',{numeric:true}));all=st.flatMap(s=>s.p)}
function avisos(){const o=[];for(const a of E.avisos||[])if(/^(negra|distinta|apagada):/.test(a.clave)&&!all.some(p=>p.k==='off'&&a.clave==='apagada:'+p.id)){const p=all.find(p=>a.clave.endsWith(':'+p.id));o.push([(p?p.st:a.local)+': '+(a.clave[0]==='n'?'pantalla en negro':a.clave[0]==='d'?'contenido que no toca':'pantalla apagada'),a.texto+' Desde el '+cuando(a.desde)+'.'])}
const off=all.filter(p=>p.k==='off');
for(const p of off)o.push([p.st+': pantalla sin conexión',`${p.nombre} no se conecta desde el ${p.t?cuando(p.t):'primer día'}.`]);
for(const p of all){const f=[0,1,2,3,4,5,6].map(d=>items(p,d)),k=f.map(x=>x.map(i=>i.id).sort().join());
const vac=[1,2,3,4,5,6,0].filter(d=>!f[d].length);if(vac.length)o.push([p.st+': días sin contenido',`${p.nombre} no tiene nada programado: ${vac.map(d=>dn[d]).join(', ')}.`]);
const n={};k.forEach(x=>n[x]=(n[x]||0)+1);for(const d of [1,2,3,4,5,6,0])if(f[d].length&&n[k[d]]===1){const ot=new Set(f.filter((_,j)=>j!==d).flat().map(i=>i.id)),sol=f[d].filter(i=>!ot.has(i.id));if(sol.length)o.push([p.st+': contenido solo de un día',`${p.nombre} pone cada ${dn[d]}: ${sol.map(nom).join(', ')}. Comprueba que siga teniendo sentido.`])}}
$('av').hidden=!o.length;$('al').innerHTML=o.map(a=>`<li><h3>${h(a[0])}</h3><p>${h(a[1])}</p></li>`).join('')}
const est=p=>p.k==='on'?'Encendida':(p.k==='night'?'Apagada desde el ':'Sin conexión desde el ')+(p.t?cuando(p.t):'principio');
const pic=(i,alt)=>`<img src="${h(img(i))}" alt="${h(alt)}" loading="lazy">`;
function tv(p){const it=items(p,day);return `<article class="t ${D.parrillas[p.parrilla]?.horizontal?'h':''} ${p.k}"><button class="tv" data-p="${+p.id}" data-r="${it[0]?.id||''}" aria-label="Ampliar ${h(p.nombre)}">${it.length?pic(it[0],nom(it[0])):`<span class="noimg">Nada programado</span>`}</button>
${it.length>1?`<div class="m">${it.map((i,n)=>`<button data-t="${+i.id}" aria-pressed="${!n}" aria-label="${h(nom(i))}">${pic(i,'')}</button>`).join('')}</div>`:''}
<h3>${h(p.nombre)}</h3><p class="e"><i></i><span>${h(est(p))}</span></p>${it.length?`<ul>${it.map(i=>`<li>${h(nom(i))}${i.video?' (vídeo)':''}${i.hora?', de '+h(i.hora):''}</li>`).join('')}</ul>`:''}</article>`}
function draw(){const q=norm($('q').value.trim()),f=$('f').value;for(const b of $('d').children)b.setAttribute('aria-pressed',b.dataset.d==day);
$('m').innerHTML=st.map(s=>{const ps=s.p.filter(p=>(!f||p.k===f)&&(!q||norm([s.a,s.c,p.nombre,...items(p,day).map(i=>nom(i)+' '+i.n)].join(' ')).includes(q)));return ps.length?`<section class="s"><h2>${h(s.a)}<span>${h(s.c)}</span></h2><div class="g">${ps.map(tv).join('')}</div></section>`:''}).join('')||'<p>Ninguna pantalla coincide. Prueba con otro filtro.</p>'}
function pintar(){preparar();const c=k=>all.filter(p=>p.k===k).length;$('k').innerHTML=[[all.length,'pantallas'],[c('on'),'encendidas'],[c('night'),'apagadas hace menos de un día'],[c('off'),'sin conexión hace más de un día']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('');avisos();draw()}
function estado(){const p=E.pendiente;$('bt').disabled=!!p;$('bt').textContent=p?'Actualizando…':'Actualizar';const u=E.leido?'Última lectura: '+cuando(E.leido)+'.':'Todavía no hay ninguna lectura.';
$('es').textContent=p?(E.lector?(E.leyendo?'Leyendo nsign, tarda unos segundos…':'Petición enviada. Empieza en menos de un minuto…'):'El Chrome que lee nsign está apagado. Se actualizará cuando se encienda. '+u):(E.error?E.error+' ':'')+u}
async function cargar(){const o=await api('ver');E=o;D=o.datos;$('en').hidden=true;$('ap').hidden=false;estado();$('d').parentNode.parentNode.hidden=!D;if(D)pintar();else $('av').hidden=true;if(o.pendiente)seguir()}
function seguir(){clearTimeout(reloj);reloj=setTimeout(async()=>{try{const a=E.leido;E=await api('estado');estado();if(E.leido!==a)await cargar();else if(E.pendiente)seguir()}catch(e){if(tok){$('es').textContent='Sin conexión con el servidor. Reintentando…';seguir()}}},E.lector?3000:15000)}
$('bt').onclick=async()=>{$('bt').disabled=true;try{E={...E,...await api('pedir')};estado();seguir()}catch(e){$('bt').disabled=false;$('es').textContent=e.message}};
$('en').querySelector('form').onsubmit=async e=>{e.preventDefault();$('ee').textContent='';try{tok=(await api('entrar',{clave:$('cl').value})).token;try{localStorage.setItem('pantallas99',tok)}catch(_){}$('cl').value='';await cargar()}catch(x){$('ee').textContent=x.message}};
$('d').innerHTML=[1,2,3,4,5,6,0].map(i=>`<button data-d="${i}" aria-label="${dn[i]}">${dn[i][0].toUpperCase()+dn[i][1]}</button>`).join('');
$('d').onclick=e=>{const b=e.target.closest('button');if(b){day=+b.dataset.d;draw()}};$('q').oninput=draw;$('f').onchange=draw;
$('m').onclick=e=>{const t=e.target.closest('[data-t]'),v=e.target.closest('.tv');
if(t){const g=t.closest('.t').querySelector('.tv');g.dataset.r=t.dataset.t;g.firstElementChild.src=t.firstElementChild.src;g.firstElementChild.alt=t.getAttribute('aria-label');for(const x of t.parentNode.children)x.setAttribute('aria-pressed',x===t)}
else if(v&&v.dataset.r){const r=+v.dataset.r,p=all.find(x=>x.id==v.dataset.p),i=items(p,day).find(x=>x.id===r),by={};if(!i)return;for(const x of all)if((D.parrillas[x.parrilla]?.eventos||[]).some(e=>e.pl.some(q=>D.playlists[q]?.items.some(y=>y.id===r))))(by[x.st]??=[]).push(x.nombre);
$('dg').className=D.parrillas[p.parrilla].horizontal?'w2':'';$('dg').innerHTML=`${pic(i,nom(i))}<div><h2>${h(nom(i))}</h2><p style="margin:12px 0 6px">Sale en:</p><ul>${Object.entries(by).map(([s,n])=>`<li><b>${h(s)}</b>: ${h(n.join(', '))}</li>`).join('')}</ul>${p.cap?`<p style="margin:16px 0 6px">Captura real, ${h(cuando(p.cap.t*1000))}:</p><img src="https://v3.netipbox.com/media/6925/players/${+p.id}/screenshot.jpg?t=${+p.cap.t}" alt="Captura real de ${h(p.nombre)}">`:''}</div>`;$('dl').showModal()}};
$('x').onclick=()=>$('dl').close();$('dl').onclick=e=>{if(e.target===$('dl'))$('dl').close()};
if(tok)cargar().catch(e=>{if(tok){$('ap').hidden=false;$('es').textContent='No se ha podido cargar. '+e.message}});else $('en').hidden=false;
