// ============================================
// SISTEMA DE PARTÍCULAS INTERACTIVO
// Canvas API con JavaScript Vanilla
// ============================================

// Referencias globales
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const infoBtn = document.getElementById('infoBtn');
const infoPanel = document.getElementById('infoPanel');
const particleCountEl = document.getElementById('particleCount');

// Estado de la aplicación
let particles = [];
let isPaused = false;
let animationId = null;
const mouse = { x: 0, y: 0 };

/**
 * Configura el tamaño del canvas para que coincida con la ventana
 * Se ejecuta al cargar y al redimensionar
 */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

/**
 * Clase Partícula: Define cada elemento del sistema
 * 
 * Propiedades:
 * - x, y: posición actual en píxeles
 * - vx, vy: velocidad en ejes X e Y (píxeles por frame)
 * - radius: tamaño de la partícula en píxeles
 * - color: color base en formato HSL
 * - originalRadius: tamaño original para poder restaurarlo después de cambios
 * - hue: valor de matiz (0-360) para manipulación de color
 * - pulsePhase: fase actual de la animación de pulso
 */
class Particle {
    constructor(x, y) {
        // Si no se proporciona posición, usar una aleatoria
        this.x = x !== undefined ? x : Math.random() * canvas.width;
        this.y = y !== undefined ? y : Math.random() * canvas.height;
        
        // Velocidad inicial aleatoria entre -1 y 1 píxeles por frame
        // Math.random() genera [0,1), restamos 0.5 para obtener [-0.5,0.5), multiplicamos por 2 para [-1,1)
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        
        // Tamaño aleatorio entre 2 y 8 píxeles
        this.radius = Math.random() * 6 + 2;
        this.originalRadius = this.radius;
        
        // Color HSL: matiz aleatorio (0-360), saturación 70%, luminosidad 60%
        // HSL facilita la manipulación de colores comparado con RGB
        this.hue = Math.random() * 360;
        this.color = `hsl(${this.hue}, 70%, 60%)`;
        
        // Propiedades para efectos visuales
        this.opacity = 1;
        // Fase de pulso aleatoria para que no todas las partículas pulsen en sincronía
        this.pulsePhase = Math.random() * Math.PI * 2;
        
        // Bandera para identificar partículas con gravedad
        this.hasGravity = false;
    }

    /**
     * Actualiza la posición y propiedades de la partícula
     * Este método se llama en cada frame de animación
     * 
     * @param {number} mouseX - Posición X actual del cursor
     * @param {number} mouseY - Posición Y actual del cursor
     * 
     * Lógica implementada:
     * 1. Calcula distancia al cursor usando teorema de Pitágoras: d = √(dx² + dy²)
     * 2. Si está dentro del radio de influencia, aplica repulsión
     * 3. Aplica fricción para suavizar movimiento
     * 4. Actualiza posición según velocidad
     * 5. Maneja rebotes en los bordes
     */
    update(mouseX, mouseY) {
        // Calcular vector distancia al cursor
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        
        // Teorema de Pitágoras para calcular distancia euclidiana
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Radio de influencia del cursor en píxeles
        const maxDistance = 150;

        // ============================================
        // INTERACCIÓN 1: REPULSIÓN Y CAMBIO DE COLOR
        // ============================================
        if (distance < maxDistance) {
            // Calcular factor de fuerza normalizado (0 a 1)
            // Cuando distance = 0, force = 1 (máxima fuerza)
            // Cuando distance = maxDistance, force = 0 (sin efecto)
            const force = (maxDistance - distance) / maxDistance;
            
            // Calcular ángulo de la dirección cursor->partícula usando arcotangente
            // Math.atan2(dy, dx) devuelve el ángulo en radianes
            const angle = Math.atan2(dy, dx);
            
            // Aplicar fuerza de repulsión (negativa para alejar)
            // Descomponemos la fuerza en componentes X e Y usando trigonometría
            // cos(ángulo) da la componente X, sin(ángulo) da la componente Y
            const repulsionStrength = -5;
            this.vx += Math.cos(angle) * force * repulsionStrength;
            this.vy += Math.sin(angle) * force * repulsionStrength;
            
            // Cambiar color basado en distancia
            // Más cerca = más rojizo (hue cercano a 0)
            // Más lejos = más azulado (hue cercano a 360)
            this.hue = 360 * (distance / maxDistance);
            this.color = `hsl(${this.hue}, 80%, 60%)`;
            
            // Aumentar tamaño al acercarse al cursor
            // El tamaño crece hasta 50% más del original
            this.radius = this.originalRadius * (1 + (1 - distance / maxDistance) * 0.5);
        } else {
            // Restaurar gradualmente las propiedades originales
            // Interpolación lineal (lerp) con factor 0.05 para transición suave
            this.radius += (this.originalRadius - this.radius) * 0.05;
            
            // Color basado en posición horizontal para efecto arcoíris
            const targetHue = (this.x / canvas.width) * 360;
            this.hue += (targetHue - this.hue) * 0.02;
            this.color = `hsl(${this.hue}, 70%, 60%)`;
        }

        // Aplicar fricción (simula resistencia del aire)
        // Multiplicar por 0.98 reduce la velocidad un 2% cada frame
        this.vx *= 0.98;
        this.vy *= 0.98;

        // Aplicar gravedad si la partícula la tiene
        if (this.hasGravity) {
            // Aceleración gravitacional constante hacia abajo
            this.vy += 0.15;
        }

        // Actualizar posición basada en velocidad
        // Integración de Euler simple: nueva_pos = pos_actual + velocidad
        this.x += this.vx;
        this.y += this.vy;

        // ============================================
        // DETECCIÓN DE COLISIÓN CON BORDES
        // ============================================
        // Borde izquierdo o derecho
        if (this.x < 0 || this.x > canvas.width) {
            // Invertir velocidad horizontal (rebote)
            // Multiplicar por 0.8 simula pérdida de energía en el impacto
            this.vx *= -0.8;
            // Asegurar que la partícula esté dentro de los límites
            this.x = Math.max(0, Math.min(canvas.width, this.x));
        }
        
        // Borde superior o inferior
        if (this.y < 0 || this.y > canvas.height) {
            this.vy *= -0.8;
            this.y = Math.max(0, Math.min(canvas.height, this.y));
        }

        // Incrementar fase de pulso para animación continua
        this.pulsePhase += 0.05;
    }

