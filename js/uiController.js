// Controlador de la UI
class UIController {
    constructor() {
        this.decisionPanel = document.getElementById('decision-panel');
        this.resultPanel = document.getElementById('result-panel');
        this.infoPanel = document.getElementById('info-panel');
        this.selectedOptions = {};

        this.setupEventListeners();
        this.updateHUD();
    }

    setupEventListeners() {
        document.getElementById('btn-confirm').addEventListener('click', () => {
            this.confirmDecisions();
        });

        document.getElementById('btn-info').addEventListener('click', () => {
            this.showInfoPanel();
        });

        document.getElementById('btn-close-info').addEventListener('click', () => {
            this.hideInfoPanel();
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            this.restartGame();
        });
    }

    updateHUD() {
        document.getElementById('tiempo').textContent = `${gameState.totalTime} días`;
        document.getElementById('costo').textContent = `$${gameState.totalCost.toLocaleString()}`;
        document.getElementById('calidad').textContent = `${Math.round(gameState.quality)}%`;
        document.getElementById('satisfaccion').textContent = `${Math.round(gameState.clientSatisfaction)}%`;
        document.getElementById('documentacion').textContent = `${Math.round(gameState.documentation)}%`;
    }

    showDecisionPanel(phaseId) {
        const phaseConfig = PHASE_DECISIONS[phaseId];
        if (!phaseConfig) return;

        this.selectedOptions = {};

        document.getElementById('panel-title').textContent = phaseConfig.title;
        document.getElementById('panel-description').textContent = phaseConfig.description;

        const optionsContainer = document.getElementById('decision-options');
        optionsContainer.innerHTML = '';

        phaseConfig.decisions.forEach(decision => {
            const group = document.createElement('div');
            group.className = 'decision-group';

            const title = document.createElement('h3');
            title.textContent = decision.title;
            group.appendChild(title);

            decision.options.forEach(option => {
                const optionDiv = document.createElement('div');
                optionDiv.className = 'decision-option';
                optionDiv.dataset.decisionId = decision.id;
                optionDiv.dataset.optionId = option.id;

                const label = document.createElement('div');
                label.className = 'option-label';
                label.textContent = `${option.label} - ${option.description}`;

                const meta = document.createElement('div');
                meta.className = 'option-meta';

                if (option.cost) {
                    const cost = document.createElement('span');
                    cost.className = 'option-cost';
                    cost.textContent = `💰 $${option.cost.toLocaleString()}`;
                    meta.appendChild(cost);
                }

                if (option.time) {
                    const time = document.createElement('span');
                    time.className = 'option-time';
                    time.textContent = `⏱ ${option.time}d`;
                    meta.appendChild(time);
                }

                optionDiv.appendChild(label);
                optionDiv.appendChild(meta);

                optionDiv.addEventListener('click', () => {
                    // Deseleccionar otras opciones del mismo grupo
                    group.querySelectorAll('.decision-option').forEach(opt => {
                        opt.classList.remove('selected');
                    });
                    optionDiv.classList.add('selected');
                    this.selectedOptions[decision.id] = option;
                    this.validateConfirmButton();
                });

                group.appendChild(optionDiv);
            });

            optionsContainer.appendChild(group);
        });

        this.decisionPanel.classList.remove('hidden');
        this.validateConfirmButton();
    }

    validateConfirmButton() {
        const currentPhase = gameState.getCurrentPhase().id;
        const phaseConfig = PHASE_DECISIONS[currentPhase];
        const requiredDecisions = phaseConfig.decisions.length;
        const madeDecisions = Object.keys(this.selectedOptions).length;

        const confirmButton = document.getElementById('btn-confirm');
        confirmButton.disabled = madeDecisions < requiredDecisions;
    }

    confirmDecisions() {
        const currentPhase = gameState.getCurrentPhase();

        // Aplicar todas las decisiones
        Object.entries(this.selectedOptions).forEach(([decisionId, option]) => {
            const impact = {
                cost: option.cost || 0,
                time: option.time || 0,
                quality: option.quality || 0,
                satisfaction: option.satisfaction || 0,
                documentation: option.documentation || 0,
                errorProbability: option.errorProbability,
                errorType: option.errorType,
                errorSeverity: option.errorSeverity
            };

            gameState.addDecision(currentPhase.id, decisionId, option.id, impact);
        });

        // Fase especial: Pruebas - detectar errores
        if (currentPhase.id === 'testing') {
            const testOption = this.selectedOptions['test_coverage'];
            const detectRate = testOption.detectErrors || 0.5;

            const detectedErrors = gameState.errors.filter(e => !e.detected);
            detectedErrors.forEach(error => {
                if (Math.random() < detectRate) {
                    error.detected = true;
                }
            });

            // Mostrar errores detectados si los hay
            const detected = gameState.errors.filter(e => e.detected && !e.fixed);
            if (detected.length > 0) {
                this.showErrorsDetected(detected);
                return;
            }
        }

        this.hideDecisionPanel();
        this.updateHUD();

        // Avanzar al siguiente fase
        const hasNext = gameState.advancePhase();

        if (!hasNext) {
            this.showResults();
        } else {
            // Notificar a la escena del juego para animar
            if (window.gameScene) {
                window.gameScene.moveToNextStation();
            }
        }
    }

