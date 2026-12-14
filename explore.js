'use strict';
(() => {
const flight=$('#flight'), viewer=$('#viewer'), demo=$('#demo'), directory=$('#directory');
const storage={
  get(key){try{return JSON.parse(localStorage.getItem('km:'+key))}catch{return null}},
  set(key,value){try{localStorage.setItem('km:'+key,JSON.stringify(value))}catch{}}
};
const saved=storage.get('voyage');
const hue=Number.isFinite(saved?.hue)?saved.hue:Math.floor(Math.random()*360);
const tint='hsl('+hue+' 94% 75%)';
const scrollMode=()=>reduced.matches?'instant':'smooth';
let startCamera=null,projects, nodes=[],currentProduct='',restore=location.hash.slice(1)||saved?.id;
history.scrollRestoration='manual';
function jump(id,portion=0){
  const index=stops.findIndex(s=>s.id===id);
  if(index<0)return;
  const y=offsets[index]+(index===last?0:portion*(offsets[index+1]-offsets[index]));
  window.scrollTo(0,y);
  travel=index+portion;dirty=true;
}
function remember(){
  if(!offsets)return;
  let i=0;
  while(i<last&&offsets[i+1]<=scrollY)i++;
  const fraction=i===last?0:clamp((scrollY-offsets[i])/(offsets[i+1]-offsets[i]));
  storage.set('voyage',{id:stops[i].id,fraction,hue,camera:startCamera||camera,free:flight.open,product:viewer.open?currentProduct:''});
}
// A manually scrolled chapter supersedes a previously followed deep link.
window.addEventListener('scroll',()=>{
  if(location.hash&&Math.abs((document.getElementById(location.hash.slice(1))?.offsetTop??0)-scrollY)>2){
    history.replaceState(null,'',location.pathname+location.search);
  }
},{passive:true});
let delay;
function schedule(){clearTimeout(delay);delay=setTimeout(remember,180)}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});

// A visitor's trail uses only a locally generated hue and the last second of gestures.
let path=[],lastP=0;
function mark(x,y){
  if(reduced.matches)return;
  path.push([x,y,performance.now()]);if(path.length>55)path.shift();
}
function trace(c,time){
  path=path.filter(pt=>time-pt[2]<1050);
  if(reduced.matches||path.length<2)return;
  c.save();c.lineCap='round';c.strokeStyle=c.shadowColor=tint;c.shadowBlur=8;
  for(let i=1;i<path.length;i++){
    const [x,y,stamp]=path[i],before=path[i-1];
    if(stamp-before[2]>170)continue;
    const alpha=clamp(1-(time-stamp)/1050);
    c.lineWidth=alpha*2;c.globalAlpha=alpha*.75;
    c.beginPath();c.moveTo(before[0],before[1]);c.lineTo(x,y);c.stroke();
  }
  c.restore();
}
window.addEventListener('pointermove',e=>{if(!viewer.open&&nav.hidden)mark(e.clientX,e.clientY)},{passive:true});
window.voyageTrail=(p,time)=>{
  if(Math.abs(lastP-p)>.0008){
    const a=p*4+hue;
    mark(w*(.51+.375*Math.sin(a)),h*(.48+.316*Math.cos(a*.83)));
  }
  lastP=p;trace(ctx,time);
};

