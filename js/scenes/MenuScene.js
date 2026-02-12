export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Title
        const title = this.add.text(width / 2, height / 3, 'SPACE SHOOTER', {
            fontSize: '48px',
            fontFamily: 'monospace',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });
        title.setOrigin(0.5);

        // Start button
        const startButton = this.add.text(width / 2, height / 2, 'START GAME', {
            fontSize: '32px',
            fontFamily: 'monospace',
            fill: '#00ff00',
            stroke: '#000000',
            strokeThickness: 3
        });
        startButton.setOrigin(0.5);
        startButton.setInteractive({ useHandCursor: true });

        // High score display
        const highScore = localStorage.getItem('spaceShooterHighScore') || 0;
        const highScoreText = this.add.text(width / 2, height / 2 + 80, `HIGH SCORE: ${highScore}`, {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#ffff00',
            stroke: '#000000',
            strokeThickness: 2
        });
        highScoreText.setOrigin(0.5);

        // Controls info
        const controls = this.add.text(width / 2, height - 80, 'ARROWS/WASD - Move  |  SPACE - Shoot', {
            fontSize: '14px',
            fontFamily: 'monospace',
            fill: '#888888'
        });
        controls.setOrigin(0.5);

        // Hover effect
        startButton.on('pointerover', () => {
            startButton.setStyle({ fill: '#ffffff' });
        });

        startButton.on('pointerout', () => {
            startButton.setStyle({ fill: '#00ff00' });
        });

        // Start game on click
        startButton.on('pointerdown', () => {
            this.sound.play('shot1');
            this.scene.start('GameScene');
            this.scene.launch('UIScene');
        });

        // Also allow SPACE or ENTER to start
        this.input.keyboard.once('keydown-SPACE', () => {
            this.sound.play('shot1');
            this.scene.start('GameScene');
            this.scene.launch('UIScene');
        });

        this.input.keyboard.once('keydown-ENTER', () => {
            this.sound.play('shot1');
            this.scene.start('GameScene');
            this.scene.launch('UIScene');
        });
    }
}
