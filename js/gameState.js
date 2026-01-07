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
        if (impact.quality) this.quality += impact.quality;
        if (impact.satisfaction) this.clientSatisfaction += impact.satisfaction;
        if (impact.documentation) this.documentation += impact.documentation;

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
            error.fixed = true;
        } else if (method === 'patch') {
            // Parche rápido - barato pero baja calidad
            this.totalCost += CONFIG.COSTS.PATCH_COST;
            this.totalTime += 5;
            this.quality += CONFIG.QUALITY_IMPACT.QUICK_PATCH;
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

        // Penalizaciones
        const budgetOverrun = Math.max(0, this.totalCost - this.budget);
        const timeOverrun = Math.max(0, this.totalTime - this.targetTime);

        score -= (budgetOverrun / this.budget) * 30;
        score -= (timeOverrun / this.targetTime) * 20;
        score -= (100 - this.quality) * 0.3;
        score -= (100 - this.clientSatisfaction) * 0.2;

        // Bonificaciones
        if (this.documentation >= 80) score += 10;
        if (this.errors.filter(e => !e.fixed).length === 0) score += 15;

        return Math.max(0, Math.round(score));
    }

    getFinalResult() {
        const score = this.calculateFinalScore();

        let result = 'fail';
        let resultText = '';
        let resultIcon = '❌';

        if (score >= 80) {
            result = 'success';
            resultText = '¡Proyecto Exitoso!';
            resultIcon = '✅';
        } else if (score >= 60) {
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
}

// Instancia global
const gameState = new GameState();

