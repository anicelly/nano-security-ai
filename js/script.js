// ANIMAÇÃO DOS CARDS

const cards = document.querySelectorAll('.feature-card');

cards.forEach((card, index) => {

  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';

  setTimeout(() => {

    card.style.transition = '0.6s ease';

    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';

  }, index * 200);

});

// EFEITO NAVBAR

window.addEventListener('scroll', () => {

  const navbar = document.querySelector('.navbar');

  if(window.scrollY > 50){

    navbar.style.boxShadow =
    '0 0 30px rgba(0,217,255,0.15)';

  }

  else{

    navbar.style.boxShadow = 'none';

  }

});

// EFEITO SCAN

const scanCircle = document.querySelector('.scan-circle');

setInterval(() => {

  scanCircle.style.boxShadow =
  '0 0 35px rgba(0,217,255,0.35)';

  setTimeout(() => {

    scanCircle.style.boxShadow =
    '0 0 10px rgba(0,217,255,0.10)';

  }, 500);

}, 2000);

// TEXTO DINÂMICO IA

const phrases = [

  'Analisando ameaças...',
  'Firewall protegido.',
  'Monitoramento em tempo real.',
  'IA detectando padrões suspeitos.',
  'Sistema operacional seguro.',
  'Escaneando acessos.',
  'Proteção ativa.'
];

const panelTop = document.querySelector('.panel-top');

let index = 0;

setInterval(() => {

  index++;

  if(index >= phrases.length){
    index = 0;
  }

  panelTop.innerHTML = `
    <span class="online"></span>
    ${phrases[index]}
  `;

}, 3000);