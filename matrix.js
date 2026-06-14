
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

let animationFrameId = null;
let matrixActive = false;
let whiteFadeAlpha = 0;   
let isFadingOut = false;  

const letrasMatrix = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソ";
const fontSize = 16;
let columnas = 0;
let gotas = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columnas = Math.floor(canvas.width / fontSize);
    
    gotas = [];
    for (let x = 0; x < columnas; x++) {
        gotas[x] = Math.random() * -100; 
    }
}

function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0F0';
    ctx.font = fontSize + 'px monospace';

    for (let i = 0; i < gotas.length; i++) {
        const texto = letrasMatrix.charAt(Math.floor(Math.random() * letrasMatrix.length));
        
        const x = i * fontSize;
        const y = gotas[i] * fontSize;

        ctx.fillText(texto, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
            gotas[i] = 0;
        }

        gotas[i]++;
    }
    
    if (isFadingOut) {
        whiteFadeAlpha += 0.01;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${whiteFadeAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (whiteFadeAlpha >= 1) {
            matrixActive = false;
            isFadingOut = false;
            canvas.style.display = 'none';
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return; 

        }
    }
    
    animationFrameId = requestAnimationFrame(drawMatrix);
}

function activarEfectoMatrix() {
    if (matrixActive && !isFadingOut) return;

    matrixActive = true;
    isFadingOut = false;    
    whiteFadeAlpha = 0;     
    
    document.body.classList.add('matrix-active');
    canvas.style.display = 'block';
    
    resizeCanvas();
    drawMatrix();

    setTimeout(() => {
        desactivarEfectoMatrix();
    }, 3500); 
}

function desactivarEfectoMatrix() {
    isFadingOut = true; 
    
    document.body.classList.remove('matrix-active');
}

window.addEventListener('resize', () => {
    if (matrixActive) resizeCanvas();
});