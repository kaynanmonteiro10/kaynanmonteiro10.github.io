
        (function() {
            const canvas = document.getElementById('typer-canvas');
            const ctx = canvas.getContext('2d');
            document.addEventListener('leavegame',()=>{
                if(gameRunning) {
                    gameRunning=false; cancelAnimationFrame(animationId);
                    typing.blur(); typing.hidden=true;
                    startBtn.style.display='inline-block';startBtn.textContent='Reiniciar missão';
                }
            });
            const startBtn = document.getElementById('start-typer-btn');
            const scoreEl = document.getElementById('typer-score');
            const levelEl = document.getElementById('typer-level');
            const msgEl = document.getElementById('game-over-message');
            let score = 0; let level = 1; let gameRunning = false;
            let spawnRate = 2000; let fallSpeed = 1; let lastSpawnTime = 0; let animationId;
            const techWords = ['PYTHON','JAVA','SQL','DADOS','VBA','EXCEL','HTML','CSS','REACT','NODE','GIT','GITHUB','CLOUD','AWS','AZURE','DOCKER','LINUX','SERVER','API','JSON','SCRUM','AGILE','DEPLOY','FRONTEND','BACKEND','FULLSTACK','DEV','CODE','DEBUG','AUTOMACAO','SCRIPT','PANDAS','NUMPY','JUPYTER','ANALISE','BI','POWERBI','TABLEAU','MACHINE','LEARNING','IA','BIGDATA','ETL','PIPELINE'];
            let activeWords = [];
            // (NOVO) Variável para travar a mira em uma palavra
            let lockedTarget = null;

            class FallingWord {
                constructor(text, x, y) { this.text = text; this.x = x; this.y = y; this.typedIndex = 0; this.finished = false; }
                draw() {
                    ctx.font = 'bold 24px Courier New, monospace';
                    ctx.fillStyle = '#aaaaaa'; ctx.fillText(this.text, this.x, this.y);
                    if (this.typedIndex > 0) {
                        const typedPart = this.text.substring(0, this.typedIndex);
                        ctx.fillStyle = '#ff863d'; ctx.shadowColor = '#ff863d'; ctx.shadowBlur = 15;
                        ctx.fillText(typedPart, this.x, this.y); ctx.shadowBlur = 0;
                    }
                }
                update() {
                    this.y += fallSpeed;
                    // Se a palavra travada sair da tela, destrava
                    if (this === lockedTarget && this.y > canvas.height) { lockedTarget = null; }
                    if (this.y > canvas.height - 20) { gameOver(); }
                }
            }

            function drawShip() {
                const shipX = canvas.width / 2; const shipY = canvas.height - 30;
                ctx.fillStyle = '#ff863d'; ctx.beginPath(); ctx.moveTo(shipX, shipY); ctx.lineTo(shipX - 20, shipY + 30); ctx.lineTo(shipX + 20, shipY + 30); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#2C3E50'; ctx.beginPath(); ctx.arc(shipX, shipY + 20, 8, 0, Math.PI * 2); ctx.fill();
            }
            function shootLaser(targetX, targetY) {
                ctx.strokeStyle = '#ff863d'; ctx.lineWidth = 3; ctx.shadowColor = '#ff863d'; ctx.shadowBlur = 20;
                ctx.beginPath(); ctx.moveTo(canvas.width / 2, canvas.height - 40); ctx.lineTo(targetX + 20, targetY - 10); ctx.stroke(); ctx.shadowBlur = 0; ctx.lineWidth = 1;
            }
            function spawnWord() {
                const text = techWords[Math.floor(Math.random() * techWords.length)];
                const x = Math.random() * (canvas.width - 150) + 20;
                activeWords.push(new FallingWord(text, x, -20));
            }
            function gameLoop(timestamp) {
                if (!gameRunning) return;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (timestamp - lastSpawnTime > spawnRate) { spawnWord(); lastSpawnTime = timestamp; }
                activeWords.forEach((word, index) => {
                    word.update(); word.draw();
                    if (word.finished) { activeWords.splice(index, 1); }
                });
                drawShip();
                if (gameRunning) { animationId = requestAnimationFrame(gameLoop); }
            }
            function levelUp() {
                level++; fallSpeed += 0.2; spawnRate = Math.max(800, spawnRate - 200); levelEl.innerText = level;
            }
            function gameOver() {
                typing.hidden=true; gameRunning = false; lockedTarget = null; cancelAnimationFrame(animationId);
                ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.textAlign='center'; ctx.font = 'bold 40px Manrope, sans-serif'; ctx.fillStyle = '#ff4757'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2); ctx.textAlign='left';
                msgEl.innerText = `Missão falhou! Pontuação final: ${score}. Tente novamente.`;
                startBtn.innerText = 'Reiniciar Missão'; startBtn.style.display = 'inline-block';
            }
            function startGame() {
                if (gameRunning) return;
                activeWords = []; lockedTarget = null; score = 0; level = 1; fallSpeed = 1; spawnRate = 2000;
                scoreEl.innerText = score; levelEl.innerText = level; msgEl.innerText = '';
                gameRunning = true; lastSpawnTime = performance.now();
                startBtn.style.display = 'none'; typing.hidden=false; typing.focus({preventScroll:true}); requestAnimationFrame(gameLoop);
            }

            // Função auxiliar para processar o acerto
            function processCorrectHit(word) {
                word.typedIndex++;
                shootLaser(word.x, word.y);
                if (word.typedIndex === word.text.length) {
                    word.finished = true;
                    score += word.text.length * 10;
                    scoreEl.innerText = score;
                    if (score > 0 && score % 200 === 0) levelUp();
                    lockedTarget = null; // Destrava quando termina a palavra
                }
            }

            // Lógica de Controle com Trava de Mira
            const typing=document.querySelector('#typing');
typing.addEventListener('input',e=>{for(const key of typing.value) hit(key);typing.value=''});
function hit(key){
                if (!gameRunning) return;
                const pressedKey = key.toUpperCase();
                
                // 1. Se já temos um alvo travado, só verifica ele
                if (lockedTarget) {
                    if (lockedTarget.text[lockedTarget.typedIndex] === pressedKey) {
                        processCorrectHit(lockedTarget);
                    }
                    return; // Ignora outras palavras se já estiver travado
                }

                // 2. Se não temos alvo, procura o mais próximo do chão que começa com a letra
                let potentialTargets = activeWords
                    .filter(w => w.typedIndex === 0 && w.text.startsWith(pressedKey))
                    .sort((a, b) => b.y - a.y);

                if (potentialTargets.length > 0) {
                    lockedTarget = potentialTargets[0]; // Trava no mais próximo
                    processCorrectHit(lockedTarget);
                }
            }

            startBtn.addEventListener('click', startGame);
            drawShip();
            ctx.textAlign='center'; ctx.font = '20px Manrope, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText('Clique em Iniciar Missão', canvas.width/2, canvas.height/2); ctx.textAlign='left';
        })();
        
