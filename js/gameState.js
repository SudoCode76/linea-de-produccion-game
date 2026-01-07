// Estado global del juego
class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.currentPhase = 0;
        this.phases = Object.values(CONFIG.PHASES);
        this.totalTime = 0;
        this.totalCost = 0;
        this.quality = 100;
        this.clientSatisfaction = 100;
        this.documentation = 0;

        // Historial de decisiones
        this.decisions = [];

        // Errores acumulados
        this.errors = [];
        this.warnings = [];

        // Estado de cada fase
        this.phaseStatus = {
            requirements: { completed: false, quality: 100, decisions: {} },
            design: { completed: false, quality: 100, decisions: {} },
            implementation: { completed: false, quality: 100, decisions: {} },
            testing: { completed: false, quality: 100, decisions: {}, bugsFound: [] },
            delivery: { completed: false, quality: 100, decisions: {} }
        };

        // Presupuesto y tiempo objetivo
        this.budget = 200000;
        this.targetTime = 180; // días
    }

    addDecision(phase, decisionType, choice, impact) {
        const decision = {
            phase,
            decisionType,
            choice,
            impact,
            timestamp: this.totalTime
        };

        this.decisions.push(decision);
        this.phaseStatus[phase].decisions[decisionType] = choice;

        // Aplicar impactos
        if (impact.cost) this.totalCost += impact.cost;
        if (impact.time) this.totalTime += impact.time;
        if (impact.quality) {
            this.quality += impact.quality;
            this.quality = Math.max(0, Math.min(100, this.quality)); // Limitar entre 0-100
        }
        if (impact.satisfaction) {
            this.clientSatisfaction += impact.satisfaction;
            this.clientSatisfaction = Math.max(0, Math.min(100, this.clientSatisfaction)); // Limitar entre 0-100
        }
        if (impact.documentation) {
            this.documentation += impact.documentation;
            this.documentation = Math.max(0, Math.min(100, this.documentation)); // Limitar entre 0-100
        }

        // Generar errores potenciales
        if (impact.errorProbability && Math.random() < impact.errorProbability) {
            this.addError(phase, impact.errorType || 'generic', impact.errorSeverity || 'minor');
        }
    }

    addError(phase, type, severity) {
        const error = {
            phase,
            type,
            severity,
            detected: false,
            fixed: false,
            cost: 0
        };

        if (severity === 'critical') {
            this.errors.push(error);
        } else if (severity === 'major') {
            this.errors.push(error);
        } else {
            this.warnings.push(error);
        }
    }

    detectErrors(currentPhase) {
        // En la fase de pruebas, se detectan errores de fases anteriores
        const detectedErrors = [];

        this.errors.forEach(error => {
            if (!error.detected && error.phase !== currentPhase) {
                error.detected = true;
                detectedErrors.push(error);

                // Calcular el costo de corrección basado en cuántas fases han pasado
                const phaseDifference = this.currentPhase - this.phases.findIndex(p => p.id === error.phase);
                error.cost = CONFIG.COSTS.BASE_PHASE * Math.pow(CONFIG.COSTS.ERROR_MULTIPLIER, phaseDifference);
            }
        });

        return detectedErrors;
    }

    fixError(error, method) {
        if (method === 'rework') {
            // Retrabajo completo - muy costoso
            this.totalCost += error.cost * CONFIG.COSTS.REWORK_MULTIPLIER;
            this.totalTime += CONFIG.TIME.BASE_PHASE * CONFIG.TIME.REWORK_MULTIPLIER;
            this.quality += 10; // Mejora la calidad
            this.quality = Math.max(0, Math.min(100, this.quality)); // Limitar entre 0-100
            error.fixed = true;
        } else if (method === 'patch') {
            // Parche rápido - barato pero baja calidad
            this.totalCost += CONFIG.COSTS.PATCH_COST;
            this.totalTime += 5;
            this.quality += CONFIG.QUALITY_IMPACT.QUICK_PATCH;
            this.quality = Math.max(0, Math.min(100, this.quality)); // Limitar entre 0-100
            error.fixed = true;
        }
    }

    completePhase() {
        const currentPhaseId = this.phases[this.currentPhase].id;
        this.phaseStatus[currentPhaseId].completed = true;
        this.phaseStatus[currentPhaseId].quality = this.quality;
    }

    advancePhase() {
        this.completePhase();
        this.currentPhase++;
        return this.currentPhase < this.phases.length;
    }

    getCurrentPhase() {
        return this.phases[this.currentPhase];
    }

    isGameOver() {
        return this.currentPhase >= this.phases.length;
    }

    calculateFinalScore() {
        let score = 100;

        // Penalizaciones por costos y tiempo
        const budgetOverrun = Math.max(0, this.totalCost - this.budget);
        const timeOverrun = Math.max(0, this.totalTime - this.targetTime);

        score -= (budgetOverrun / this.budget) * 30; // Hasta -30 puntos
        score -= (timeOverrun / this.targetTime) * 25; // Hasta -25 puntos

        // Penalizaciones por calidad y satisfacción (MÁS ESTRICTAS)
        score -= (100 - this.quality) * 0.5; // Hasta -50 puntos si calidad = 0
        score -= (100 - this.clientSatisfaction) * 0.35; // Hasta -35 puntos si satisfacción = 0

        // Bonificaciones (limitadas y condicionales)
        if (this.documentation >= 90 && this.quality >= 80) {
            score += 5; // Solo si también hay buena calidad
        }
        if (this.errors.filter(e => !e.fixed).length === 0 && this.quality >= 70) {
            score += 5; // Solo si la calidad es aceptable
        }

        return Math.max(0, Math.round(score));
    }

    getFinalResult() {
        const score = this.calculateFinalScore();

        let result = 'fail';
        let resultText = '';
        let resultIcon = '❌';

        // Criterios MÁS ESTRICTOS
        if (score >= 85 && this.quality >= 80 && this.clientSatisfaction >= 80) {
            result = 'success';
            resultText = '¡Proyecto Exitoso!';
            resultIcon = '✅';
        } else if (score >= 70 && this.quality >= 60 && this.clientSatisfaction >= 70) {
            result = 'acceptable';
            resultText = 'Proyecto Aceptado con Reservas';
            resultIcon = '⚠️';
        } else {
            result = 'fail';
            resultText = 'Proyecto Fallido';
            resultIcon = '❌';
        }

        return {
            result,
            resultText,
            resultIcon,
            score,
            metrics: {
                cost: this.totalCost,
                budget: this.budget,
                time: this.totalTime,
                targetTime: this.targetTime,
                quality: this.quality,
                satisfaction: this.clientSatisfaction,
                documentation: this.documentation
            },
            errors: this.errors,
            warnings: this.warnings,
            decisions: this.decisions
        };
    }

    getEducationalLesson() {
        const unfixedErrors = this.errors.filter(e => !e.fixed).length;
        const earlyPhaseErrors = this.errors.filter(e =>
            (e.phase === 'requirements' || e.phase === 'design') && e.detected
        ).length;

        if (earlyPhaseErrors > 0) {
            return {
                title: '💡 Lección Clave',
                message: `En el modelo en cascada, los errores tempranos cuestan poco al principio...\npero cuestan TODO cuando se detectan tarde.\n\n${earlyPhaseErrors} error(es) nacieron en fases tempranas y se detectaron en pruebas,\nmultiplicando su costo hasta ${CONFIG.COSTS.REWORK_MULTIPLIER}x.`
            };
        } else if (unfixedErrors > 0) {
            return {
                title: '💡 Lección Clave',
                message: `La rigidez del modelo en cascada hace imposible retroceder libremente.\n\nQuedaron ${unfixedErrors} error(es) sin corregir porque el costo era prohibitivo.`
            };
        } else if (this.totalCost > this.budget * 1.5) {
            return {
                title: '💡 Lección Clave',
                message: 'El proyecto se salió de presupuesto significativamente.\n\nEn cascada, cada decisión cuenta: no hay oportunidad de ajustar el rumbo.'
            };
        } else if (this.documentation < 50) {
            return {
                title: '💡 Lección Clave',
                message: 'La falta de documentación complica las fases posteriores.\n\nEn cascada, la documentación es crítica porque cada fase depende de la anterior.'
            };
        } else {
            return {
                title: '💡 Lección Clave',
                message: '¡Bien hecho! Has experimentado cómo el modelo en cascada requiere:\n\n✓ Planificación exhaustiva\n✓ Documentación completa\n✓ Validación temprana\n✓ Requisitos estables'
            };
        }
    }

    getDecisionAnalysis() {
        const mistakes = [];
        const consequences = [];

        // Analizar cada fase
        const reqDecisions = this.phaseStatus.requirements.decisions;
        if (reqDecisions.analysis_level === 'superficial') {
            mistakes.push({
                phase: 'requirements',
                what: 'Elegiste un análisis superficial de requisitos',
                consequence: 'Los requisitos incompletos generaron errores costosos en fases posteriores'
            });
            consequences.push('Requisitos mal definidos provocaron retrabajo costoso');
        }

        if (reqDecisions.validation === 'no') {
            mistakes.push({
                phase: 'requirements',
                what: 'No validaste los requisitos con el cliente',
                consequence: 'El producto final no cumplió las expectativas, reduciendo la satisfacción del cliente'
            });
            consequences.push('Falta de validación temprana causó insatisfacción del cliente');
        }

        if (reqDecisions.documentation === 'basic') {
            mistakes.push({
                phase: 'requirements',
                what: 'Elegiste documentación básica',
                consequence: 'Las fases posteriores tuvieron problemas por falta de claridad en los requisitos'
            });
            consequences.push('Documentación insuficiente complicó el desarrollo');
        }

        const designDecisions = this.phaseStatus.design.decisions;
        if (designDecisions.design_level === 'general') {
            mistakes.push({
                phase: 'design',
                what: 'Elegiste un diseño general en lugar de detallado',
                consequence: 'La implementación fue más lenta y propensa a errores arquitectónicos'
            });
            consequences.push('Diseño superficial generó problemas en implementación');
        }

        if (designDecisions.architecture === 'simple') {
            mistakes.push({
                phase: 'design',
                what: 'Elegiste una arquitectura simple',
                consequence: 'El sistema no fue robusto y tuvo problemas de escalabilidad'
            });
            consequences.push('Arquitectura débil comprometió la calidad del sistema');
        }

        if (designDecisions.review === 'skip') {
            mistakes.push({
                phase: 'design',
                what: 'Omitiste la revisión técnica del diseño',
                consequence: 'Errores estructurales pasaron desapercibidos hasta las pruebas'
            });
            consequences.push('Sin revisión técnica, los errores se detectaron muy tarde');
        }

        const implDecisions = this.phaseStatus.implementation.decisions;
        if (implDecisions.speed === 'fast') {
            mistakes.push({
                phase: 'implementation',
                what: 'Priorizaste velocidad sobre calidad en la implementación',
                consequence: 'Se acumuló deuda técnica y bugs que costaron caro corregir'
            });
            consequences.push('Código rápido generó alta deuda técnica');
        }

        if (implDecisions.practices === 'none') {
            mistakes.push({
                phase: 'implementation',
                what: 'No aplicaste estándares de código',
                consequence: 'El código fue difícil de mantener y probar'
            });
            consequences.push('Sin estándares, el mantenimiento fue problemático');
        }

        if (implDecisions.code_docs === 'no') {
            mistakes.push({
                phase: 'implementation',
                what: 'No documentaste el código',
                consequence: 'Las pruebas y el mantenimiento fueron más complicados'
            });
            consequences.push('Código sin documentar dificultó las pruebas');
        }

        const testDecisions = this.phaseStatus.testing.decisions;
        if (testDecisions.test_coverage === 'superficial') {
            mistakes.push({
                phase: 'testing',
                what: 'Realizaste pruebas superficiales',
                consequence: 'Errores críticos pasaron a producción, afectando al cliente'
            });
            consequences.push('Pruebas insuficientes permitieron bugs en producción');
        }

        // Analizar errores no corregidos
        const unfixedErrors = this.errors.filter(e => !e.fixed).length;
        if (unfixedErrors > 0) {
            consequences.push(`${unfixedErrors} error(es) críticos quedaron sin corregir por costos prohibitivos`);
        }

        // Analizar sobrecostos
        if (this.totalCost > this.budget * 1.5) {
            consequences.push('El costo se disparó más del 50% por encima del presupuesto');
        } else if (this.totalCost > this.budget) {
            consequences.push('El proyecto excedió el presupuesto asignado');
        }

        // Analizar retrasos
        if (this.totalTime > this.targetTime * 1.5) {
            consequences.push('El proyecto se retrasó más del 50% respecto al cronograma');
        } else if (this.totalTime > this.targetTime) {
            consequences.push('El proyecto no cumplió con los plazos establecidos');
        }

        // Consecuencia final
        let finalConsequence = '';
        if (consequences.length === 0) {
            finalConsequence = '✅ El proyecto se entregó a tiempo, dentro del presupuesto y con alta calidad. El cliente quedó satisfecho y el sistema es robusto y mantenible.';
        } else {
            finalConsequence = consequences.join('. ') + '. ' + this.getFinalImpact();
        }

        return {
            mistakes,
            consequences: finalConsequence
        };
    }

    getFinalImpact() {
        if (this.clientSatisfaction < 50) {
            return 'El cliente rechazó el proyecto y demandó reembolso. La reputación de la empresa quedó seriamente dañada.';
        } else if (this.clientSatisfaction < 70) {
            return 'El cliente aceptó el proyecto con reservas. Exigirá soporte adicional sin costo y es poco probable que recomiende tus servicios.';
        } else if (this.quality < 60) {
            return 'El sistema funciona pero es frágil. Requerirá mantenimiento constante y refactorización futura.';
        } else {
            return 'El proyecto fue aceptado aunque con algunos ajustes menores. El cliente está satisfecho.';
        }
    }
}

// Instancia global
const gameState = new GameState();