    showErrorsDetected(errors) {
        const optionsContainer = document.getElementById('decision-options');
        optionsContainer.innerHTML = '';

        const errorGroup = document.createElement('div');
        errorGroup.className = 'decision-group';
        errorGroup.style.borderColor = '#ff6b6b';

        const title = document.createElement('h3');
        title.textContent = '🚨 Errores Detectados';
        title.style.color = '#ff6b6b';
        errorGroup.appendChild(title);

        const description = document.createElement('p');
        description.textContent = `Se han detectado ${errors.length} error(es) de fases anteriores. ¿Cómo deseas proceder?`;
        description.style.color = 'white';
        errorGroup.appendChild(description);

        errors.forEach((error, index) => {
            const errorDiv = document.createElement('div');
            errorDiv.style.padding = '10px';
            errorDiv.style.margin = '10px 0';
            errorDiv.style.background = 'rgba(255, 107, 107, 0.2)';
            errorDiv.style.borderRadius = '5px';
            errorDiv.style.color = 'white';

            const phaseDiff = gameState.currentPhase - gameState.phases.findIndex(p => p.id === error.phase);
            const cost = Math.round(CONFIG.COSTS.BASE_PHASE * Math.pow(CONFIG.COSTS.ERROR_MULTIPLIER, phaseDiff));

            errorDiv.innerHTML = `
                <strong>Error ${index + 1}:</strong> ${error.type}<br>
                <small>Origen: ${error.phase} | Severidad: ${error.severity}</small><br>
                <small style="color: #ffd700;">Costo de corrección: $${cost.toLocaleString()}</small>
            `;
            errorGroup.appendChild(errorDiv);
        });

        // Opciones de corrección
        const fixTitle = document.createElement('h3');
        fixTitle.textContent = 'Estrategia de Corrección';
        fixTitle.style.marginTop = '20px';
        errorGroup.appendChild(fixTitle);

        const reworkOption = document.createElement('div');
        reworkOption.className = 'decision-option';
        reworkOption.innerHTML = `
            <div class="option-label">Retrabajo Completo (Volver a las fases anteriores)</div>
            <div class="option-meta">
                <span class="option-cost">💰 Muy costoso (5x)</span>
                <span class="option-time">⏱ Mucho tiempo (3x)</span>
                <span class="option-quality" style="color: #51cf66;">✓ Calidad restaurada</span>
            </div>
        `;
        reworkOption.addEventListener('click', () => {
            errorGroup.querySelectorAll('.decision-option').forEach(opt => opt.classList.remove('selected'));
            reworkOption.classList.add('selected');
            this.selectedErrorFix = 'rework';
        });
        errorGroup.appendChild(reworkOption);

        const patchOption = document.createElement('div');
        patchOption.className = 'decision-option';
        patchOption.innerHTML = `
            <div class="option-label">Parche Rápido (Solución temporal)</div>
            <div class="option-meta">
                <span class="option-cost">💰 Barato</span>
                <span class="option-time">⏱ Rápido</span>
                <span class="option-quality" style="color: #ff6b6b;">✗ Baja calidad</span>
            </div>
        `;
        patchOption.addEventListener('click', () => {
            errorGroup.querySelectorAll('.decision-option').forEach(opt => opt.classList.remove('selected'));
            patchOption.classList.add('selected');
            this.selectedErrorFix = 'patch';
        });
        errorGroup.appendChild(patchOption);

        const ignoreOption = document.createElement('div');
        ignoreOption.className = 'decision-option';
        ignoreOption.innerHTML = `
            <div class="option-label">Ignorar (Entregar con errores)</div>
            <div class="option-meta">
                <span class="option-cost">💰 Gratis</span>
                <span style="color: #ff6b6b;">✗ Cliente insatisfecho</span>
            </div>
        `;
        ignoreOption.addEventListener('click', () => {
            errorGroup.querySelectorAll('.decision-option').forEach(opt => opt.classList.remove('selected'));
            ignoreOption.classList.add('selected');
            this.selectedErrorFix = 'ignore';
        });
        errorGroup.appendChild(ignoreOption);

        optionsContainer.appendChild(errorGroup);

        document.getElementById('btn-confirm').textContent = 'Aplicar Corrección';
        document.getElementById('btn-confirm').disabled = false;
        document.getElementById('btn-confirm').onclick = () => {
            if (!this.selectedErrorFix) return;

            if (this.selectedErrorFix === 'rework') {
                errors.forEach(error => gameState.fixError(error, 'rework'));
            } else if (this.selectedErrorFix === 'patch') {
                errors.forEach(error => gameState.fixError(error, 'patch'));
            } else {
                // Ignorar - afecta satisfacción
                gameState.clientSatisfaction += CONFIG.SATISFACTION_IMPACT.BUGS_IN_PRODUCTION * errors.length;
                gameState.quality -= 15 * errors.length;
            }

            this.selectedErrorFix = null;
            document.getElementById('btn-confirm').textContent = 'Confirmar y Avanzar';
            document.getElementById('btn-confirm').onclick = () => this.confirmDecisions();

            this.hideDecisionPanel();
            this.updateHUD();

            const hasNext = gameState.advancePhase();
            if (!hasNext) {
                this.showResults();
            } else {
                if (window.gameScene) {
                    window.gameScene.moveToNextStation();
                }
            }
        };
    }

