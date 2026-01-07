// Configuración global del juego
const CONFIG = {
    // Fases del modelo en cascada
    PHASES: {
        REQUIREMENTS: {
            id: 'requirements',
            name: 'Requisitos',
            icon: '📋',
            description: 'Análisis y documentación de requisitos del proyecto',
            position: 0,
            color: 0x4CAF50
        },
        DESIGN: {
            id: 'design',
            name: 'Diseño',
            icon: '📐',
            description: 'Diseño arquitectónico y técnico del sistema',
            position: 1,
            color: 0x2196F3
        },
        IMPLEMENTATION: {
            id: 'implementation',
            name: 'Implementación',
            icon: '💻',
            description: 'Desarrollo y codificación del software',
            position: 2,
            color: 0xFF9800
        },
        TESTING: {
            id: 'testing',
            name: 'Pruebas',
            icon: '🧪',
            description: 'Verificación y validación del sistema',
            position: 3,
            color: 0x9C27B0
        },
        DELIVERY: {
            id: 'delivery',
            name: 'Entrega',
            icon: '📦',
            description: 'Despliegue y entrega al cliente',
            position: 4,
            color: 0xF44336
        }
    },

    // Costos base
    COSTS: {
        BASE_PHASE: 10000,
        ERROR_MULTIPLIER: 2.5,
        REWORK_MULTIPLIER: 5,
        PATCH_COST: 5000
    },

    // Tiempo base (en días)
    TIME: {
        BASE_PHASE: 30,
        REWORK_MULTIPLIER: 3
    },

    // Probabilidades de errores
    ERROR_PROBABILITY: {
        SUPERFICIAL: 0.7,
        ADEQUATE: 0.3,
        EXHAUSTIVE: 0.1,
        NO_VALIDATION: 0.6,
        PARTIAL_VALIDATION: 0.3,
        FULL_VALIDATION: 0.1
    },

    // Impacto en calidad
    QUALITY_IMPACT: {
        CRITICAL_ERROR: -30,
        MAJOR_ERROR: -15,
        MINOR_ERROR: -5,
        WARNING: -2,
        POOR_DOCUMENTATION: -10,
        QUICK_PATCH: -8
    },

    // Impacto en satisfacción del cliente
    SATISFACTION_IMPACT: {
        MISSED_REQUIREMENT: -25,
        LATE_DELIVERY: -15,
        BUGS_IN_PRODUCTION: -30,
        POOR_QUALITY: -20,
        ON_TIME: 10,
        HIGH_QUALITY: 15
    },

    // Canvas - Configuración vertical para móviles
    GAME: {
        WIDTH: 800,
        HEIGHT: 1400,
        BACKGROUND_COLOR: 0x1e3c72
    },

    // Posiciones de las estaciones (vertical)
    STATION_SPACING_VERTICAL: 280,
    STATION_START_Y: 150,
    STATION_CENTER_X: 400
};

