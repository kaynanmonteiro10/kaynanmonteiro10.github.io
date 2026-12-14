
        (function() {
            const canvas = document.getElementById('typer-canvas');
            const ctx = canvas.getContext('2d');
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
const menu = $('#menu');
function toggleMenu(open) {
  $('#links').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(!$('#links').classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});
all('.filter-btn').forEach(button => {
  button.setAttribute('aria-pressed',button.classList.contains('active'));
  button.onclick = () => {
    all('.filter-btn').forEach(item => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', item === button);
    });
    const filter = button.dataset.filter;
    all('.mini-project').forEach(item => item.hidden = filter !== 'all' && item.dataset.category !== filter);
  };
});

const titles = ['Horizonte','Eclipse','Órbita'];
let current = 0;
all('.scenes button').forEach((button,index) => {
  button.onclick = () => {
    current = (current + (index ? 1 : 2)) % 3;
    all('#bodies img').forEach((img,i) => img.classList.toggle('live',i===current));
    all('.ticks b').forEach((tick,i) => tick.classList.toggle('on',i===current));
    $('#scene').textContent = '0'+(current+1)+'  /  '+titles[current];
    document.documentElement.style.setProperty('--accent',['#ff813f','#8ecbff','#c8acff'][current]);
  };
});

// A sparse field of stars, with the central shadow kept clear.
const dust = $('#dust'), pen = dust.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let stars=[], frame, visible=true, last=0, pointerX=0,pointerY=0;
function resizeSky(){
  const box=dust.getBoundingClientRect(), body=$('#bodies').getBoundingClientRect();
  const ratio=Math.min(devicePixelRatio,2);
  dust.width=box.width*ratio;
  dust.height=box.height*ratio;
  pen.scale(ratio,ratio);
  stars=[];
  for(let i=0;i<box.width*box.height/1300;i++){
    const x=Math.random()*box.width,y=Math.random()*box.height;
    if(Math.hypot(x-body.left+box.left-body.width/2,y-body.top+box.top-body.height/2)<body.width*.158) continue;
    stars.push([x,y,.25+Math.random()**4*1.05,Math.random()*6.28]);
  }
  restart();
}
function draw(t){
  if(t-last>40 || !t){
    last=t;
    pen.clearRect(0,0,dust.width,dust.height);
    for(const [x,y,r,p] of stars){
      pen.globalAlpha=(.48+.29*Math.sin(t*.0008+p))*Math.min(1,r+.1);
      pen.fillStyle=p<2?'#ffbd8a':'white';
      pen.beginPath();
      pen.arc(x+pointerX*r,y+pointerY*r,r,0,Math.PI*2);
      pen.fill();
    }
  }
  if(visible && !motion.matches) frame=requestAnimationFrame(draw);
}
function restart(){cancelAnimationFrame(frame);draw(0)}
$('#inicio').addEventListener('pointermove', e=>{
  if(!motion.matches){
    pointerX=(e.clientX/innerWidth-.5)*16;
    pointerY=(e.clientY/innerHeight-.5)*16;
  }
});
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  restart();
}).observe(dust);
motion.addEventListener('change',restart);
window.addEventListener('resize',resizeSky);
resizeSky();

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