const pageProjects={calculadora:'K-Calculator',comissoes:'Comiss-es',lab:'kaynan-portfolio'};
const pageBase='https://kaynanmonteiro10.github.io/';
function projectURL(section){
  if(pageProjects[section.id])return pageBase+pageProjects[section.id]+'/';
  const url=section.querySelector('.actions a').href;
  return url.startsWith('https://github.com/')?'':url;
}
const examples={
  juntar:['Organize os PDFs','Mude a ordem dos documentos antes da união. Os nomes são fictícios.'],
  relatorio:['Resumo de cargas','Edite as linhas com destino e peso em kg para gerar o relatório.'],
  chatbot:['Assistente financeiro','Experimente uma pergunta sobre o orçamento de exemplo.'],
  intranet:['Fila de atendimento','Mova as solicitações fictícias de uma etapa para a próxima.'],
  autopaste:['Expansor de texto','Digite /ola ou /prazo para expandir uma resposta.'],
  aprendizado:['Primeiros passos','Escolha um limite e veja como funciona um laço de repetição.']
};
function button(label,action){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;return b;
}
function sample(id){
  const [title,desc]=examples[id];
  const box=document.createElement('div');box.className='sample';
  box.innerHTML='<small>Demonstração local · Dados de exemplo</small><h2></h2><p></p>';
  box.querySelector('h2').textContent=title;box.querySelector('p').textContent=desc;
  const input=document.createElement('textarea'),result=document.createElement('output');
  input.rows=5;input.setAttribute('aria-label',title);
  if(id==='juntar'||id==='intranet'){
    const pdf=id==='juntar';
    const list=pdf?['Capa.pdf','Contrato.pdf','Anexo.pdf']:['Acesso ao portal','Revisão de cadastro','Relatório mensal'];
    const states=[0,0,0],rows=document.createElement('div');box.append(rows);
    function refresh(){
      rows.replaceChildren();
      list.forEach((item,i)=>{
        const row=document.createElement('p');
        row.textContent=(i+1)+'. '+item+' ';
        if(pdf){
          const swap=j=>{[list[j],list[i]]=[item,list[j]];refresh()};
          if(i>0)row.append(button('Subir',()=>swap(i-1)));
          if(i<2)row.append(button('Descer',()=>swap(i+1)));
        }else row.append(button(['Pendente →','Em andamento →','Concluído ↺'][states[i]],()=>{states[i]=(states[i]+1)%3;refresh()}));
        rows.append(row);
      });
      result.textContent=pdf?'Sequência final\n'+list.join(' → '):states.filter(n=>n===2).length+' de 3 concluídas';
    }refresh();
  }else if(id==='chatbot'){
    const answers={'Quanto entrou?':'Receitas de R$ 3.500.','Quanto gastei?':'R$ 2.300 em despesas, incluindo R$ 1.200 de aluguel.','Quanto sobrou?':'R$ 1.200 disponíveis após as despesas.'};
    for(const [q,a] of Object.entries(answers))box.append(button(q,()=>result.textContent=q+'\n'+a));
  }else if(id==='aprendizado'){
    const limit=document.createElement('input');limit.type='range';limit.min=1;limit.max=12;limit.value=5;limit.setAttribute('aria-label','Limite');
    limit.oninput=()=>result.textContent='for (let i = 1; i <= '+limit.value+'; i++) console.log(i)\n\n'+Array.from({length:+limit.value},(_,i)=>i+1).join(' · ');
    box.append(limit);limit.oninput();
  }else{
    input.value=id==='autopaste'?'/ola\n/prazo':'Niterói, 280\nFortaleza, 410\nNiterói, 180';
    input.oninput=()=>{
      if(id==='autopaste'){
        result.textContent=input.value.replaceAll('/ola','Olá! Como posso ajudar?').replaceAll('/prazo','Vou conferir o prazo e retorno ainda hoje.');return;
      }
      const groups=new Map();let total=0;
      for(const line of input.value.split('\n').filter(s=>s.trim())){
        const [name,kg]=line.split(',').map(s=>s.trim());
        if(!name||!kg||!Number.isFinite(+kg)||+kg<0){result.textContent='Use uma linha por carga. Exemplo: Niterói, 280';return}
        groups.set(name,(groups.get(name)||0)+Number(kg));total+=+kg;
      }
      result.textContent=[...groups].map(([n,v])=>n+' · '+v+' kg').join('\n')+'\nTotal de '+total+' kg';
    };
    box.append(input);input.oninput();
  }
  box.append(result);demo.append(box);
}
function visit(s){
  currentProduct=s.id;
  const url=projectURL(s),external=$('#outside');
  external.href=url||s.querySelector('.actions a').href;
  external.textContent=url?'Abrir fora ↗':'Ver código ↗';
  $('#product').textContent=s.dataset.name;
  demo.replaceChildren();
  if(url){
    const frame=document.createElement('iframe');
    frame.title=s.dataset.name;frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-forms allow-scripts allow-same-origin allow-downloads allow-popups allow-popups-to-escape-sandbox');
    frame.src=url;demo.append(frame);
  }else sample(s.id);
  viewer.showModal();schedule();
}
$('#exit').onclick=()=>viewer.close();
viewer.onclose=()=>{if(startCamera){Object.assign(camera,startCamera);startCamera=null}demo.replaceChildren();currentProduct='';dirty=true;schedule()};
function attach(){
  projects=stops.slice(3,music);
  $('#universo p').textContent=projects.length+' projetos em órbita';
  directory.replaceChildren();
  projects.forEach((s,i)=>{
    const label=s.querySelector('small');
    label.textContent='Estrela '+String(i+1).padStart(2,'0')+' / '+projects.length+' · '+label.textContent.split(' · ').slice(1).join(' · ');
    const open=()=>visit(s);
    if(!s.querySelector('.enter')){
      const trigger=button(projectURL(s)?'Experimentar':'Testar exemplo',open);
      trigger.className='enter';s.querySelector('.actions').prepend(trigger);
      const screen=s.querySelector('.screen');
      if(screen)screen.onclick=e=>{e.preventDefault();open()};
    }
    directory.append(button(String(i+1).padStart(2,'0')+'   '+s.dataset.name,open));
  });
  $('#count').textContent=projects.length+' estrelas de projetos';
  makeGalaxy();
}

