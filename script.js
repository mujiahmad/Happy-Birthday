const envelope = document.getElementById('envelope');
const card = document.getElementById('card');

envelope.addEventListener('click', () => {
  envelope.classList.add('open');

  setTimeout(() => {
    card.scrollIntoView({ behavior: 'smooth' });
  }, 800);
});
/* ---------- Toples catatan ---------- */
const notes = [
  { icon: '⭐', title: 'Bintang',   text: 'Kamu pantas bersinar, di mana pun kamu berada.' },
  { icon: '🎁', title: 'New Chapter', text: 'Semoga babak baru hidupmu jadi yang paling kamu suka.' },
  { icon: '⚡', title: 'Strength',  text: 'Semoga kamu selalu punya kekuatan di hari yang berat.' },
  { icon: '❤️', title: 'Love',      text: 'Semoga kamu dikelilingi orang-orang yang tulus.' },
  { icon: '🌸', title: 'Calm',      text: 'Semoga hatimu selalu tenang dan ringan.' },
  { icon: '☀️', title: 'Happiness', text: 'Semoga ada hal kecil yang bikin kamu senyum tiap hari.' },
  { icon: '🍀', title: 'Luck',      text: 'Semoga keberuntungan selalu menemanimu.' },
  { icon: '🎵', title: 'Joy',       text: 'Semoga hidupmu penuh lagu favorit dan kabar baik.' }
];

const { Engine, Bodies, Body, Composite } = Matter;

const jar = document.getElementById('jar');
const JAR_W = 174;   // lebar dalam toples
const JAR_H = 254;   // tinggi dalam toples
const TILE = 44;

const engine = Engine.create();

// dinding toples (lantai, kiri, kanan), tanpa atap
Composite.add(engine.world, [
  Bodies.rectangle(JAR_W / 2, JAR_H + 25, JAR_W + 100, 50, { isStatic: true }),
  Bodies.rectangle(-25, -500, 50, 2000, { isStatic: true }),
  Bodies.rectangle(JAR_W + 25, -500, 50, 2000, { isStatic: true })
]);


const tiles = [];
let jarActive = false;

notes.forEach((note, i) => {
  const el = document.createElement('div');
  el.className = 'tile' + (i % 2 ? ' green' : '');
  el.textContent = note.icon;
  jar.appendChild(el);

  const body = Bodies.rectangle(
    30 + Math.random() * (JAR_W - 60),
    -20 - i * 55,
    TILE, TILE,
    { restitution: 0.4, friction: 0.3, angle: Math.random() * Math.PI }
  );
  Composite.add(engine.world, body);

  el.addEventListener('click', () => openNote(note));
  tiles.push({ el, body });
});

function loop() {
if (jarActive) Engine.update(engine, 1000 / 60);
  tiles.forEach(({ el, body }) => {
    el.style.transform =
      `translate(${body.position.x - TILE / 2}px, ${body.position.y - TILE / 2}px) rotate(${body.angle}rad)`;
  });
  requestAnimationFrame(loop);
}
loop();

function shake() {
  tiles.forEach(({ body }) => {
    Body.setVelocity(body, {
      x: (Math.random() - 0.5) * 24,
      y: -(6 + Math.random() * 4)
    });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.5);
  });
}

let shakeTimer;
let lastIndex = -1;

function shakeAndReveal() {
  shake();
  clearTimeout(shakeTimer);

  shakeTimer = setTimeout(() => {
    // pilih catatan acak, tapi tidak sama dengan yang tadi
    let i;
    do {
      i = Math.floor(Math.random() * notes.length);
    } while (i === lastIndex && notes.length > 1);

    lastIndex = i;
    openNote(notes[i]);
  }, 1500);
}

/* ---------- Popup ---------- */
const modal = document.getElementById('modal');

function openNote(note) {
  document.getElementById('mIcon').textContent = note.icon;
  document.getElementById('mTitle').textContent = note.title;
  document.getElementById('mText').textContent = note.text;
  modal.classList.add('show');
}

function closeNote() {
  modal.classList.remove('show');
}

document.getElementById('shake').addEventListener('click', shakeAndReveal);
document.getElementById('again').addEventListener('click', () => { closeNote(); shakeAndReveal(); });
document.getElementById('close').addEventListener('click', closeNote);
modal.addEventListener('click', (e) => { if (e.target === modal) closeNote(); });

/* ---------- Musik ---------- */
const music = document.getElementById('music');
const playBtn = document.getElementById('playBtn');
const disc = document.getElementById('disc');

function updatePlayer() {
  const playing = !music.paused;
  playBtn.textContent = playing ? '❚❚' : '▶';
  disc.classList.toggle('spin', playing);
}

playBtn.addEventListener('click', () => {
  if (music.paused) {
    music.play();
  } else {
    music.pause();
  }
});

music.addEventListener('play', updatePlayer);
music.addEventListener('pause', updatePlayer);

// mulai otomatis saat amplop pertama kali diklik
envelope.addEventListener('click', () => {
  music.play().catch(() => {});
}, { once: true });

/* ---------- Animasi per bagian ---------- */

// layar dikunci sampai amplop diklik
document.body.classList.add('locked');
envelope.addEventListener('click', () => {
  document.body.classList.remove('locked');
}, { once: true });

// elemen yang akan muncul saat discroll
const revealEls = document.querySelectorAll(
  '.photo-wrap, .title-row h2, .letter p, .notes h3, .note-sub, .jar-wrap, #shake'
);

revealEls.forEach(el => el.classList.add('reveal'));

// jeda kecil supaya foto dulu, baru judul
document.querySelector('.title-row h2').style.transitionDelay = '.25s';

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

revealEls.forEach(el => io.observe(el));

// kotak toples mulai jatuh saat toples terlihat
const jarObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    jarActive = true;
    jarObserver.disconnect();
  }
}, { threshold: 0.4 });

jarObserver.observe(jar);