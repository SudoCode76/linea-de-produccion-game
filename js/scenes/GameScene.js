// Escena principal del juego
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // Aquí podrías cargar sprites, pero usaremos gráficos generados
    }

    create() {
        window.gameScene = this;

        // Fondo
        this.cameras.main.setBackgroundColor('#1e3c72');

        // Título del juego
        this.add.text(CONFIG.GAME.WIDTH / 2, 30, '🎮 PROYECTO EN CASCADA - LÍNEA DE PRODUCCIÓN', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#00d4ff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Cinta transportadora
        this.createConveyorBelt();

        // Crear estaciones
        this.stations = [];
        this.createStations();

        // Crear el producto
        this.createProduct();

        // Iniciar primera fase
        this.currentStationIndex = 0;
        this.showPhaseDecision();
    }

    createConveyorBelt() {
        const beltX = CONFIG.STATION_CENTER_X;
        const beltHeight = CONFIG.GAME.HEIGHT - 100;

        // Base de la cinta vertical
        const belt = this.add.graphics();
        belt.fillStyle(0x2c3e50, 1);
        belt.fillRect(beltX - 20, 50, 40, beltHeight);

        // Líneas de movimiento vertical
        for (let i = 0; i < 20; i++) {
            const line = this.add.graphics();
            line.lineStyle(2, 0x34495e);
            const y = 50 + (i * beltHeight / 20);
            line.lineTo(0, 30);
            line.strokePath();
            line.setPosition(beltX - 10, y);

            // Animación de líneas moviéndose hacia abajo
            this.tweens.add({
                targets: line,
                y: y + 70,
                duration: 2000,
                repeat: -1,
                ease: 'Linear',
                onRepeat: () => {
                    line.y = y;
                }
            });
        }
    }

    createStations() {
        const phases = Object.values(CONFIG.PHASES);

        phases.forEach((phase, index) => {
            const x = CONFIG.STATION_CENTER_X;
            const y = CONFIG.STATION_START_Y + (index * CONFIG.STATION_SPACING_VERTICAL);

            const station = this.createStation(x, y, phase, index);
            this.stations.push(station);
        });
    }

    createStation(x, y, phase, index) {
        const container = this.add.container(x, y);

        // Fondo de la estación
        const stationBg = this.add.graphics();
        stationBg.fillStyle(phase.color, 0.3);
        stationBg.fillRoundedRect(-80, -80, 160, 160, 10);
        stationBg.lineStyle(3, phase.color, 1);
        stationBg.strokeRoundedRect(-80, -80, 160, 160, 10);
        container.add(stationBg);

        // Icono de la fase
        const icon = this.add.text(0, -20, phase.icon, {
            fontSize: '48px'
        }).setOrigin(0.5);
        container.add(icon);

        // Nombre de la fase
        const name = this.add.text(0, 35, phase.name, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        container.add(name);

        // Indicador de estado
        const statusCircle = this.add.circle(60, -60, 12, 0x666666);
        container.add(statusCircle);

        // Animación de estación inactiva
        if (index > 0) {
            container.setAlpha(0.5);
        }

        return {
            container,
            phase,
            statusCircle,
            icon,
            active: index === 0,
            completed: false
        };
    }

    createProduct() {
        // El producto es una caja/paquete que avanza por la línea vertical
        this.product = this.add.container(CONFIG.STATION_CENTER_X, CONFIG.STATION_START_Y);

        // Caja base
        const box = this.add.graphics();
        box.fillStyle(0x8B4513, 1);
        box.fillRect(-30, -30, 60, 60);
        box.lineStyle(3, 0x654321);
        box.strokeRect(-30, -30, 60, 60);
        this.product.add(box);

        // Etiqueta del proyecto
        const label = this.add.text(0, 0, '📦', {
            fontSize: '40px'
        }).setOrigin(0.5);
        this.product.add(label);

        // Estado visual del producto
        this.productState = {
            quality: 100,
            warnings: [],
            errors: [],
            labels: []
        };
    }

    showPhaseDecision() {
        const currentPhase = gameState.getCurrentPhase();

        // Activar estación actual
        if (this.stations[this.currentStationIndex]) {
            this.activateStation(this.currentStationIndex);
        }

        // Mostrar panel de decisión
        uiController.showDecisionPanel(currentPhase.id);
    }

    activateStation(index) {
        const station = this.stations[index];
        if (!station) return;

        station.active = true;
        station.container.setAlpha(1);

        // Cambiar color del indicador
        station.statusCircle.setFillStyle(0xFFD700);

        // Animación de pulso
        this.tweens.add({
            targets: station.icon,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    completeStation(index) {
        const station = this.stations[index];
        if (!station) return;

        station.completed = true;
        station.statusCircle.setFillStyle(0x00FF00);

        // Detener animación
        this.tweens.killTweensOf(station.icon);
        station.icon.setScale(1);

        // Añadir sello de completado
        const seal = this.add.text(0, 60, '🔒', {
            fontSize: '24px'
        }).setOrigin(0.5);
        station.container.add(seal);

        // Actualizar visual del producto según la calidad
        this.updateProductVisual();
    }

    updateProductVisual() {
        const quality = gameState.quality;
        const errors = gameState.errors.length;
        const warnings = gameState.warnings.length;

        // Limpiar labels anteriores
        this.productState.labels.forEach(label => label.destroy());
        this.productState.labels = [];

        // Añadir indicadores visuales según el estado
        if (warnings > 0) {
            const warningLabel = this.add.text(35, -35, '⚠️', {
                fontSize: '20px'
            });
            this.product.add(warningLabel);
            this.productState.labels.push(warningLabel);
        }

        if (errors > 0) {
            const errorLabel = this.add.text(-35, -35, '❌', {
                fontSize: '20px'
            });
            this.product.add(errorLabel);
            this.productState.labels.push(errorLabel);

            // Añadir efecto de grietas
            if (errors >= 3) {
                const crack = this.add.text(0, 0, '⚡', {
                    fontSize: '30px',
                    color: '#ff0000'
                }).setOrigin(0.5);
                this.product.add(crack);
                this.productState.labels.push(crack);

                // Animación de chispas
                this.tweens.add({
                    targets: crack,
                    alpha: 0.3,
                    duration: 300,
                    yoyo: true,
                    repeat: -1
                });
            }
        }

        // Cambiar color de la caja según calidad
        if (quality < 50) {
            // Producto en mal estado - color oscuro
            this.product.list[0].clear();
            this.product.list[0].fillStyle(0x8B0000, 1);
            this.product.list[0].fillRect(-30, -30, 60, 60);
            this.product.list[0].lineStyle(3, 0x450000);
            this.product.list[0].strokeRect(-30, -30, 60, 60);
        } else if (quality < 80) {
            // Producto con advertencias - color medio
            this.product.list[0].clear();
            this.product.list[0].fillStyle(0xA0826D, 1);
            this.product.list[0].fillRect(-30, -30, 60, 60);
            this.product.list[0].lineStyle(3, 0x654321);
            this.product.list[0].strokeRect(-30, -30, 60, 60);
        }
    }

    moveToNextStation() {
        if (this.currentStationIndex >= this.stations.length) return;

        // Completar estación actual
        this.completeStation(this.currentStationIndex);

        // Mover producto a siguiente estación (verticalmente)
        this.currentStationIndex++;

        if (this.currentStationIndex < this.stations.length) {
            const targetY = CONFIG.STATION_START_Y + (this.currentStationIndex * CONFIG.STATION_SPACING_VERTICAL);

            // Animación de movimiento vertical
            this.tweens.add({
                targets: this.product,
                y: targetY,
                duration: 1500,
                ease: 'Power2',
                onComplete: () => {
                    // Mostrar siguiente fase
                    this.showPhaseDecision();
                }
            });

            // Activar siguiente estación con anticipación
            this.activateStation(this.currentStationIndex);
        } else {
            // Juego terminado - mover fuera de pantalla (abajo)
            this.tweens.add({
                targets: this.product,
                y: CONFIG.GAME.HEIGHT + 100,
                duration: 2000,
                ease: 'Power2'
            });
        }
    }

    update() {
        // Actualizaciones por frame si es necesario
    }
}

