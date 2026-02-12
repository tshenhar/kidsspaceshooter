export default class Boss extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy-big', 1);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setScale(3);
        this.play('enemy-big-fly');

        // Boss stats
        this.maxHealth = 50;
        this.health = this.maxHealth;
        this.scoreValue = 5000;
        this.phase = 1;

        // Movement
        this.moveTimer = 0;
        this.moveSpeed = 100;
        this.moveDirection = 1;
        this.startY = y;

        // Attack patterns
        this.attackTimer = 0;
        this.attackInterval = 3000;
        this.lastAttack = 0;

        // Set collider
        this.setSize(this.width * 0.6, this.height * 0.6);

        // Show boss health bar
        scene.events.emit('showBossHealth', this.maxHealth);

        // Entrance animation (spawn from top center)
        this.x = scene.cameras.main.width / 2;
        this.y = -100;
        this.entryComplete = false;
        scene.tweens.add({
            targets: this,
            y: 120,
            duration: 2000,
            ease: 'Power2.out',
            onComplete: () => {
                this.entryComplete = true;
            }
        });
    }

    update(time, delta) {
        if (!this.entryComplete || !this.active) return;

        // Move side to side at top of screen
        this.moveTimer += delta;
        const centerX = this.scene.cameras.main.width / 2;
        const xRange = 250;
        const speed = 0.001;

        this.x = centerX + Math.sin(this.moveTimer * speed) * xRange;
        this.y = 120;

        // No rotation needed - sprite already faces down

        // Attack patterns
        if (time > this.lastAttack + this.attackInterval) {
            if (this.phase === 1) {
                this.circularShot();
            } else {
                if (Math.random() > 0.5) {
                    this.circularShot();
                } else {
                    this.trackingShot();
                }
            }
            this.lastAttack = time;
        }
    }

    circularShot() {
        if (!this.active || !this.scene) return;
        this.scene.sound.play('shot2', { volume: 0.4 });

        const numBullets = 12;
        for (let i = 0; i < numBullets; i++) {
            const angle = (i / numBullets) * Math.PI * 2;
            this.scene.createBossBullet(this.x, this.y, angle);
        }
    }

    trackingShot() {
        if (!this.active || !this.scene) return;
        if (!this.scene.player || this.scene.player.isDead) return;

        this.scene.sound.play('shot2', { volume: 0.4 });

        const scene = this.scene;
        const bossX = this.x;
        const bossY = this.y;

        for (let i = 0; i < 3; i++) {
            const angle = Phaser.Math.Angle.Between(
                bossX, bossY,
                scene.player.x, scene.player.y
            ) + (i - 1) * 0.2;

            scene.time.delayedCall(i * 150, () => {
                if (scene.sys && scene.sys.isActive()) {
                    scene.createBossBullet(bossX, bossY, angle);
                }
            });
        }
    }

    takeDamage(amount = 1) {
        if (!this.active) return;

        this.health -= amount;

        // Flash effect
        this.setTint(0xff0000);
        this.scene.time.delayedCall(50, () => {
            if (this.active) this.clearTint();
        });

        // Update health bar
        this.scene.events.emit('updateBossHealth', this.health);

        // Check phase change
        if (this.health <= this.maxHealth / 2 && this.phase === 1) {
            this.phase = 2;
            this.attackInterval = 2000;
            this.moveSpeed = 150;

            // Flash to indicate phase change
            this.scene.cameras.main.flash(500, 255, 0, 0);
        }

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        if (!this.active || !this.scene) return;

        // Save references before destroy
        const scene = this.scene;
        const bossX = this.x;
        const bossY = this.y;
        const scoreValue = this.scoreValue;

        // Destroy the boss sprite first to prevent further interactions
        this.destroy();

        // Large explosion chain using saved references
        for (let i = 0; i < 5; i++) {
            scene.time.delayedCall(i * 200, () => {
                if (!scene.sys || !scene.sys.isActive()) return;

                const offsetX = Phaser.Math.Between(-30, 30);
                const offsetY = Phaser.Math.Between(-30, 30);

                const explosion = scene.add.sprite(bossX + offsetX, bossY + offsetY, 'explosion');
                explosion.setScale(2 + Math.random());
                explosion.play('explode');
                explosion.on('animationcomplete', () => {
                    explosion.destroy();
                });

                scene.sound.play('explosion-sound', { volume: 0.5 });
            });
        }

        // Camera shake
        scene.cameras.main.shake(500, 0.01);

        // Slow motion effect
        scene.time.timeScale = 0.5;
        scene.time.delayedCall(1000, () => {
            if (scene.sys && scene.sys.isActive()) {
                scene.time.timeScale = 1;
            }
        });

        // Add score
        if (scene.addScore) {
            scene.addScore(scoreValue);
        }

        // Full health restore
        if (scene.player) {
            scene.player.health = scene.player.maxHealth;
            scene.events.emit('updateHealth', scene.player.health);
        }

        // Hide boss health bar
        scene.events.emit('hideBossHealth');

        // Victory after delay
        scene.time.delayedCall(2000, () => {
            if (scene.sys && scene.sys.isActive()) {
                scene.victory();
            }
        });
    }
}