const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
// Slowly overlapping chords and an original four-note motif.
let audio, timer, bar=0;
function playBar(){
  const notes=[[50,57,64,65,81],[46,53,60,65,76],[41,53,60,67,72],[48,55,62,64,79]][bar++%4];
  notes.forEach((note,i)=>{
    const start=audio.currentTime+i*.4;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.frequency.value=440*2**((note-69)/12);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(i>2?.024:.055,start+(i===4?.08:1.4));
    gain.gain.exponentialRampToValueAtTime(.0001,start+7);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);osc.stop(start+7);
  });
}
$('#sound').onclick=()=>{
  if(audio){
    clearInterval(timer);
    audio.close();audio=null;
  }else{
    audio=new AudioContext();
    audio.resume();
    playBar(); timer=setInterval(playBar,4600);
  }
  $('#sound').setAttribute('aria-pressed',!!audio);
  $('#state').textContent=audio?'Som on':'Som off';
};

// Each anchor is a physical scroll position on one continuous flight.
const stops = [...all('main section')], last = stops.length-1;
const nav=$('#links'), menu=$('#menu'), atlas=$('#atlas'), sky=$('#sky');
const ctx=sky.getContext('2d',{alpha:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,t)=>a+(b-a)*t;
const tau=Math.PI*2;
const colors=['#ffb369','#72ffce','#7dcaff','#ffd699','#98f1ff','#ad9bff','#ffac86','#a1c7ff','#fc9cda','#87f5f0','#ffc177','#ffa6a6','#91c7ff','#c4afff','#ffda88','#a4fff7','#99c4ff','#ff99c1'];
const textures={};
for(const key of ['horizon','nebula','sun','eclipse','orbit']){
  const img=new Image();
  img.src='assets/'+key+'.webp';
  textures[key]=img;
  img.onload=()=>dirty=true;
}
const pins=[], panels=[], entries=[];
stops.forEach((s,i)=>{
  const a=document.createElement('a');
  a.href='#'+s.id;
  const no=document.createElement('small');
  no.textContent=String(i).padStart(2,'0');
  a.append(no,s.dataset.name);nav.append(a);entries.push(a);
  if(s.dataset.name.length>17) s.classList.add('long');
  panels.push(s.firstElementChild);
  if(i>=2 && i<=19){
    const pin=document.createElement('a');
    pin.href=a.hash;
    const name=document.createElement('span');
    name.textContent=s.dataset.name;
    pin.className=i===2?'primary':i>8?'minor':'';
    pin.append(name);atlas.append(pin);pins[i]=pin;
    pin.onpointerenter=()=>{hover=i;dirty=true;chime(i)};
    pin.onpointerleave=()=>{hover=-1;dirty=true};
  }
});
function showNav(open){
  nav.hidden=!open;
  menu.setAttribute('aria-expanded',open);
  menu.firstChild.textContent=open?'Fechar ':'Índice ';
  if(open) entries[active]?.focus({preventScroll:true});
}
menu.onclick=()=>showNav(nav.hidden);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){showNav(false);menu.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a) return;
  const dest=document.getElementById(a.hash.slice(1));
  if(!dest) return;
  e.preventDefault();showNav(false);
  history.pushState(null,'',a.hash);
  window.scrollTo({top:dest.offsetTop,behavior:reduced.matches?'instant':'smooth'});
});
function chime(i){
  if(!audio)return;
  const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
  const steps=[0,3,5,7,10];
  const n=(i+15)%17;
  osc.frequency.value=146.83*2**(Math.floor(n/5)+steps[n%5]/12);
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.043,t+.04);
  gain.gain.exponentialRampToValueAtTime(.0001,t+2.5);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+2.6);
}