    hideDecisionPanel() {
        this.decisionPanel.classList.add('hidden');
    }

    showInfoPanel() {
        this.infoPanel.classList.remove('hidden');
    }

    hideInfoPanel() {
        this.infoPanel.classList.add('hidden');
    }

    showResults() {
        const result = gameState.getFinalResult();
        const lesson = gameState.getEducationalLesson();

        document.getElementById('result-title').textContent = result.resultText;
        document.getElementById('result-icon').textContent = result.resultIcon;

        // Resumen
        const summary = document.getElementById('result-summary');
        summary.innerHTML = `
            <h3 style="color: #00d4ff; margin-bottom: 15px;">📊 Métricas Finales</h3>
            <div class="summary-item">
                <span class="summary-label">Puntuación Final:</span>
                <span class="summary-value">${result.score}/100</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Costo Total:</span>
                <span class="summary-value">$${result.metrics.cost.toLocaleString()} / $${result.metrics.budget.toLocaleString()}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Tiempo Total:</span>
                <span class="summary-value">${result.metrics.time} días / ${result.metrics.targetTime} días</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Calidad Final:</span>
                <span class="summary-value">${Math.round(result.metrics.quality)}%</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Satisfacción del Cliente:</span>
                <span class="summary-value">${Math.round(result.metrics.satisfaction)}%</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Documentación:</span>
                <span class="summary-value">${Math.round(result.metrics.documentation)}%</span>
            </div>
        `;

        // Timeline
        const timeline = document.getElementById('result-timeline');
        timeline.innerHTML = '<h3 style="color: #00d4ff; margin-bottom: 15px;">📅 Línea de Tiempo</h3>';

        result.decisions.forEach(decision => {
            const item = document.createElement('div');
            item.className = 'timeline-item';

            const hasErrors = result.errors.some(e => e.phase === decision.phase && e.detected);
            if (hasErrors) item.classList.add('timeline-error');
            else if (decision.impact.quality < 0) item.classList.add('timeline-warning');

            item.innerHTML = `
                <div class="timeline-phase">${CONFIG.PHASES[decision.phase.toUpperCase()].icon} ${CONFIG.PHASES[decision.phase.toUpperCase()].name}</div>
                <div class="timeline-details">
                    ${decision.decisionType}: ${decision.choice}<br>
                    Costo: $${decision.impact.cost.toLocaleString()} | Tiempo: ${decision.impact.time} días
                </div>
            `;
            timeline.appendChild(item);
        });

        // Lecciones
        const lessons = document.getElementById('result-lessons');
        lessons.innerHTML = `
            <h3>${lesson.title}</h3>
            <p class="lesson-text">${lesson.message}</p>
        `;

        this.resultPanel.classList.remove('hidden');
    }

    restartGame() {
        gameState.reset();
        this.updateHUD();
        this.resultPanel.classList.add('hidden');

        if (window.gameScene) {
            window.gameScene.scene.restart();
        }
    }
}

// Instancia global
let uiController;