    /**
     * Renderiza la partícula en el canvas
     * Dibuja tres capas:
     * 1. Resplandor externo (glow)
     * 2. Círculo principal
     * 3. Highlight para efecto 3D
     * 
     * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
     */
    draw(ctx) {
        // Calcular opacidad pulsante usando función seno
        // sin() oscila entre -1 y 1, agregamos constante para obtener rango útil
        const pulseOpacity = 0.3 + Math.sin(this.pulsePhase) * 0.1;
        
        // CAPA 1: Resplandor externo (glow effect)
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 4, 0, Math.PI * 2);
        // Modificar el color para hacerlo más oscuro y semitransparente
        const glowColor = this.color.replace('60%', '40%');
        ctx.fillStyle = glowColor.replace(')', `, ${pulseOpacity})`);
        ctx.fill();

        // CAPA 2: Círculo principal de la partícula
        ctx.beginPath();
        // arc(x, y, radio, ángulo_inicio, ángulo_fin)
        // Math.PI * 2 = 360 grados = círculo completo
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // CAPA 3: Highlight para efecto 3D (reflexión de luz)
        // Posicionado en la esquina superior izquierda del círculo
        ctx.beginPath();
        ctx.arc(
            this.x - this.radius * 0.3,  // Desplazar hacia la izquierda
            this.y - this.radius * 0.3,  // Desplazar hacia arriba
            this.radius * 0.4,           // Tamaño del highlight (40% del radio)
            0,
            Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();
    }
}

/**
 * Inicializa el sistema con 80 partículas en posiciones aleatorias
 * Limpia el array existente y crea nuevas instancias
 */
function initParticles() {
    particles = [];
    for (let i = 0; i < 80; i++) {
        particles.push(new Particle());
    }
    updateParticleCount();
}

/**
 * Dibuja líneas de conexión entre partículas cercanas
 * Crea efecto de red/malla visual
 * 
 * Algoritmo:
 * 1. Compara cada par de partículas (evitando duplicados con i < j)
 * 2. Calcula distancia euclidiana entre ellas
 * 3. Si están suficientemente cerca, dibuja una línea
 * 4. La opacidad de la línea disminuye con la distancia
 * 
 * Complejidad: O(n²) donde n es el número de partículas
 * 
 * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
 */