let w,h,m,phone,offsets,active=-1,hover=-1,dirty=true,px=0,py=0,tx=0,ty=0;
let previous=0, clock=0, travel=null, lastNote=0;
const cloud=Array.from({length:1500},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const bodies=[];
function resize(){
  w=sky.clientWidth;h=sky.clientHeight;m=Math.min(w,h);
  phone=matchMedia('(max-width:760px) and (orientation:portrait)').matches;
  const d=Math.min(1.4,devicePixelRatio,2100/Math.max(w,h));
  sky.width=Math.round(w*d);sky.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
  offsets=stops.map(s=>s.offsetTop);
  bodies[0]=bodies[1]=bodies[2]={x:0,y:0,z:0};
  // Orbital coordinates are shared by the overview and close approaches.
  for(let i=3;i<last;i++){
    const inner=i<=8, outer=i<=19, count=inner?6:outer?11:6;
    const a=((inner?i-3:outer?i-9:i-20)/count)*tau+(inner?-Math.PI/3:outer?-.44:-1);
    const rx=(inner?.254:outer?.413:.68)*w, ry=(inner?.197:outer?.317:.57)*h;
    bodies[i]={x:Math.cos(a)*rx,y:Math.sin(a)*ry,z:Math.sin(2*a)*.09};
  }
  bodies[last]={x:0,y:0,z:0};
  dirty=true;
}
window.addEventListener('resize',resize);
window.addEventListener('scroll',()=>dirty=true,{passive:true});
window.addEventListener('pointermove',e=>{
  tx=e.clientX/w-.5;ty=e.clientY/h-.5;
},{passive:true});
reduced.onchange=()=>{px=py=0;dirty=true};
resize();
function texture(key,x,y,size,alpha=1,angle=0,ratio=1){
  const im=textures[key];
  if(!im.naturalWidth||alpha<=.001)return;
  ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);
  ctx.globalAlpha=clamp(alpha);ctx.drawImage(im,-size/2,-size*ratio/2,size,size*ratio);ctx.restore();
}
function glow(x,y,r,color,amount){
  if(r<=0||amount<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.2,color+'88');g.addColorStop(.55,color+'29');g.addColorStop(1,color+'00');
  ctx.globalAlpha=clamp(amount);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}
