# 🎮 Proyecto en Cascada - Línea de Producción

## 📋 Descripción

Juego educativo interactivo diseñado para enseñar la **Metodología en Cascada (Waterfall)** a través de la experiencia práctica. Los jugadores gestionan un proyecto de software que avanza por una línea de producción virtual con 5 estaciones fijas, tomando decisiones que impactan el resultado final.

## 🎯 Objetivos Educativos

El juego permite al estudiante:

- ✅ **Comprender** la secuencia rígida del modelo en cascada
- ⚠️ **Experimentar** el alto costo de errores tempranos detectados tarde
- 📄 **Valorar** la importancia de la documentación y validación
- 🔄 **Analizar** por qué Cascada funciona en proyectos estables y falla en cambiantes
- 🧠 **Aplicar** conceptos mediante decisiones estratégicas

### Niveles Cognitivos de Bloom Alcanzados
- ✔ Comprensión
- ✔ Aplicación
- ✔ Análisis
- ✔ Evaluación

## 🏗️ Estructura del Proyecto

```
Línea de Producción/
├── index.html              # Página principal
├── styles.css              # Estilos CSS
├── js/
│   ├── config.js          # Configuración global del juego
│   ├── gameState.js       # Gestión del estado del juego
│   ├── phases.js          # Definición de fases y decisiones
│   ├── uiController.js    # Controlador de interfaz de usuario
│   ├── main.js            # Inicialización del juego
│   └── scenes/
│       └── GameScene.js   # Escena principal de Phaser
└── README.md              # Este archivo
```

## 🎮 Mecánicas del Juego

### Fases del Modelo en Cascada

1. **📋 Requisitos**
   - Análisis de necesidades del cliente
   - Validación con stakeholders
   - Documentación de especificaciones

2. **📐 Diseño**
   - Arquitectura del sistema
   - Diseño técnico
   - Revisiones de calidad

3. **💻 Implementación**
   - Desarrollo del código
   - Estándares de programación
   - Documentación técnica

4. **🧪 Pruebas**
   - Detección de errores acumulados
   - Decisiones de corrección (parche vs. retrabajo)
   - Validación de calidad

5. **📦 Entrega**
   - Despliegue al cliente
   - Resultado final

### Sistema de Métricas

- **⏱ Tiempo**: Días invertidos en el proyecto (objetivo: 180 días)
- **💰 Costo**: Presupuesto gastado (límite: $200,000)
- **⭐ Calidad**: Estado técnico del producto (0-100%)
- **😊 Satisfacción**: Conformidad del cliente (0-100%)
- **📄 Documentación**: Nivel de documentación generada (0-100%)

### Consecuencias de Decisiones

#### Decisiones Tempranas (Requisitos/Diseño)
- ✅ **Inversión adecuada**: Previene errores costosos
- ⚠️ **Análisis superficial**: Genera errores críticos detectados tarde
- 🔄 **Costo multiplicador**: Errores × 2.5^(fases_pasadas)

#### Fase de Pruebas
- 🔍 **Detección de errores**: Se revelan problemas de fases anteriores
- 💸 **Corrección costosa**: Retrabajo cuesta 5x el costo base
- ⚡ **Parches rápidos**: Solución barata pero baja calidad

#### Resultados Finales
- ✅ **Proyecto Exitoso**: Puntuación ≥ 80
- ⚠️ **Aceptado con Reservas**: Puntuación 60-79
- ❌ **Proyecto Fallido**: Puntuación < 60

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura base
- **CSS3**: Estilos y animaciones
- **JavaScript (ES6+)**: Lógica del juego
- **Phaser 3**: Motor de juego para visualización de la línea de producción
- **Canvas API**: Renderizado gráfico

## 🚀 Instalación y Uso

### Requisitos
- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Conexión a internet (para cargar Phaser desde CDN)

### Ejecución

1. **Clonar o descargar el proyecto**
   ```bash
   git clone [URL_DEL_REPOSITORIO]
   cd "Línea de Producción"
   ```

2. **Abrir el juego**
   - Opción 1: Doble clic en `index.html`
   - Opción 2: Servidor local (recomendado)
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Node.js
     npx http-server
     ```
   - Navegar a `http://localhost:8000`

3. **¡Jugar!**
   - Lee las instrucciones de bienvenida
   - Toma decisiones en cada fase
   - Aprende de los resultados

## 📚 Lecciones Pedagógicas Clave

### Mensajes Educativos Implementados

1. **"En Cascada, los errores tempranos cuestan poco... los tardíos cuestan TODO"**
   - Demuestra el costo exponencial de errores detectados tarde

2. **"La rigidez del modelo hace imposible retroceder libremente"**
   - Ilustra la naturaleza secuencial e inflexible

3. **"Documentación completa es crítica en cada fase"**
   - Muestra la dependencia entre fases

