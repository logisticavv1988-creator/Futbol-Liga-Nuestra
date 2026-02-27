// --- CONFIGURACIÓN INICIAL ---
const CLAVE_ADMIN = "jxnaaaa9AdminThePro"; // <--- CAMBIA TU CLAVE AQUÍ
let soyAdmin = false;

let data = JSON.parse(localStorage.getItem('ligaData')) || {
    players: [], teams: {}, live: { hScore: 0, aScore: 0, time: 0, events: [] }
};

let ticker = null;

// --- SEGURIDAD ---
function showSection(id) {
    if ((id === 'match' || id === 'admin') && !soyAdmin) {
        const pass = prompt("Acceso Restringido. Introduce la clave:");
        if (pass === CLAVE_ADMIN) {
            soyAdmin = true;
        } else {
            alert("Clave incorrecta.");
            return;
        }
    }
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    document.getElementById('sec-' + id).style.display = 'block';
    render();
}

// --- LÓGICA DE PARTIDO ---
function toggleTimer() {
    const btn = document.getElementById('timer-btn');
    if (ticker) {
        clearInterval(ticker);
        ticker = null;
        btn.innerText = "REANUDAR";
    } else {
        ticker = setInterval(() => { data.live.time++; updateClock(); }, 1000);
        btn.innerText = "PAUSAR";
    }
}

function updateClock() {
    const m = Math.floor(data.live.time / 60).toString().padStart(2, '0');
    const s = (data.live.time % 60).toString().padStart(2, '0');
    document.getElementById('timer').innerText = `${m}:${s}`;
}

function recordGoal() {
    const pIdx = document.getElementById('player-select').value;
    if (pIdx === "") return;
    
    const p = data.players[pIdx];
    p.goals = (p.goals || 0) + 1;
    
    const hName = document.getElementById('h-name').value;
    if (p.team === hName) data.live.hScore++;
    else data.live.aScore++;
    
    data.live.events.unshift(`${p.name} (${Math.floor(data.live.time/60)}')`);
    save();
}

function finalizeMatch() {
    if (!confirm("¿Deseas finalizar y sumar puntos a la tabla?")) return;
    const hN = document.getElementById('h-name').value;
    const aN = document.getElementById('a-name').value;

    if (!data.teams[hN]) data.teams[hN] = {pj:0, pts:0};
    if (!data.teams[aN]) data.teams[aN] = {pj:0, pts:0};

    data.teams[hN].pj++; data.teams[aN].pj++;
    if (data.live.hScore > data.live.aScore) data.teams[hN].pts += 3;
    else if (data.live.aScore > data.live.hScore) data.teams[aN].pts += 3;
    else { data.teams[hN].pts += 1; data.teams[aN].pts += 1; }

    data.live = { hScore: 0, aScore: 0, time: 0, events: [] };
    if(ticker) { clearInterval(ticker); ticker = null; }
    save();
    showSection('tables');
}

// --- ADMIN Y DATOS ---
function addPlayer() {
    const name = document.getElementById('new-player').value;
    const team = document.getElementById('new-team').value;
    if (name && team) {
        data.players.push({ name, team, goals: 0 });
        if (!data.teams[team]) data.teams[team] = { pj: 0, pts: 0 };
        save();
        document.getElementById('new-player').value = "";
        alert("Jugador registrado con éxito");
    }
}

function save() {
    localStorage.setItem('ligaData', JSON.stringify(data));
    render();
}

function render() {
    // Marcador
    document.getElementById('h-score').innerText = data.live.hScore;
    document.getElementById('a-score').innerText = data.live.aScore;
    updateClock();

    // Select jugadores
    document.getElementById('player-select').innerHTML = data.players
        .map((p, i) => `<option value="${i}">${p.name} (${p.team})</option>`).join('');

    // Logs de goles
    document.getElementById('event-log').innerHTML = data.live.events.length > 0 ? 
        data.live.events.map(e => `<p>⚽ ${e}</p>`).join('') : "<p style='color:#64748b'>No hay goles registrados</p>";

    // Tablas
    document.querySelector('#pos-table tbody').innerHTML = Object.entries(data.teams)
        .sort((a,b) => b[1].pts - a[1].pts)
        .map(([n, s]) => `<tr><td>${n}</td><td>${s.pj}</td><td>${s.pts}</td></tr>`).join('');

    document.querySelector('#goal-table tbody').innerHTML = [...data.players]
        .sort((a,b) => (b.goals || 0) - (a.goals || 0))
        .map(p => `<tr><td>${p.name}</td><td>${p.team}</td><td>${p.goals || 0}</td></tr>`).join('');

    // Ocultar botones si no es admin
    document.querySelectorAll('.admin-only').forEach(el => el.style.display = soyAdmin ? 'block' : 'none');
}

function clearData() { if(confirm("¿BORRAR TODO EL TORNEO?")) { localStorage.clear(); location.reload(); } }

render();