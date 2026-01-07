// Archivo principal - Inicialización del juego
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar UI Controller
    uiController = new UIController();

    // Configuración de Phaser
    const config = {
        type: Phaser.AUTO,
        width: CONFIG.GAME.WIDTH,
        height: CONFIG.GAME.HEIGHT,
        parent: 'game-container',
        backgroundColor: CONFIG.GAME.BACKGROUND_COLOR,
        scene: [GameScene],
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
            width: CONFIG.GAME.WIDTH,
            height: CONFIG.GAME.HEIGHT
        },
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 0 },
                debug: false
            }
        }
    };

    // Crear instancia del juego
    const game = new Phaser.Game(config);

    // Mensaje de bienvenida en consola
    console.log('%c🎮 Proyecto en Cascada - Línea de Producción', 'font-size: 20px; color: #00d4ff; font-weight: bold;');
    console.log('%c📚 Juego educativo sobre la Metodología en Cascada', 'font-size: 14px; color: #fff;');
    console.log('%c⚠️ Objetivo: Experimentar las consecuencias de decisiones en un modelo secuencial rígido', 'font-size: 12px; color: #ffd700;');

    // Mostrar información inicial
    showWelcomeMessage();
});

function showWelcomeMessage() {
    // Crear overlay de bienvenida
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.95);
        z-index: 300;
        animation: fadeIn 0.5s ease;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 20px;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border-radius: 20px;
        padding: 30px 20px;
        max-width: 700px;
        width: 100%;
        margin: 20px auto;
        border: 3px solid #00d4ff;
        box-shadow: 0 0 50px rgba(0, 212, 255, 0.5);
        text-align: center;
        color: white;
    `;

    content.innerHTML = `
        <h1 style="color: #00d4ff; font-size: 28px; margin-bottom: 15px; line-height: 1.3;">
            🎮 Proyecto en Cascada<br>Línea de Producción
        </h1>
        
        <div style="text-align: left; margin: 20px 0; line-height: 1.6; font-size: 14px;">
            <h2 style="color: #00d4ff; margin-bottom: 10px; font-size: 20px;">🎯 Objetivo Educativo</h2>
            <p style="margin-bottom: 10px;">Experimenta de primera mano cómo funciona la <strong>Metodología en Cascada</strong>:</p>
            <ul style="margin: 10px 0; padding-left: 25px;">
                <li style="margin-bottom: 5px;">✅ Secuencia rígida de fases</li>
                <li style="margin-bottom: 5px;">⚠️ Alto costo de errores tardíos</li>
                <li style="margin-bottom: 5px;">📄 Importancia de la documentación</li>
                <li style="margin-bottom: 5px;">🔒 Imposibilidad de retroceder libremente</li>
            </ul>
        </div>
        
        <div style="background: rgba(255, 215, 0, 0.1); padding: 15px; border-radius: 10px; border: 2px solid #ffd700; margin: 15px 0;">
            <p style="color: #ffd700; font-size: 15px; margin: 0; line-height: 1.5;">
                <strong>⚡ Nota Importante:</strong><br>
                Cada decisión que tomes impactará las fases siguientes.<br>
                Los errores tempranos son baratos... hasta que se detectan tarde.
            </p>
        </div>
        
        <div style="text-align: left; margin: 20px 0; font-size: 14px; line-height: 1.5;">
            <h2 style="color: #00d4ff; margin-bottom: 10px; font-size: 20px;">🎮 Cómo Jugar</h2>
            <ol style="padding-left: 25px; line-height: 1.6;">
                <li style="margin-bottom: 8px;">Avanzarás por <strong>5 fases</strong>: Requisitos → Diseño → Implementación → Pruebas → Entrega</li>
                <li style="margin-bottom: 8px;">En cada fase, tomarás decisiones que afectan:
                    <ul style="margin: 8px 0; padding-left: 20px;">
                        <li>💰 Costo del proyecto</li>
                        <li>⏱ Tiempo de desarrollo</li>
                        <li>⭐ Calidad del software</li>
                        <li>😊 Satisfacción del cliente</li>
                    </ul>
                </li>
                <li style="margin-bottom: 8px;">¡Cuidado! Las decisiones apresuradas generan <strong>errores ocultos</strong></li>
                <li style="margin-bottom: 8px;">Los errores se manifiestan en la fase de <strong>Pruebas</strong>... cuando ya es tarde</li>
            </ol>
        </div>
        
        <div style="background: rgba(0, 212, 255, 0.1); padding: 12px; border-radius: 10px; margin: 15px 0;">
            <p style="font-size: 14px; margin: 0; line-height: 1.4;">
                <strong>🏆 Meta:</strong> Completar el proyecto dentro del presupuesto ($200,000)<br>
                y tiempo objetivo (180 días) con alta calidad y cliente satisfecho.
            </p>
        </div>
        
        <button id="btn-start-game" style="
            background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
            color: white;
            border: none;
            border-radius: 10px;
            padding: 15px 40px;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            margin-top: 20px;
            text-transform: uppercase;
            box-shadow: 0 5px 20px rgba(0, 212, 255, 0.4);
            transition: all 0.3s ease;
            width: 100%;
            max-width: 350px;
        ">
            🚀 Comenzar Proyecto
        </button>
    `;

    overlay.appendChild(content);
    document.body.appendChild(overlay);

    // Efecto hover en el botón
    const startBtn = content.querySelector('#btn-start-game');
    startBtn.addEventListener('mouseenter', () => {
        startBtn.style.transform = 'translateY(-3px)';
        startBtn.style.boxShadow = '0 10px 30px rgba(0, 212, 255, 0.6)';
    });
    startBtn.addEventListener('mouseleave', () => {
        startBtn.style.transform = 'translateY(0)';
        startBtn.style.boxShadow = '0 5px 20px rgba(0, 212, 255, 0.4)';
    });

    // Evento click para comenzar
    startBtn.addEventListener('click', () => {
        overlay.style.animation = 'fadeOut 0.5s ease';
        setTimeout(() => {
            overlay.remove();
        }, 500);
    });
}

// Añadir animaciones CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);

