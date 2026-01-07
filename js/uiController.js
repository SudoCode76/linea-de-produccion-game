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

        document.getElementById('btn-whatsapp').addEventListener('click', () => {
            this.sendScoreToWhatsApp();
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
                gameState.clientSatisfaction = Math.max(0, Math.min(100, gameState.clientSatisfaction));
                gameState.quality -= 15 * errors.length;
                gameState.quality = Math.max(0, Math.min(100, gameState.quality));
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
        const analysis = gameState.getDecisionAnalysis();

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
                <span class="summary-value" style="color: ${result.metrics.cost > result.metrics.budget ? '#ff6b6b' : '#51cf66'}">$${result.metrics.cost.toLocaleString()} / $${result.metrics.budget.toLocaleString()}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Tiempo Total:</span>
                <span class="summary-value" style="color: ${result.metrics.time > result.metrics.targetTime ? '#ff6b6b' : '#51cf66'}">${result.metrics.time} días / ${result.metrics.targetTime} días</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Calidad Final:</span>
                <span class="summary-value" style="color: ${result.metrics.quality < 70 ? '#ff6b6b' : result.metrics.quality < 85 ? '#ffd700' : '#51cf66'}">${Math.round(result.metrics.quality)}%</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Satisfacción del Cliente:</span>
                <span class="summary-value" style="color: ${result.metrics.satisfaction < 70 ? '#ff6b6b' : result.metrics.satisfaction < 85 ? '#ffd700' : '#51cf66'}">${Math.round(result.metrics.satisfaction)}%</span>
            </div>
        `;

        // Análisis de errores
        const timeline = document.getElementById('result-timeline');
        timeline.innerHTML = '<h3 style="color: #00d4ff; margin-bottom: 15px;">❌ En qué te equivocaste</h3>';

        if (analysis.mistakes.length === 0) {
            timeline.innerHTML += '<p style="color: #51cf66; font-size: 16px; padding: 15px;">✅ ¡Felicidades! Tomaste todas las decisiones correctas.</p>';
        } else {
            analysis.mistakes.forEach(mistake => {
                const item = document.createElement('div');
                item.className = 'timeline-item timeline-error';
                item.innerHTML = `
                    <div class="timeline-phase">📍 ${CONFIG.PHASES[mistake.phase.toUpperCase()].icon} ${CONFIG.PHASES[mistake.phase.toUpperCase()].name}</div>
                    <div class="timeline-details">
                        <strong style="color: #ff6b6b;">Error:</strong> ${mistake.what}<br>
                        <strong style="color: #ffd700;">Consecuencia:</strong> ${mistake.consequence}
                    </div>
                `;
                timeline.appendChild(item);
            });
        }

        // Lecciones y consecuencias
        const lessons = document.getElementById('result-lessons');

        if (result.score >= 80) {
            lessons.innerHTML = `
                <h3 style="color: #51cf66;">🎉 ¡PROYECTO EXITOSO!</h3>
                <p class="lesson-text">
                    Has completado el proyecto aplicando correctamente el modelo en cascada:<br><br>
                    ✅ Planificación exhaustiva desde el inicio<br>
                    ✅ Documentación completa en cada fase<br>
                    ✅ Validación temprana con el cliente<br>
                    ✅ Control de calidad riguroso<br><br>
                    <strong>Resultado:</strong> ${analysis.consequences}
                </p>
            `;
        } else {
            lessons.innerHTML = `
                <h3 style="color: #ffd700;">💡 CONSECUENCIAS DE TUS DECISIONES</h3>
                <p class="lesson-text">
                    ${analysis.consequences}<br><br>
                    <strong style="color: #ff6b6b;">Lección clave del modelo en cascada:</strong><br>
                    Los errores tempranos (requisitos y diseño) cuestan POCO al principio,<br>
                    pero cuando se detectan en pruebas o producción, el costo se multiplica hasta 5x.<br><br>
                    La rigidez de este modelo hace que retroceder sea extremadamente costoso.
                </p>
            `;
        }

        this.resultPanel.classList.remove('hidden');

        // Guardar resultado para WhatsApp
        this.lastResult = result;
        this.lastAnalysis = analysis;
    }

    sendScoreToWhatsApp() {
        const result = this.lastResult;
        const analysis = this.lastAnalysis;

        // Pedir nombre del usuario
        const userName = prompt('Por favor, ingresa tu nombre:');

        // Si cancela o no ingresa nombre, no enviar
        if (!userName || userName.trim() === '') {
            return;
        }

        // Crear mensaje formateado
        let message = `🎮 *PROYECTO EN CASCADA - RESULTADO*\n\n`;
        message += `👤 *Estudiante:* ${userName.trim()}\n`;
        message += `📅 *Fecha:* ${new Date().toLocaleDateString('es-ES')}\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        message += `📊 *PUNTUACIÓN: ${result.score}/100*\n`;
        message += `${result.resultIcon} *${result.resultText}*\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n\n`;

        message += `📈 *MÉTRICAS FINALES*\n`;
        message += `💰 Costo: $${result.metrics.cost.toLocaleString()} / $${result.metrics.budget.toLocaleString()}\n`;
        message += `⏱ Tiempo: ${result.metrics.time} / ${result.metrics.targetTime} días\n`;
        message += `⭐ Calidad: ${Math.round(result.metrics.quality)}%\n`;
        message += `😊 Satisfacción: ${Math.round(result.metrics.satisfaction)}%\n\n`;

        if (analysis.mistakes.length > 0) {
            message += `❌ *ERRORES COMETIDOS*\n`;
            analysis.mistakes.forEach((mistake, index) => {
                message += `${index + 1}. ${CONFIG.PHASES[mistake.phase.toUpperCase()].name}: ${mistake.what}\n`;
            });
            message += `\n`;
        }

        message += `💡 *RESULTADO*\n`;
        message += `${analysis.consequences}\n\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        message += `🎓 Juego educativo sobre Metodología en Cascada`;

        // Codificar mensaje para URL
        const encodedMessage = encodeURIComponent(message);

        // Número de WhatsApp (sin + ni espacios)
        const phoneNumber = '59175472634';

        // Crear URL de WhatsApp
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        // Abrir WhatsApp
        window.open(whatsappUrl, '_blank');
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