// Public repositories only. No API keys or visitor data are sent with discovery.
const known=new Set(['kaynanmonteiro10','kaynanmonteiro10.github.io','linguacall','portalredeusaude','nivelo','comiss-es','intranet-rede-sa-de','k-financechatbot','altarsecreto','k-calculator','k-memo','relatoriocargasniteroi','pdf-fusion','k-finance','sistema-de-lembretes','kaynan-portfolio','ferramenta-aprendizado-programacao-para-iniciantes','autopaste','projetojuntarpdf','pindoretamaconecta','placeconecta']);
function publicProject(r){
  if(!r||r.owner?.login?.toLowerCase()!=='kaynanmonteiro10'||r.private!==false||r.fork||r.archived||!Number.isSafeInteger(r.id)||!/^[\w.-]+$/.test(r.name)||known.has(r.name.toLowerCase()))return null;
  try{
    const url=new URL(r.has_pages?pageBase+r.name+'/':r.homepage);
    if(url.protocol!=='https:'||url.username||url.password||url.hostname==='github.com'||url.href===pageBase)return null;
    return {id:r.id,name:r.name,description:String(r.description||'').slice(0,135),url:url.href};
  }catch{return null}
}
function insert(repos){
  const records=repos.map(publicProject).filter(Boolean);
  if(!records.length)return;
  const before=stops.slice().reverse().find(s=>s.offsetTop<=scrollY)||stops[0],diff=scrollY-before.offsetTop;
  let changed=false;
  for(const record of records){
    const id='repo-'+record.id;
    if(document.getElementById(id)||projects.some(s=>projectURL(s).replace(/\/$/,'')===record.url.replace(/\/$/,'')))continue;
    const s=document.createElement('section');s.id=id;s.className='project';s.dataset.name=record.name;
    s.innerHTML='<div class="scene"><div class="copy"><small>Estrela · Publicação do GitHub</small><h2></h2><p></p><div class="actions"><a target="_blank" rel="noopener noreferrer">Abrir projeto ↗</a></div></div></div>';
    s.querySelector('h2').textContent=record.name.replaceAll('-',' ');
    s.querySelector('p').textContent=record.description||'Explore a versão publicada deste projeto.';
    s.querySelector('a').href=record.url;
    $('#musica').before(s);changed=true;
  }
  if(changed){
    stops[active]?.classList.remove('current');active=-1;
    updateStops();buildMap();resize();attach();
    scrollTo(0,before.offsetTop+diff);travel=null;
    if(restore?.startsWith('repo-')){
      jump(restore);
      restore=null;
    }
  }
}
async function discover(){
  const cache=storage.get('public');
  if(Array.isArray(cache?.repos)&&Date.now()-cache.at<3600000){insert(cache.repos);return}
  try{
    const items=[];
    for(let page=1;page<=10;page++){
      const response=await fetch('https://api.github.com/users/kaynanmonteiro10/repos?per_page=100&sort=created&page='+page,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error('GitHub');
      const list=await response.json();
      items.push(...list.filter(publicProject));
      if(list.length<100)break;
    }
    const repos=items.map(({id,name,owner,private:privacy,has_pages,homepage,description})=>({id,name,owner:{login:owner.login},private:privacy,has_pages,homepage,description}));
    storage.set('public',{repos,at:Date.now()});insert(repos);
  }catch{if(Array.isArray(cache?.repos))insert(cache.repos)}
}

// Perspective projection in world coordinates. The camera can turn, fly,
// strafe and climb independently. The guided journey remains underneath.
const canvas=$('#space3d'), pen=canvas.getContext('2d',{alpha:false});
const camera={x:0,y:0,z:0,yaw:0,pitch:0};
let width,height,focal,frameID,lastTime,hit=[],drag,focus,hovered;
const held=new Set(),touches=new Map();
const stars=Array.from({length:1900},()=>[Math.random()*2100-1050,Math.random()*2100-1050,Math.random()*2100-1050,Math.random()]);
function scale(){
  width=canvas.clientWidth;height=canvas.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio,1.6);
  canvas.width=width*ratio;canvas.height=height*ratio;pen.setTransform(ratio,0,0,ratio,0,0);
  focal=Math.min(width,height)*.98;

}
function reset(){
  Object.assign(camera,{x:0,y:0,z:-540,yaw:0,pitch:0});
  focus=null;startCamera=null;path=[];schedule();
}
function makeGalaxy(){
  nodes=[{x:0,y:0,z:0,name:'Kaynan Monteiro',color:'#ffb16a'}];
  projects.forEach((s,i)=>{
    const near=i<6, angle=(near?i/6:(i-6)/(projects.length-6))*tau-.6;
    const span=near?127:226;
    nodes.push({x:Math.cos(angle)*span,y:Math.sin(angle)*span*.82,z:Math.sin(angle*2+.5)*58+(near?-18:15),name:s.dataset.name,section:s,color:colors[(i+1)%colors.length]});
  });
}
function basis(){
  const {yaw,pitch}=camera,c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),u=Math.cos(pitch);
  return [[c,0,-s],[-s*v,u,-c*v],[s*u,v,c*u]];
}
const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
function move(axis,d){
  if(focus)startCamera=null;
  const b=basis()[axis];
  camera.x+=b[0]*d;camera.y+=b[1]*d;camera.z+=b[2]*d;
  focus=null;schedule();
}
function project(b,x,y,z){
  x-=camera.x;y-=camera.y;z-=camera.z;
  const depth=dot(b[2],x,y,z);
  if(depth<2)return null;
  const k=focal/depth;
  return {x:width*.5+dot(b[0],x,y,z)*k,y:height*(width<650?.423:.485)-dot(b[1],x,y,z)*k,depth,k};
}
function render(now){
  if(!flight.open)return;
  frameID=requestAnimationFrame(render);
  if(viewer.open||now-lastTime<24)return;
  const dt=Math.min(.055,(now-lastTime)/1000);lastTime=now;
  for(const code of held){
    const [axis,dir]=commands[code];move(axis,dir*dt*158);
  }
  if(focus){
    const a=reduced.matches?1:1-Math.exp(-dt*6);
    for(const k in camera)camera[k]=mix(camera[k],focus[k],a);
    if(now>=focus.until||reduced.matches){
      const target=focus.target;focus=null;
      if(target.section)visit(target.section);
      else{flight.close();window.scrollTo({top:$('#sobre').offsetTop,behavior:scrollMode()})}
      return;
    }
  }
  const b=basis();
  pen.globalCompositeOperation='source-over';pen.fillStyle='#02040b';pen.fillRect(0,0,width,height);
  const bg=textures.nebula,span=Math.max(width,height*1.75)*1.41;
  if(bg.naturalWidth){
    pen.globalAlpha=.62;
    pen.drawImage(bg,(width-span)/2+Math.sin(camera.yaw)*span*.12,(height-span/1.75)/2+camera.pitch*span*.056,span,span/1.75);
  }
  pen.globalCompositeOperation='screen';
  for(const [x,y,z,l] of stars){
    const q=project(b,x,y,z);
    if(!q||q.x<0||q.x>width||q.y<0||q.y>height)continue;
    pen.globalAlpha=.2+.7*l;pen.fillStyle=l<.35?'#ffc299':'#dcecff';
    const r=clamp(q.k*.85,.75,3.5);pen.fillRect(q.x,q.y,r,r);
  }
  for(const radius of [127,226]){
    pen.globalAlpha=.31;pen.lineWidth=.85;pen.strokeStyle='#98beef';pen.beginPath();
    let visible=false;
    for(let i=0;i<=160;i++){
      const a=tau*i/160;
      const q=project(b,Math.cos(a)*radius,Math.sin(a)*radius*.82,Math.sin(a*2+.5)*58+(radius<200?-18:15));
      if(!q){visible=false;continue}
      if(visible)pen.lineTo(q.x,q.y);else pen.moveTo(q.x,q.y);
      visible=true;
    }
    pen.stroke();
  }
  const mapped=nodes.map((node,i)=>{
    const q=project(b,node.x,node.y,node.z);
    return q&&{...q,node,i,r:clamp(q.k*(i?5.8:35),i?3.3:11,Math.min(height,width)*.24)};
  }).filter(q=>q&&q.x>-q.r&&q.x<width+q.r&&q.y>-q.r&&q.y<height+q.r);
  hit=mapped.sort((a,b)=>b.depth-a.depth);
  pen.globalAlpha=1;
  for(const {x,y,r,node,i} of hit){
    const glow=pen.createRadialGradient(x,y,0,x,y,r*6);
    glow.addColorStop(0,'#ffffff');glow.addColorStop(.1,node.color);glow.addColorStop(.29,node.color+'60');glow.addColorStop(1,node.color+'00');
    pen.fillStyle=glow;pen.fillRect(x-r*6,y-r*6,r*12,r*12);
    if(!i&&textures.sun.naturalWidth)pen.drawImage(textures.sun,x-2*r,y-2*r,4*r,4*r);
    else{
      pen.fillStyle='#fff';pen.fillRect(x-4*r,y-.54,8*r,1.08);pen.fillRect(x-.54,y-2.4*r,1.08,r*4.8);
      pen.beginPath();pen.arc(x,y,r*.52,0,tau);pen.fill();
    }
    if(hovered===node){
      pen.strokeStyle='#fff';pen.beginPath();pen.arc(x,y,r+10,0,tau);pen.stroke();
    }
  }
  pen.globalCompositeOperation='source-over';
  pen.textAlign='center';pen.shadowBlur=5;pen.shadowColor='#000';pen.lineWidth=3;pen.strokeStyle='#05070cc9';
  const placed=[];
  for(const {x,y,r,node,i} of [...hit].sort((a,b)=>a.node===hovered?-1:b.node===hovered?1:a.i-b.i)){
    pen.font=(i?'500 ':'700 ')+(width<650?11:14)+'px Manrope, sans-serif';
    const label=node.name,len=pen.measureText(label).width/2;
    const X=clamp(x,len+6,width-len-6),Y=y+r+17;
    if(Y<height*.11||Y>height*.91||placed.some(p=>Math.abs(p.y-Y)<18&&Math.abs(p.x-X)<len+p.len+4))continue;
    if(width<600&&i>6&&node!==hovered&&r<6)continue;
    placed.push({x:X,y:Y,len});pen.fillStyle=i?'#fafbff':'#ffdda4';pen.strokeText(label,X,Y);pen.fillText(label,X,Y);
  }
  pen.shadowBlur=0;trace(pen,now);
}
function select(node){
  if(!node)return;
  startCamera=node.section?{...camera}:null;
  const v=basis()[2],d=node.section?33:112;
  focus={...camera,x:node.x-v[0]*d,y:node.y-v[1]*d,z:node.z-v[2]*d,until:performance.now()+670,target:node};
  if(node.section)chime(projects.indexOf(node.section)+3);
}
function nearest(x,y){
  let best,dist=Infinity;
  for(const q of hit){
    const d=Math.hypot(x-q.x,y-q.y);
    if(d<Math.max(22,q.r*1.6)&&d<dist){best=q.node;dist=d}
  }
  return best;
}
function enterFlight(resume=false){
  showNav(false);flight.showModal();scale();reset();
  if(resume&&saved?.camera)for(const key in camera)if(Number.isFinite(saved.camera[key]))camera[key]=saved.camera[key];
  lastTime=performance.now();frameID=requestAnimationFrame(render);
}
$('#fly').onclick=()=>enterFlight();
$('#return').onclick=()=>flight.close();
$('#home3d').onclick=reset;
$('#catalog').onclick=()=>directory.hidden=!directory.hidden;
flight.onclose=()=>{
  cancelAnimationFrame(frameID);held.clear();touches.clear();drag=null;path=[];directory.hidden=true;dirty=true;schedule();
};
window.addEventListener('resize',()=>{if(flight.open)scale()});
const commands={KeyW:[2,1],KeyS:[2,-1],KeyA:[0,-1],KeyD:[0,1],KeyQ:[1,1],KeyE:[1,-1],ArrowUp:[2,1],ArrowDown:[2,-1],ArrowLeft:[0,-1],ArrowRight:[0,1]};
window.addEventListener('keydown',e=>{
  if(!flight.open||viewer.open||e.ctrlKey||e.metaKey)return;
  if(commands[e.code]){e.preventDefault();held.add(e.code)}
  if(e.code==='Home')reset();
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>held.clear());
for(const key of all('#pad button')){
  const code=key.textContent;
  commands[code]=['xyz'.indexOf(key.dataset.axis),+key.dataset.dir];
  key.onpointerdown=e=>{key.setPointerCapture(e.pointerId);held.add(code)};
  key.onlostpointercapture=key.onpointerup=key.onpointercancel=()=>held.delete(code);
}
canvas.onwheel=e=>{e.preventDefault();move(2,clamp(-e.deltaY*.36,-65,65))};
const gap=()=>{const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);focus=null;startCamera=null;
  const pos={x:e.clientX,y:e.clientY};touches.set(e.pointerId,pos);
  drag=touches.size===1?{...pos,yaw:camera.yaw,pitch:camera.pitch}:null;
};
canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId)){hovered=nearest(e.clientX,e.clientY);return}
  const separation=touches.size===2?gap():0;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(separation)move(2,(gap()-separation)*1.65);
  else if(drag){
    camera.yaw=drag.yaw+(drag.x-e.clientX)*.004;
    camera.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,-1.565,1.565);
    schedule();
  }
};
canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)select(nearest(e.clientX,e.clientY));
  touches.delete(e.pointerId);drag=null;
};
canvas.onpointercancel=e=>{touches.delete(e.pointerId);drag=null};
if(matchMedia('(pointer:coarse),(max-width:760px)').matches)$('#help').textContent='Arraste para olhar · Aproxime com dois dedos · Toque nas estrelas';
attach();
if(restore){
  jump(restore,location.hash?0:saved?.fraction||0);
  if(!location.hash&&saved?.free)enterFlight(true);
  if(!location.hash&&saved?.product){
    const project=projects.find(s=>s.id===saved.product);
    if(project)visit(project);
  }
}
discover();
})();