function star(x,y,r,color,strength=1){
  glow(x,y,r*8,color,.36*strength);glow(x,y,r*3,color,.97*strength);
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp(strength);
  ctx.fillStyle='#fff8ee';
  for(let j=0;j<2;j++){
    const L=r*(j?5:10);
    ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,-.13*r);ctx.lineTo(L,0);ctx.lineTo(0,.13*r);ctx.fill();
    ctx.rotate(Math.PI/2);
  }
  ctx.beginPath();ctx.arc(0,0,r*.64,0,tau);ctx.fill();ctx.restore();
}
function dust(t,run,tunnel,cx,cy){
  ctx.lineCap='round';
  const phase=run*.115+t*.000004;
  for(let j=0;j<(phone?730:cloud.length);j++){
    const [u,v,k,b]=cloud[j], depth=1-((k+phase)%1);
    const scale=.86/(.1+depth);
    let x=cx+(u-.5)*w*1.75*scale+px*scale*21;
    let y=cy+(v-.5)*h*1.75*scale+py*scale*21;
    const streak=tunnel*(.11+b*.27);
    if(tunnel>.001){
      const angle=u*tau+run*.62;
      const radius=(.023+v*v*.72)*m*scale;
      x=mix(x,cx+radius*Math.cos(angle),tunnel);
      y=mix(y,cy+radius*Math.sin(angle),tunnel);
    }
    if(x<0||x>w||y<0||y>h)continue;
    const radius=clamp((.15+b**6*.84)*scale,.38,2.1);
    ctx.globalAlpha=clamp((1-depth)*1.8+.14)*(.66+.3*Math.sin(b*350+t*.0012));
    ctx.fillStyle=ctx.strokeStyle=b<.35?'#ffc697':b<.7?'#adcfff':'#ffffff';
    if(streak>.002){
      ctx.lineWidth=radius;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+(x-cx)*streak,y+(y-cy)*streak);ctx.stroke();
    }else ctx.fillRect(x,y,radius*1.5,radius*1.5);
  }
  ctx.globalAlpha=1;
}
function portal(p,t){
  const zoom=smooth((p-.025)/.66),fade=1-smooth((p-.5)/.22);
  const y=h*mix(phone?.355:.375,.5,zoom);
  const span=(phone?Math.min(w*1.68,h*.96):Math.min(w*1.13,h*1.56));
  const size=span*(reduced.matches?1:1/(1-.922*zoom));
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  const shadow=ctx.createRadialGradient(w/2,y,0,w/2,y,size*.19);
  shadow.addColorStop(0,'#000000');shadow.addColorStop(.77,'#000000');shadow.addColorStop(1,'#00000000');
  ctx.fillStyle=shadow;ctx.globalAlpha=fade;ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation='screen';
  texture('horizon',w/2+px*10,y+py*9,size,fade,.105+Math.sin(t*.00019)*.025+(reduced.matches?0:zoom*1.6));
  ctx.restore();
}
// Camera follows the same bodies at every scale, pulling back between stars.
function camera(i){
  if(i<2)return {x:0,y:0,z:1,u:.5,v:.435};
  const b=bodies[i];
  if(i===last)return {x:0,y:0,z:1.52,u:.5,v:.32};
  return {...b,z:i===2?3.15:4.8,u:phone?.5:.734,v:phone?(i===25?.33:.275):.5};
}
// Local orbital systems. Each star keeps its own inclination, period and satellites.
function system(i,x,y,r,t,color,alpha){
  const n=i-9, phase=t*.00014, angle=(n*2.39)%Math.PI;
  const core=r*(.35+.052*(n%5));
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  if(i>21){
    texture(i===23?'orbit':'eclipse',0,0,r*3.6,alpha,phase*.25);
  }else if(i===21){
    star(0,0,r*.22,color,alpha);
  }else{
    glow(0,0,r*1.6,color,alpha*.52);
    texture('sun',0,0,core*4,alpha*.92,phase);
    ctx.globalAlpha=alpha;
    const hot=ctx.createRadialGradient(0,0,0,0,0,core*1.3);
    hot.addColorStop(0,'#ffffff');hot.addColorStop(.78,color);hot.addColorStop(1,color+'00');
    ctx.fillStyle=hot;
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=alpha*.44;
    ctx.fillRect(-core*1.3,-core*1.3,core*2.6,core*2.6);
    ctx.globalCompositeOperation='screen';
    if(n%3===1){
      const bx=Math.cos(phase*2)*r*.87,by=Math.sin(phase*2)*r*.87;
      texture('sun',bx,by,core*1.44,alpha,-phase);
      star(bx,by,core*.16,color,alpha);
    }
  }
  for(let j=0;j<(i===21?5:2+n%4);j++){
    ctx.save();
    const radius=r*(.77+.153*j), tilt=i===21?1:.23+.12*((n+j)%5);
    ctx.rotate(i===21?0:j*(n%2?.14:.62)+phase*.14);
    ctx.strokeStyle=color;ctx.globalAlpha=alpha*.46;ctx.lineWidth=.7;
    ctx.beginPath();ctx.ellipse(0,0,radius,radius*tilt,0,0,tau);ctx.stroke();
    const a=phase*(2.5-j*.36)+j*2.45+n;
    const sx=radius*Math.cos(a),sy=radius*tilt*Math.sin(a);
    star(sx,sy,Math.max(2.5,r*.03),color,alpha);
    if(i===21){
      ctx.translate(sx,sy);ctx.rotate(-angle);
      ctx.font='bold '+clamp(w*.009,10,16)+'px monospace';
      ctx.textAlign='center';ctx.fillStyle='#fff';ctx.globalAlpha=alpha;
      ctx.fillText(['Python','JavaScript','VBA','Excel','SQL'][j],0,-10);
    }
    ctx.restore();
  }
  // Particle belts with a separate phase for each grain.
  if(i<20&&n%3!==1){
    ctx.fillStyle=color;
    for(let k=0;k<650;k++){
      const [u,v,b]=cloud[k];
      const rad=r*(.8+v*.49);
      const a=u*tau+phase/(rad/r);
      ctx.globalAlpha=b*.76*alpha;
      ctx.fillRect(rad*Math.cos(a),rad*Math.sin(a)*(.22+.08*(n%5))+k%6,1.45,1.45);
    }
  }
  ctx.restore();
}

