// Definición de decisiones para cada fase
const PHASE_DECISIONS = {
    requirements: {
        title: '📋 Fase de Requisitos',
        description: 'Análisis de necesidades del cliente. Las decisiones aquí impactan TODO el proyecto.',
        decisions: [
            {
                id: 'analysis_level',
                title: 'Nivel de Análisis',
                options: [
                    {
                        id: 'superficial',
                        label: 'Superficial',
                        description: 'Análisis rápido, reuniones básicas',
                        cost: 5000,
                        time: 15,
                        quality: -5,
                        documentation: 10,
                        errorProbability: 0.7,
                        errorType: 'missed_requirement',
                        errorSeverity: 'critical'
                    },
                    {
                        id: 'adequate',
                        label: 'Adecuado',
                        description: 'Análisis estándar con entrevistas',
                        cost: 10000,
                        time: 30,
                        quality: 0,
                        documentation: 20,
                        errorProbability: 0.3,
                        errorType: 'incomplete_requirement',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'exhaustive',
                        label: 'Exhaustivo',
                        description: 'Análisis profundo, múltiples validaciones',
                        cost: 20000,
                        time: 45,
                        quality: 5,
                        documentation: 30,
                        errorProbability: 0.1,
                        errorType: 'minor_ambiguity',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'client_validation',
                title: 'Validación con Cliente',
                options: [
                    {
                        id: 'no_validation',
                        label: 'No Validar',
                        description: 'Asumir que entendimos todo',
                        cost: 0,
                        time: 0,
                        quality: 0,
                        satisfaction: -10,
                        errorProbability: 0.8,
                        errorType: 'misunderstood_requirement',
                        errorSeverity: 'critical'
                    },
                    {
                        id: 'partial_validation',
                        label: 'Validación Parcial',
                        description: 'Revisar puntos clave solamente',
                        cost: 3000,
                        time: 7,
                        quality: 0,
                        satisfaction: 0,
                        errorProbability: 0.4,
                        errorType: 'unclear_requirement',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'full_validation',
                        label: 'Validación Completa',
                        description: 'Revisión exhaustiva con prototipos',
                        cost: 8000,
                        time: 15,
                        quality: 5,
                        satisfaction: 10,
                        documentation: 10,
                        errorProbability: 0.1,
                        errorType: 'minor_detail',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'documentation',
                title: 'Nivel de Documentación',
                options: [
                    {
                        id: 'basic',
                        label: 'Documentación Básica',
                        description: 'Notas simples',
                        cost: 2000,
                        time: 5,
                        documentation: 10,
                        quality: -3
                    },
                    {
                        id: 'complete',
                        label: 'Documentación Completa (SRS)',
                        description: 'Especificación formal de requisitos',
                        cost: 7000,
                        time: 14,
                        documentation: 30,
                        quality: 3
                    }
                ]
            }
        ]
    },

    design: {
        title: '📐 Fase de Diseño',
        description: 'Diseño arquitectónico y técnico. Los errores aquí son costosos de corregir.',
        decisions: [
            {
                id: 'design_level',
                title: 'Nivel de Diseño',
                options: [
                    {
                        id: 'general',
                        label: 'Diseño General',
                        description: 'Arquitectura básica, diagramas simples',
                        cost: 8000,
                        time: 20,
                        quality: -5,
                        documentation: 10,
                        errorProbability: 0.5,
                        errorType: 'poor_architecture',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'detailed',
                        label: 'Diseño Detallado',
                        description: 'Especificaciones técnicas completas',
                        cost: 15000,
                        time: 35,
                        quality: 5,
                        documentation: 20,
                        errorProbability: 0.2,
                        errorType: 'design_flaw',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'architecture',
                title: 'Arquitectura',
                options: [
                    {
                        id: 'simple',
                        label: 'Arquitectura Simple',
                        description: 'Diseño monolítico básico',
                        cost: 5000,
                        time: 10,
                        quality: -3,
                        errorProbability: 0.4,
                        errorType: 'scalability_issue',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'robust',
                        label: 'Arquitectura Robusta',
                        description: 'Diseño modular, escalable',
                        cost: 12000,
                        time: 25,
                        quality: 7,
                        errorProbability: 0.1,
                        errorType: 'minor_coupling',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'technical_review',
                title: 'Revisión Técnica',
                options: [
                    {
                        id: 'skip',
                        label: 'Omitir Revisión',
                        description: 'Confiar en el diseño inicial',
                        cost: 0,
                        time: 0,
                        quality: -5,
                        errorProbability: 0.6,
                        errorType: 'unreviewed_flaw',
                        errorSeverity: 'critical'
                    },
                    {
                        id: 'complete',
                        label: 'Revisión Completa',
                        description: 'Peer review con el equipo técnico',
                        cost: 5000,
                        time: 10,
                        quality: 5,
                        documentation: 10,
                        errorProbability: 0.15,
                        errorType: 'subtle_issue',
                        errorSeverity: 'minor'
                    }
                ]
            }
        ]
    },

    implementation: {
        title: '💻 Fase de Implementación',
        description: 'Desarrollo del software. La calidad del código determina la cantidad de bugs.',
        decisions: [
            {
                id: 'development_speed',
                title: 'Velocidad de Desarrollo',
                options: [
                    {
                        id: 'fast',
                        label: 'Desarrollo Rápido',
                        description: 'Priorizar velocidad sobre calidad',
                        cost: 20000,
                        time: 40,
                        quality: -10,
                        errorProbability: 0.7,
                        errorType: 'logic_bug',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'balanced',
                        label: 'Desarrollo Balanceado',
                        description: 'Balance entre velocidad y calidad',
                        cost: 30000,
                        time: 60,
                        quality: 0,
                        errorProbability: 0.4,
                        errorType: 'minor_bug',
                        errorSeverity: 'minor'
                    },
                    {
                        id: 'controlled',
                        label: 'Desarrollo Controlado',
                        description: 'Priorizar calidad, testing continuo',
                        cost: 40000,
                        time: 75,
                        quality: 8,
                        errorProbability: 0.2,
                        errorType: 'edge_case',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'coding_standards',
                title: 'Estándares de Código',
                options: [
                    {
                        id: 'no_standards',
                        label: 'Sin Estándares',
                        description: 'Cada desarrollador a su manera',
                        cost: 0,
                        time: 0,
                        quality: -8,
                        errorProbability: 0.5,
                        errorType: 'inconsistent_code',
                        errorSeverity: 'major'
                    },
                    {
                        id: 'with_standards',
                        label: 'Con Estándares',
                        description: 'Code reviews, linting, convenciones',
                        cost: 5000,
                        time: 10,
                        quality: 7,
                        documentation: 10,
                        errorProbability: 0.2,
                        errorType: 'standard_violation',
                        errorSeverity: 'minor'
                    }
                ]
            },
            {
                id: 'code_documentation',
                title: 'Documentación de Código',
                options: [
                    {
                        id: 'no_docs',
                        label: 'Sin Documentación',
                        description: 'El código se explica solo... ¿o no?',
                        cost: 0,
                        time: 0,
                        documentation: 0,
                        quality: -5
                    },
                    {
                        id: 'with_docs',
                        label: 'Con Documentación',
                        description: 'Comentarios, API docs, guías',
                        cost: 8000,
                        time: 15,
                        documentation: 20,
                        quality: 3
                    }
                ]
            }
        ]
    },

    testing: {
        title: '🧪 Fase de Pruebas',
        description: '¡MOMENTO CRÍTICO! Aquí se descubren los errores de fases anteriores.',
        decisions: [
            {
                id: 'test_coverage',
                title: 'Cobertura de Pruebas',
                options: [
                    {
                        id: 'superficial',
                        label: 'Pruebas Superficiales',
                        description: 'Solo casos básicos',
                        cost: 10000,
                        time: 15,
                        quality: -5,
                        detectErrors: 0.4
                    },
                    {
                        id: 'complete',
                        label: 'Pruebas Completas',
                        description: 'Funcionales, integración, estrés',
                        cost: 25000,
                        time: 35,
                        quality: 5,
                        documentation: 10,
                        detectErrors: 0.9
                    }
                ]
            }
        ],
        detectErrors: true
    },

    delivery: {
        title: '📦 Fase de Entrega',
        description: 'Despliegue final. Los problemas no resueltos afectan al cliente.',
        decisions: [
            {
                id: 'deployment_strategy',
                title: 'Estrategia de Despliegue',
                options: [
                    {
                        id: 'direct',
                        label: 'Despliegue Directo',
                        description: 'Lanzamiento completo inmediato',
                        cost: 5000,
                        time: 7,
                        quality: 0
                    },
                    {
                        id: 'phased',
                        label: 'Despliegue Gradual',
                        description: 'Rollout por fases con monitoreo',
                        cost: 10000,
                        time: 14,
                        quality: 3,
                        satisfaction: 5
                    }
                ]
            }
        ]
    }
};

