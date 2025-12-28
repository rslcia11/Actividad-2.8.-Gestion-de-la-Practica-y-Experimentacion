# Sistema de Partículas Interactivo - Canvas API

## 📝 Descripción
Sistema de partículas interactivo desarrollado con Vanilla JavaScript y la API Canvas de HTML5. Implementa tres tipos de interacciones diferentes con más de 50 elementos animados.

## 🎯 Características Implementadas

### 1. **Repulsión y Atracción**
- Las partículas reaccionan a la proximidad del cursor
- Implementa cálculo de distancia euclidiana (Teorema de Pitágoras)
- Aplica fuerzas vectoriales basadas en la distancia
- Las partículas cambian de color según cercanía al cursor

### 2. **Cambio Visual por Proximidad**
- Modificación dinámica del tamaño de partículas
- Transición suave de colores usando HSL
- Sistema de interpolación (lerp) para transiciones fluidas

### 3. **Creación con Gravedad**
- Clic del mouse genera nuevas partículas
- Simulación de gravedad (aceleración constante)
- Efecto de explosión con velocidades iniciales aleatorias
- Límite de partículas para optimizar rendimiento

### 4. **Efectos Visuales Adicionales**
- Conexiones dinámicas entre partículas cercanas
- Efecto de estela (trail) en el movimiento
- Animación de pulso en cada partícula
- Efecto de resplandor (glow) y highlight 3D

## 🚀 Cómo Probar

1. **Abre** `index.html` en tu navegador
2. **Mueve el mouse** sobre el canvas para ver el efecto de repulsión
3. **Haz clic** en cualquier parte para crear nuevas partículas con gravedad
4. **Usa los controles** en la esquina superior izquierda:
   - ⏸ Pausar/Reanudar la animación
   - 🔄 Reiniciar el sistema
   - ℹ Mostrar/ocultar información

## 🛠️ Tecnologías Utilizadas

- **HTML5 Canvas**: Para el renderizado gráfico
- **Vanilla JavaScript**: Sin dependencias externas
- **requestAnimationFrame**: Bucle de animación optimizado (60 FPS)
- **Programación Orientada a Objetos**: Clase Particle con métodos update() y draw()

## 📐 Conceptos Matemáticos Aplicados

### Distancia Euclidiana
```javascript
const distance = Math.sqrt(dx * dx + dy * dy);
```

### Vectores y Ángulos
```javascript
const angle = Math.atan2(dy, dx);
const forceX = Math.cos(angle) * force;
const forceY = Math.sin(angle) * force;
```

### Interpolación Lineal (Lerp)
```javascript
value += (target - value) * factor;
```

### Fricción
```javascript
velocity *= 0.98; // Reduce velocidad 2% por frame
```

## 📊 Rendimiento

- **Partículas iniciales**: 80
- **Máximo de partículas**: 150
- **FPS objetivo**: 60
- **Complejidad algoritmo de conexiones**: O(n²)

## 🎨 Estructura del Código
```
project/
│
├── index.html      # Estructura HTML
├── style.css       # Estilos minimalistas
├── script.js       # Lógica completa del sistema
└── README.md       # Este archivo
```

## 📋 Requisitos Cumplidos

✅ Uso exclusivo de Vanilla JavaScript (sin librerías externas)
✅ Mínimo 50 elementos (80 partículas iniciales)
✅ Clases/Objetos con propiedades propias
✅ requestAnimationFrame para animación
✅ Tres tipos de interacción implementadas
✅ Canvas responsive (evento resize)
✅ Código completamente documentado

## 👨‍💻 Autor

Desarrollado como proyecto académico para demostrar dominio de:
- Canvas API
- Programación orientada a objetos en JavaScript
- Matemáticas aplicadas a gráficos
- Optimización de rendimiento
- Eventos del DOM

## 📄 Licencia

Proyecto académico - Uso educativo

---

💡 **Tip**: Para mejor experiencia, usa el modo pantalla completa del navegador (F11)