function universe(p,t){
  const low=Math.floor(p),high=Math.min(low+1,last);
  const a=camera(low),b=camera(high),f=smooth((p-low-.21)/.58);
  const blend=key=>mix(a[key],b[key],f);
  const zoom=blend('z')*(1-(low>=2?.59:.22)*Math.sin(f*Math.PI));
  const cx=blend('u')*w,cy=blend('v')*h;
  const opacity=smooth((p-.64)/.31);
  const map=1-smooth((Math.abs(p-1)-.19)/.28);
  const points=bodies.map((b,i)=>{
    const depth=zoom/(1+b.z*.85);
    return {x:cx+(b.x-blend('x'))*depth+px*12,y:cy+(b.y-blend('y'))*depth+py*10};
  });
  ctx.save();
  ctx.strokeStyle='#c2dbff';ctx.lineWidth=.8;
  for(const [start,end] of [[3,8],[9,19],[20,25]]){
    ctx.beginPath();
    for(let i=start;i<=end;i++){
      const q=points[i],n=points[i===end?start:i+1],prev=points[i===start?end:i-1],after=points[i>=end-1?start+i-end+1:i+2];
      if(i===start)ctx.moveTo(q.x,q.y);
      ctx.bezierCurveTo(q.x+(n.x-prev.x)/5.6,q.y+(n.y-prev.y)/5.6,n.x-(after.x-q.x)/5.6,n.y-(after.y-q.y)/5.6,n.x,n.y);
    }
    ctx.globalAlpha=opacity*(.13+.2*map);ctx.stroke();
  }
  // Follow the luminous path from the last star to the next.
  if(low>=2){
    const q=points[low],end=points[high];
    const mx=(q.x+end.x)/2+(end.y-q.y)*.14,my=(q.y+end.y)/2-(end.x-q.x)*.14;
    const k=1-f;
    ctx.strokeStyle=colors[(low-2)%colors.length];ctx.globalAlpha=.36*Math.sin(f*Math.PI);
    ctx.setLineDash([2,5]);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(mx,my,end.x,end.y);ctx.stroke();
    star(k*k*q.x+2*k*f*mx+f*f*end.x,k*k*q.y+2*k*f*my+f*f*end.y,6,ctx.strokeStyle,Math.sin(f*Math.PI));
  }
  ctx.restore();
  for(let i=2;i<last;i++){
    const {x,y}=points[i],dist=Math.abs(p-i);
    const focus=1-smooth((dist-.23)/.37);
    const color=colors[(i-2)%colors.length];
    if(pins[i]&&map>.01) {
      pins[i].style.left=x+'px';pins[i].style.top=y+'px';
    }
    if(x<-m||x>w+m||y<-m||y>h+m)continue;
    if(i===2){
      const r=m*.058*zoom*(phone?.84:1);
      glow(x,y,r*4,'#ff862c',opacity*.6);
      texture('sun',x,y,r*4,opacity,t*.000045);
      if(focus<.75)star(x,y,r*.42,'#ffad69',opacity*(1-focus)*.68);
    }else{
      const r=(i<=8?6:3.5)*Math.min(1,m/570)*Math.sqrt(zoom)*(hover===i?1.8:1);
      if(focus>0){
        const rad=Math.min(m*(phone?.25:.225),phone?h*.145:w*.15);
        glow(x,y,rad*2.3,color,focus*.69);
        if(i>8 && i!==20 && i!==25){
          system(i,x,y,rad,t,color,focus);
        }
        if(i===20){
          ctx.save();ctx.translate(x,y);
          for(let k=0;k<9;k++){
            ctx.beginPath();ctx.strokeStyle=color;ctx.globalAlpha=focus*.54;ctx.lineWidth=1.3;
            for(let j=0;j<=220;j++){
              const angle=tau*j/220;
              const len=rad*(.59+.037*k+.07*Math.sin(6*angle+t*.001+k*.2)+.045*Math.cos(12*angle-t*.0012+k*.6));
              ctx.lineTo(len*Math.cos(angle),len*Math.sin(angle));
            }
            ctx.stroke();
          }ctx.restore();
        }
      }
      star(x,y,r*(1+.09*Math.sin(t*.002+i)),color,opacity*(i>8&&i!==20?1-focus*.78:1));
    }
  }
  atlas.style.opacity=map;
  atlas.hidden=map<.32;
}
function display(p){
  const next=Math.round(p);
  if(active!==next){
    if(active===25)document.dispatchEvent(new Event('leavegame'));
    if(active>=0){
      entries[active].removeAttribute('aria-current');
      stops[active].classList.remove('current');
    }
    active=next;
    if(active>=2&&performance.now()-lastNote>180){chime(active);lastNote=performance.now()}
    entries[active].setAttribute('aria-current','location');
    stops[active].classList.add('current');
    $('#location').textContent=active?stops[active].dataset.name:'Pindoretama · CE';
    $('#guide').textContent=active?'Continue a viagem':'Role para atravessar';
    $('#guide').hidden=active===last;
    document.documentElement.style.setProperty('--accent',colors[Math.max(0,active-2)%colors.length]);
  }
  panels.forEach((panel,i)=>{
    const d=i-p;
    const alpha=i===0?1-smooth((p-.04)/.27):i===1&&p<1?smooth((p-.72)/.21):1-smooth((Math.abs(d)-.26)/.235);
    if(alpha<=0){
      if(panel.style.visibility!=='hidden')panel.style.visibility='hidden';
      return;
    }
    panel.style.visibility='visible';
    panel.style.opacity=alpha;
    panel.style.transform=reduced.matches?'none':'translateY('+(d*(i?17:64))+'vh) scale('+(i?1-d*.08:1+p)+')';
  });
  $('#distance').textContent=(p*4.17).toFixed(2).replace('.',',')+' AL';
  $('.track div').style.transform='scaleX('+p/last+')';
}
function frame(now){
  requestAnimationFrame(frame);
  const delta=now-previous;
  if(!dirty&&(reduced.matches||delta<32))return;
  previous=now;
  if(!reduced.matches){
    clock+=Math.min(delta,65);
    px+=.065*(tx-px);py+=.065*(ty-py);
  }
  let lo=0;
  while(lo<last-1&&offsets[lo+1]<=scrollY)lo++;
  const target=lo+clamp((scrollY-offsets[lo])/(offsets[lo+1]-offsets[lo]));
  if(travel===null||reduced.matches||Math.abs(target-travel)<.001)travel=target;
  else travel=mix(travel,target,1-Math.exp(-Math.min(delta,72)/93));
  const p=travel;
  if(dirty)display(p);
  dirty=travel!==target;
  const tunnel=reduced.matches?0:smooth((p-.29)/.32)*(1-smooth((p-.62)/.33));
  const run=reduced.matches?0:p+smooth((p-.3)/.55)*3.5;
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#020309';ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation='screen';
  const bg=Math.max(w,h*1.75)*1.4;
  texture('nebula',w/2+Math.sin(run*.7)*bg*.095+px*22,h/2+Math.cos(run*.6)*bg*.042+py*20,bg,.66-.34*tunnel,Math.sin(run*.3)*.129,1/1.75);
  dust(clock,run,tunnel,w/2,h/2);
  if(p<.73)portal(p,clock);
  if(tunnel>0){
    glow(w/2,h/2,m*.44,'#7166ff',tunnel*.62);
    star(w/2,h/2,m*.06*tunnel**3,'#bcd7ff',tunnel);
  }
  if(p>.64)universe(p,clock);
  else atlas.hidden=true;
  if(p>1.38&&p<last-.55){
    const shade=ctx.createLinearGradient(0,0,phone?0:w,phone?h:0);
    shade.addColorStop(0,phone?'#01030a00':'#01030adc');
    shade.addColorStop(.44,phone?'#01030a44':'#01030aac');
    shade.addColorStop(1,phone?'#01030adf':'#01030a00');
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=shade;
    ctx.globalAlpha=smooth((p-1.38)/.35)*smooth((last-.55-p)/.33);
    ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
  }
}
requestAnimationFrame(frame);

// Only coast through the small unreadable gap between two destinations.
// The opening tunnel remains freely scrubbable, even at very low speeds.
let resting, touched=false, direction=1, lastScroll=scrollY;
function coast(){
  clearTimeout(resting);
  if(reduced.matches||touched||!nav.hidden||scrollY<offsets[1])return;
  resting=setTimeout(()=>{
    let i=1;
    while(i<last-1&&offsets[i+1]<=scrollY)i++;
    const length=offsets[i+1]-offsets[i],f=(scrollY-offsets[i])/length;
    if(f>.335&&f<.665){
      window.scrollTo({top:offsets[i]+length*(direction>0?.81:.19),behavior:'smooth'});
    }
  },260);
}
window.addEventListener('touchstart',()=>{touched=true;clearTimeout(resting)},{passive:true});
for(const event of ['touchend','touchcancel']){
  window.addEventListener(event,()=>{touched=false;coast()},{passive:true});
}
window.addEventListener('scroll',()=>{
  direction=Math.sign(scrollY-lastScroll);
  lastScroll=scrollY;coast();
},{passive:true});