4. **"Requisitos estables = Cascada exitosa | Requisitos cambiantes = Cascada problemática"**
   - Contexto de aplicación apropiada

### Comparación con Metodologías Ágiles

El juego prepara al estudiante para entender las diferencias:

| Cascada (Este Juego) | Ágil (Contraste) |
|---------------------|------------------|
| 🔒 Fases bloqueadas | 🔄 Iteraciones flexibles |
| 📄 Documentación exhaustiva | 💬 Comunicación constante |
| ⚠️ Errores tardíos = crisis | ✅ Corrección temprana = barato |
| 📊 Plan completo inicial | 🎯 Ajustes incrementales |

## 🎨 Elementos Visuales

- **Cinta transportadora animada**: Representa el flujo irreversible
- **Estaciones con iconos**: Identidad visual clara de cada fase
- **Producto visual**: Cambia según calidad (colores, etiquetas de error)
- **Sellos de fase cerrada**: Simboliza la imposibilidad de retroceder
- **Indicadores de estado**: Verde (OK), Amarillo (Advertencia), Rojo (Error)

## 🔧 Personalización

### Ajustar Dificultad

Editar `js/config.js`:
```javascript
// Presupuesto más generoso
budget: 300000,

// Más tiempo disponible
targetTime: 240,

// Reducir probabilidad de errores
ERROR_PROBABILITY: {
    SUPERFICIAL: 0.5, // era 0.7
    ...
}
```

### Añadir Nuevas Fases

1. Agregar en `CONFIG.PHASES` (config.js)
2. Crear decisiones en `PHASE_DECISIONS` (phases.js)
3. Ajustar `STATION_SPACING` para más estaciones

### Modificar Costos/Tiempos

En `js/config.js`:
```javascript
COSTS: {
    BASE_PHASE: 15000, // Cambiar base
    ERROR_MULTIPLIER: 3, // Más costoso
    ...
}
```

## 📊 Datos del Juego

### Parámetros por Defecto
- **Presupuesto**: $200,000
- **Tiempo objetivo**: 180 días
- **Fases**: 5 obligatorias
- **Decisiones por fase**: 2-3
- **Multiplicador de error**: 2.5x por fase

### Sistema de Puntuación
```
Puntuación Base: 100 puntos

Penalizaciones:
- Sobrepresupuesto: hasta -30 pts
- Retraso: hasta -20 pts
- Baja calidad: hasta -30 pts
- Cliente insatisfecho: hasta -20 pts

Bonificaciones:
- Documentación ≥80%: +10 pts
- Cero errores: +15 pts
```

## 🐛 Resolución de Problemas

### El juego no carga
- Verifica conexión a internet (Phaser se carga desde CDN)
- Abre la consola del navegador (F12) para ver errores
- Intenta con otro navegador

### Botones no responden
- Asegúrate de seleccionar TODAS las opciones antes de confirmar
- Verifica que JavaScript esté habilitado

### Gráficos no se ven bien
- Limpia la caché del navegador
- Ajusta el zoom a 100%
- Usa un navegador moderno actualizado

## 📖 Recursos Adicionales

### Metodología en Cascada
- [Wikipedia - Modelo en Cascada](https://es.wikipedia.org/wiki/Desarrollo_en_cascada)
- Royce, W. (1970). "Managing the Development of Large Software Systems"

### Comparación con Ágil
- Manifesto Ágil: https://agilemanifesto.org/iso/es/
- Scrum Guide: https://scrumguides.org/

## 🤝 Contribuciones

Ideas para mejoras:
- [ ] Modo comparativo (Cascada vs. Ágil)
- [ ] Múltiples escenarios (proyecto estable vs. cambiante)
- [ ] Sistema de logros/badges
- [ ] Modo multijugador competitivo
- [ ] Estadísticas detalladas por decisión
- [ ] Exportar informe PDF del proyecto

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso educativo.

## 👨‍💻 Autor

Desarrollado como herramienta educativa para la enseñanza de metodologías de desarrollo de software.

---

## 🎓 Uso en el Aula

### Para Docentes

**Antes del juego:**
1. Explicar brevemente el modelo en cascada (10 min)
2. Mencionar contextos de uso (proyectos con requisitos estables)

**Durante el juego:**
- Dejar que los estudiantes experimenten sin intervenir
- Observar patrones de decisión

**Después del juego:**
1. Discusión grupal sobre resultados
2. Comparar estrategias entre estudiantes
3. Introducir metodologías ágiles como contraste

### Actividades Complementarias

1. **Análisis de caso real**: Buscar proyectos fallidos por uso inadecuado de cascada
2. **Debate**: ¿Cuándo sí usar cascada? (ej: software embebido, proyectos regulados)
3. **Simulación inversa**: Diseñar un proyecto ideal para cascada

---

**¡Disfruta aprendiendo sobre metodologías de software de forma interactiva! 🚀**

