export default class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    create() {
        // Score text
        this.scoreText = this.add.text(16, 16, 'SCORE: 0', {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        });

        // High score text
        const highScore = localStorage.getItem('spaceShooterHighScore') || 0;
        this.highScoreText = this.add.text(this.cameras.main.width - 16, 16, `HIGH: ${highScore}`, {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#ffff00',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.highScoreText.setOrigin(1, 0);

        // Health text
        this.healthText = this.add.text(16, this.cameras.main.height - 36, 'HEALTH: 3', {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#ff0000',
            stroke: '#000000',
            strokeThickness: 3
        });

        // Lives text
        this.livesText = this.add.text(16, this.cameras.main.height - 66, 'LIVES: 3', {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#00ff00',
            stroke: '#000000',
            strokeThickness: 3
        });

        // Wave text
        this.waveText = this.add.text(this.cameras.main.width / 2, 16, 'WAVE: 1', {
            fontSize: '20px',
            fontFamily: 'monospace',
            fill: '#00ffff',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.waveText.setOrigin(0.5, 0);

        // Combo text (hidden initially)
        this.comboText = this.add.text(this.cameras.main.width / 2, 60, '', {
            fontSize: '24px',
            fontFamily: 'monospace',
            fill: '#ff00ff',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.comboText.setOrigin(0.5, 0);
        this.comboText.setVisible(false);

        // Power-up indicators container
        this.powerUpIcons = this.add.container(this.cameras.main.width - 16, this.cameras.main.height - 100);

        // Listen for updates from GameScene
        this.events = this.scene.get('GameScene').events;

        this.events.on('updateScore', this.updateScore, this);
        this.events.on('updateHealth', this.updateHealth, this);
        this.events.on('updateLives', this.updateLives, this);
        this.events.on('updateWave', this.updateWave, this);
        this.events.on('updateCombo', this.updateCombo, this);
        this.events.on('updatePowerUps', this.updatePowerUps, this);
        this.events.on('showBossHealth', this.showBossHealth, this);
        this.events.on('updateBossHealth', this.updateBossHealth, this);
        this.events.on('hideBossHealth', this.hideBossHealth, this);
    }

    updateScore(score) {
        this.scoreText.setText(`SCORE: ${score}`);

        const highScore = localStorage.getItem('spaceShooterHighScore') || 0;
        if (score > highScore) {
            localStorage.setItem('spaceShooterHighScore', score);
            this.highScoreText.setText(`HIGH: ${score}`);
        }
    }

    updateHealth(health) {
        this.healthText.setText(`HEALTH: ${health}`);
    }

    updateLives(lives) {
        this.livesText.setText(`LIVES: ${lives}`);
    }

    updateWave(wave) {
        this.waveText.setText(`WAVE: ${wave}`);
    }

    updateCombo(combo, multiplier) {
        if (combo > 1) {
            this.comboText.setText(`COMBO x${multiplier}!`);
            this.comboText.setVisible(true);

            // Pulse animation
            this.tweens.add({
                targets: this.comboText,
                scale: { from: 1.2, to: 1 },
                duration: 200,
                ease: 'Back.out'
            });
        } else {
            this.comboText.setVisible(false);
        }
    }

    updatePowerUps(activePowerUps) {
        this.powerUpIcons.removeAll(true);

        let yOffset = 0;
        activePowerUps.forEach(powerUp => {
            const icon = this.add.text(0, yOffset, powerUp.name, {
                fontSize: '14px',
                fontFamily: 'monospace',
                fill: powerUp.color,
                stroke: '#000000',
                strokeThickness: 2
            });
            icon.setOrigin(1, 0);
            this.powerUpIcons.add(icon);
            yOffset += 20;
        });
    }

    showBossHealth(maxHealth) {
        if (!this.bossHealthBar) {
            const width = this.cameras.main.width;

            // Boss name
            this.bossNameText = this.add.text(width / 2, 60, 'BOSS', {
                fontSize: '24px',
                fontFamily: 'monospace',
                fill: '#ff0000',
                stroke: '#000000',
                strokeThickness: 4
            });
            this.bossNameText.setOrigin(0.5, 0);

            // Health bar background
            this.bossHealthBarBg = this.add.graphics();
            this.bossHealthBarBg.fillStyle(0x660000, 1);
            this.bossHealthBarBg.fillRect(width / 2 - 200, 90, 400, 20);

            // Health bar
            this.bossHealthBar = this.add.graphics();
        }

        this.bossMaxHealth = maxHealth;
        this.updateBossHealth(maxHealth);
    }

    updateBossHealth(currentHealth) {
        if (this.bossHealthBar && this.bossMaxHealth) {
            const width = this.cameras.main.width;
            const healthPercent = currentHealth / this.bossMaxHealth;

            this.bossHealthBar.clear();
            this.bossHealthBar.fillStyle(0xff0000, 1);
            this.bossHealthBar.fillRect(width / 2 - 200, 90, 400 * healthPercent, 20);
        }
    }

    hideBossHealth() {
        if (this.bossHealthBar) {
            this.bossHealthBar.destroy();
            this.bossHealthBarBg.destroy();
            this.bossNameText.destroy();
            this.bossHealthBar = null;
        }
    }
}
