import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Boss from '../entities/Boss.js';
import Bullet from '../entities/Bullet.js';
import PowerUp from '../entities/PowerUp.js';
import EnemySpawner from '../utils/EnemySpawner.js';
import ScoreManager from '../utils/ScoreManager.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        // Game state
        this.gameStarted = true;
        this.isPaused = false;
        this.isGameOver = false;
        this.isVictory = false;

        // Create scrolling background
        this.createBackground();

        // Initialize groups
        this.playerBullets = this.physics.add.group({
            classType: Bullet,
            runChildUpdate: true
        });

        this.enemyBullets = this.physics.add.group({
            classType: Bullet,
            runChildUpdate: true
        });

        this.enemies = this.physics.add.group({
            classType: Enemy,
            runChildUpdate: true
        });

        this.powerUps = this.physics.add.group({
            classType: PowerUp,
            runChildUpdate: true
        });

        this.bosses = this.physics.add.group({
            classType: Boss,
            runChildUpdate: true
        });

        // Create player (bottom center for vertical shooter)
        this.player = new Player(this, this.cameras.main.width / 2, this.cameras.main.height - 60);

        // Initialize managers
        this.enemySpawner = new EnemySpawner(this);
        this.scoreManager = new ScoreManager(this);

        // Set up collisions
        this.setupCollisions();

        // Start first wave
        this.time.delayedCall(1000, () => {
            this.enemySpawner.startWave();
        });

        // Show tutorial text
        this.showTutorial();

        // Pause key
        this.input.keyboard.on('keydown-ESC', () => {
            this.togglePause();
        });

        // Initial UI update
        this.events.emit('updateScore', 0);
        this.events.emit('updateHealth', this.player.health);
        this.events.emit('updateLives', this.player.lives);
    }

    createBackground() {
        // Space background (vertical scrolling)
        this.bg1 = this.add.tileSprite(0, 0, 800, 600, 'space-bg');
        this.bg1.setOrigin(0, 0);
        this.bg1.setScrollFactor(0);

        this.stars = this.add.tileSprite(0, 0, 800, 600, 'space-stars');
        this.stars.setOrigin(0, 0);
        this.stars.setScrollFactor(0);
        this.stars.setAlpha(0.7);
    }

    setupCollisions() {
        // Player bullets hit enemies
        this.physics.add.overlap(
            this.playerBullets,
            this.enemies,
            this.bulletHitEnemy,
            null,
            this
        );

        // Player bullets hit boss
        this.physics.add.overlap(
            this.playerBullets,
            this.bosses,
            this.bulletHitBoss,
            null,
            this
        );

        // Enemy bullets hit player
        this.physics.add.overlap(
            this.enemyBullets,
            this.player,
            this.enemyBulletHitPlayer,
            null,
            this
        );

        // Enemies hit player
        this.physics.add.overlap(
            this.enemies,
            this.player,
            this.enemyHitPlayer,
            null,
            this
        );

        // Boss hits player
        this.physics.add.overlap(
            this.bosses,
            this.player,
            this.bossHitPlayer,
            null,
            this
        );

        // Player collects power-ups
        this.physics.add.overlap(
            this.player,
            this.powerUps,
            this.collectPowerUp,
            null,
            this
        );
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver || this.isVictory) return;

        // Scroll background vertically (downward = stars moving past)
        this.bg1.tilePositionY -= 0.3;
        this.stars.tilePositionY -= 1;

        // Update player
        if (this.player && !this.player.isDead) {
            this.player.update(time, delta);
        }

        // Update spawner
        this.enemySpawner.update(time, delta);

        // Update score manager
        this.scoreManager.update();
    }

    // Factory methods - velocity applied AFTER group.add() to ensure physics body is ready
    createPlayerBullet(x, y, angle, speed) {
        const bullet = new Bullet(this, x, y, angle, speed, true);
        this.playerBullets.add(bullet);
        bullet.applyVelocity();
    }

    createEnemyBullet(x, y, angle) {
        const bullet = new Bullet(this, x, y, angle, 250, false);
        this.enemyBullets.add(bullet);
        bullet.applyVelocity();
    }

    createBossBullet(x, y, angle) {
        const bullet = new Bullet(this, x, y, angle, 200, false);
        this.enemyBullets.add(bullet);
        bullet.applyVelocity();
    }

    createEnemy(x, y, type) {
        const enemy = new Enemy(this, x, y, type);
        this.enemies.add(enemy);
    }

    createPowerUp(x, y) {
        const powerUp = new PowerUp(this, x, y);
        this.powerUps.add(powerUp);
    }

    createBoss(x, y) {
        const boss = new Boss(this, x, y);
        this.bosses.add(boss);
        return boss;
    }

    // Collision handlers - with safety checks to prevent crashes on destroyed objects
    bulletHitEnemy(bullet, enemy) {
        if (!bullet.active || !enemy.active) return;
        bullet.destroy();
        enemy.takeDamage(1);
    }

    bulletHitBoss(bullet, boss) {
        if (!bullet.active || !boss.active) return;
        bullet.destroy();
        boss.takeDamage(1);
    }

    enemyBulletHitPlayer(player, bullet) {
        if (!bullet.active || !player.active) return;
        bullet.destroy();
        player.takeDamage(1);
    }

    enemyHitPlayer(player, enemy) {
        if (!player.active || !enemy.active) return;
        enemy.takeDamage(999); // Destroy enemy
        player.takeDamage(1);
    }

    bossHitPlayer(player, boss) {
        if (!player.active || !boss.active) return;
        player.takeDamage(1);
    }

    collectPowerUp(player, powerUp) {
        if (!player.active || !powerUp.active) return;
        this.sound.play('hit', { volume: 0.3, rate: 1.5 });

        // Apply power-up
        player.addPowerUp(powerUp.powerUpType);

        // Collect animation
        powerUp.collect();
    }

    // Score management
    addScore(points) {
        this.scoreManager.addScore(points);
    }

    // Game state methods
    showTutorial() {
        const tutorialText = this.add.text(
            this.cameras.main.width / 2,
            100,
            'ARROWS/WASD - Move  |  SPACE - Shoot',
            {
                fontSize: '16px',
                fontFamily: 'monospace',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
                backgroundColor: '#000000aa',
                padding: { x: 10, y: 5 }
            }
        );
        tutorialText.setOrigin(0.5);
        tutorialText.setDepth(100);

        // Fade out after 10 seconds
        this.time.delayedCall(10000, () => {
            this.tweens.add({
                targets: tutorialText,
                alpha: 0,
                duration: 1000,
                onComplete: () => {
                    tutorialText.destroy();
                }
            });
        });
    }

    togglePause() {
        if (this.isGameOver || this.isVictory) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.physics.pause();
            this.time.paused = true;

            // Show pause menu
            this.pauseOverlay = this.add.rectangle(
                this.cameras.main.width / 2,
                this.cameras.main.height / 2,
                this.cameras.main.width,
                this.cameras.main.height,
                0x000000,
                0.7
            );
            this.pauseOverlay.setDepth(999);

            this.pauseText = this.add.text(
                this.cameras.main.width / 2,
                this.cameras.main.height / 2,
                'PAUSED\n\nPress ESC to Resume',
                {
                    fontSize: '36px',
                    fontFamily: 'monospace',
                    fill: '#ffffff',
                    stroke: '#000000',
                    strokeThickness: 4,
                    align: 'center'
                }
            );
            this.pauseText.setOrigin(0.5);
            this.pauseText.setDepth(1000);
        } else {
            this.physics.resume();
            this.time.paused = false;

            if (this.pauseOverlay) {
                this.pauseOverlay.destroy();
                this.pauseText.destroy();
            }
        }
    }

    gameOver() {
        this.isGameOver = true;
        this.physics.pause();

        // Game over overlay
        const overlay = this.add.rectangle(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000,
            0.8
        );
        overlay.setDepth(999);

        const gameOverText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 - 80,
            'GAME OVER',
            {
                fontSize: '64px',
                fontFamily: 'monospace',
                fill: '#ff0000',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        gameOverText.setOrigin(0.5);
        gameOverText.setDepth(1000);

        const finalScore = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            `Final Score: ${this.scoreManager.score}`,
            {
                fontSize: '32px',
                fontFamily: 'monospace',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        finalScore.setOrigin(0.5);
        finalScore.setDepth(1000);

        const retryText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 + 80,
            'Press SPACE to Retry',
            {
                fontSize: '24px',
                fontFamily: 'monospace',
                fill: '#00ff00',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        retryText.setOrigin(0.5);
        retryText.setDepth(1000);

        // Blink retry text
        this.tweens.add({
            targets: retryText,
            alpha: { from: 1, to: 0.3 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        // Allow retry
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.stop('UIScene');
            this.scene.restart();
            this.scene.launch('UIScene');
        });
    }

    victory() {
        this.isVictory = true;
        this.physics.pause();

        // Victory overlay
        const overlay = this.add.rectangle(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000,
            0.8
        );
        overlay.setDepth(999);

        const victoryText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 - 80,
            'VICTORY!',
            {
                fontSize: '64px',
                fontFamily: 'monospace',
                fill: '#00ff00',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        victoryText.setOrigin(0.5);
        victoryText.setDepth(1000);

        // Victory animation
        this.tweens.add({
            targets: victoryText,
            scale: { from: 0.8, to: 1.2 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });

        const finalScore = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            `Final Score: ${this.scoreManager.score}`,
            {
                fontSize: '32px',
                fontFamily: 'monospace',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        finalScore.setOrigin(0.5);
        finalScore.setDepth(1000);

        const menuText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 + 80,
            'Press SPACE to Return to Menu',
            {
                fontSize: '24px',
                fontFamily: 'monospace',
                fill: '#00ff00',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        menuText.setOrigin(0.5);
        menuText.setDepth(1000);

        // Return to menu
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.stop('UIScene');
            this.scene.start('MenuScene');
        });
    }
}
