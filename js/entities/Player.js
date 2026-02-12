export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player-ship', 0);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setScale(2);
        this.play('player-idle');

        // Player stats
        this.maxHealth = 3;
        this.health = this.maxHealth;
        this.lives = 3;
        this.speed = 200;
        this.baseSpeed = 200;
        this.fireRate = 300; // ms between shots
        this.baseFireRate = 300;
        this.lastFired = 0;
        this.isInvincible = false;
        this.isDead = false;

        // Power-ups
        this.activePowerUps = [];
        this.hasRapidFire = false;
        this.hasSpeedBoost = false;
        this.scoreMultiplier = 1;

        // Set collider size
        this.setSize(12, 12);
        this.setCollideWorldBounds(true);

        // Input keys
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.wasd = scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });
        this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update(time, delta) {
        if (this.isDead) return;

        // Movement (all 4 directions)
        this.setVelocity(0);

        if (this.cursors.left.isDown || this.wasd.left.isDown) {
            this.setVelocityX(-this.speed);
        } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
            this.setVelocityX(this.speed);
        }

        if (this.cursors.up.isDown || this.wasd.up.isDown) {
            this.setVelocityY(-this.speed);
        } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
            this.setVelocityY(this.speed);
        }

        // Normalize diagonal movement
        if (this.body.velocity.x !== 0 && this.body.velocity.y !== 0) {
            this.setVelocity(this.body.velocity.x * 0.707, this.body.velocity.y * 0.707);
        }

        // No rotation needed - sprite already faces up

        // Shooting straight up (hold space for continuous fire)
        if (this.spaceKey.isDown && time > this.lastFired + this.fireRate) {
            this.shoot();
            this.lastFired = time;
        }

        // Update power-up timers
        this.updatePowerUps(delta);
    }

    shoot() {
        this.scene.sound.play('shot1', { volume: 0.3 });

        // Shoot straight up from the nose of the ship
        const angle = -Math.PI / 2; // Straight up
        const bulletSpeed = 500;
        const bulletX = this.x;
        const bulletY = this.y - 20; // Spawn above the ship

        this.scene.createPlayerBullet(bulletX, bulletY, angle, bulletSpeed);
    }

    takeDamage(amount = 1) {
        if (this.isInvincible || this.isDead) return;

        this.health -= amount;
        this.scene.sound.play('hit', { volume: 0.5 });

        // Flash effect
        this.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            if (this.active) this.clearTint();
        });

        // Camera shake
        this.scene.cameras.main.shake(200, 0.005);

        this.scene.events.emit('updateHealth', this.health);

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.isDead = true;
        this.lives--;

        // Create explosion
        const explosion = this.scene.add.sprite(this.x, this.y, 'explosion');
        explosion.setScale(2);
        explosion.play('explode');
        explosion.on('animationcomplete', () => {
            explosion.destroy();
        });

        this.scene.sound.play('explosion-sound', { volume: 0.5 });
        this.setVisible(false);

        this.scene.events.emit('updateLives', this.lives);

        if (this.lives > 0) {
            // Respawn after delay
            this.scene.time.delayedCall(2000, () => {
                this.respawn();
            });
        } else {
            // Game over
            this.scene.time.delayedCall(2000, () => {
                this.scene.gameOver();
            });
        }
    }

    respawn() {
        this.x = this.scene.cameras.main.width / 2;
        this.y = this.scene.cameras.main.height - 60;
        this.health = this.maxHealth;
        this.isDead = false;
        this.setVisible(true);

        // Brief invincibility
        this.isInvincible = true;
        this.setAlpha(0.5);

        // Blink effect
        this.scene.tweens.add({
            targets: this,
            alpha: { from: 0.3, to: 0.8 },
            duration: 200,
            yoyo: true,
            repeat: 10,
            onComplete: () => {
                this.isInvincible = false;
                this.setAlpha(1);
            }
        });

        this.scene.events.emit('updateHealth', this.health);
    }

    heal(amount = 1) {
        this.health = Math.min(this.health + amount, this.maxHealth);
        this.scene.events.emit('updateHealth', this.health);
    }

    addPowerUp(type, duration = 15000) {
        switch (type) {
            case 'rapidFire':
                this.hasRapidFire = true;
                this.fireRate = this.baseFireRate / 2;
                this.addTimedPowerUp('RAPID FIRE', '#ff0000', duration, () => {
                    this.hasRapidFire = false;
                    this.fireRate = this.baseFireRate;
                });
                break;

            case 'speedBoost':
                this.hasSpeedBoost = true;
                this.speed = this.baseSpeed * 1.5;
                this.addTimedPowerUp('SPEED BOOST', '#00ff00', duration, () => {
                    this.hasSpeedBoost = false;
                    this.speed = this.baseSpeed;
                });
                break;

            case 'scoreMultiplier':
                this.scoreMultiplier = 2;
                this.addTimedPowerUp('SCORE x2', '#ffff00', duration, () => {
                    this.scoreMultiplier = 1;
                });
                break;

            case 'health':
                this.heal(1);
                break;
        }

        this.scene.events.emit('updatePowerUps', this.activePowerUps);
    }

    addTimedPowerUp(name, color, duration, onExpire) {
        const powerUp = {
            name: name,
            color: color,
            timeLeft: duration,
            onExpire: onExpire
        };

        this.activePowerUps.push(powerUp);
    }

    updatePowerUps(delta) {
        for (let i = this.activePowerUps.length - 1; i >= 0; i--) {
            const powerUp = this.activePowerUps[i];
            powerUp.timeLeft -= delta;

            if (powerUp.timeLeft <= 0) {
                if (powerUp.onExpire) {
                    powerUp.onExpire();
                }
                this.activePowerUps.splice(i, 1);
                this.scene.events.emit('updatePowerUps', this.activePowerUps);
            }
        }
    }
}