function drawConnections(ctx) {
    const maxDistance = 100;
    
    // Bucle anidado para comparar cada par de partículas
    for (let i = 0; i < particles.length; i++) {
        // Empezamos en i+1 para evitar comparaciones duplicadas y auto-comparaciones
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            
            // Calcular distancia entre las dos partículas
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Solo dibujar si están dentro del rango máximo
            if (distance < maxDistance) {
                // Calcular opacidad basada en distancia
                // Más cerca = más opaco (opacity cercana a 0.3)
                // Más lejos = más transparente (opacity cercana a 0)
                const opacity = (1 - distance / maxDistance) * 0.3;
                
                // Dibujar línea entre las dos partículas
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);  // Punto inicial
                ctx.lineTo(p2.x, p2.y);  // Punto final
                ctx.strokeStyle = `rgba(100, 150, 255, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

/**
 * Bucle principal de animación usando requestAnimationFrame
 * 
 * requestAnimationFrame es superior a setInterval porque:
 * 1. Se sincroniza con la tasa de refresco del monitor (normalmente 60 FPS)
 * 2. Se pausa automáticamente cuando la pestaña no está visible (ahorra CPU/batería)
 * 3. Proporciona un timestamp preciso para animaciones fluidas
 * 4. El navegador puede optimizar las operaciones de pintado
 * 
 * Este método se llama recursivamente a sí mismo en cada frame
 */
function animate() {
    if (!isPaused) {
        // Efecto de estela (trail effect):
        // En lugar de limpiar completamente el canvas (clearRect),
        // dibujamos un rectángulo semitransparente sobre todo
        // Esto deja un "rastro" de los frames anteriores
        ctx.fillStyle = 'rgba(10, 10, 20, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Actualizar y renderizar cada partícula
        particles.forEach(particle => {
            particle.update(mouse.x, mouse.y);
            particle.draw(ctx);
        });

        // Dibujar las conexiones entre partículas
        drawConnections(ctx);
        
        // Actualizar contador de partículas
        updateParticleCount();
    }

    // Solicitar el siguiente frame de animación
    // Guarda el ID para poder cancelar la animación después si es necesario
    animationId = requestAnimationFrame(animate);
}

/**
 * INTERACCIÓN 3: Crear partículas con gravedad al hacer clic
 * 
 * Maneja el evento de clic del mouse para generar nuevas partículas
 * Las partículas creadas tienen:
 * - Posición inicial en el punto de clic
 * - Velocidad inicial aleatoria con componente hacia arriba
 * - Gravedad aplicada constantemente
 * 
 * @param {MouseEvent} e - Evento de clic del mouse
 */
function handleClick(e) {
    // Obtener las coordenadas del canvas
    const rect = canvas.getBoundingClientRect();
    
    // Convertir coordenadas de la ventana a coordenadas del canvas
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Crear 5 nuevas partículas en la posición del clic
    for (let i = 0; i < 5; i++) {
        const particle = new Particle(x, y);
        
        // Velocidad inicial aleatoria más amplia para efecto de explosión
        particle.vx = (Math.random() - 0.5) * 8;
        // Componente Y negativa para lanzarlas hacia arriba inicialmente
        particle.vy = (Math.random() - 0.5) * 8 - 3;
        
        // Activar gravedad para estas partículas
        particle.hasGravity = true;
        
        particles.push(particle);
    }

    // Limitar el número total de partículas para mantener performance
    // Mantener solo las últimas 150 partículas si se excede el límite
    if (particles.length > 150) {
        particles = particles.slice(-150);
    }
}

/**
 * Rastrea la posición del mouse en tiempo real
 * Estas coordenadas se usan para las interacciones con las partículas
 * 
 * @param {MouseEvent} e - Evento de movimiento del mouse
 */
function handleMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
}

/**
 * Actualiza el contador de partículas en la UI
 */
function updateParticleCount() {
    if (particleCountEl) {
        particleCountEl.textContent = `Partículas: ${particles.length}`;
    }
}

/**
 * Alterna entre pausar y reanudar la animación
 */
function togglePause() {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? '▶ Reanudar' : '⏸ Pausar';
}

/**
 * Reinicia el sistema a su estado inicial
 */
function resetSystem() {
    // Cancelar animación actual si existe
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Reinicializar partículas
    initParticles();
    
    // Si estaba pausado, mantener pausado
    if (!isPaused) {
        animate();
    }
}

/**
 * Alterna la visibilidad del panel de información
 */
function toggleInfo() {
    infoPanel.classList.toggle('hidden');
}

// ============================================
// INICIALIZACIÓN Y EVENT LISTENERS
// ============================================

// Configurar canvas al cargar la página
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Event listeners para interacción del usuario
canvas.addEventListener('click', handleClick);
canvas.addEventListener('mousemove', handleMouseMove);

// Event listeners para controles
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetSystem);
infoBtn.addEventListener('click', toggleInfo);

// Iniciar el sistema
initParticles();
animate();

// Log de inicialización para debugging
console.log('✅ Sistema de partículas inicializado correctamente');
console.log(`📊 Partículas iniciales: ${particles.length}`);
console.log(`🎨 Canvas: ${canvas.width}x${canvas.height}px`);