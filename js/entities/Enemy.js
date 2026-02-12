export default class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type = 'small') {
        let spriteKey, health, score, scale, fireRate;

        switch (type) {
            case 'small':
                spriteKey = 'enemy-small';
                health = 1;
                score = 100;
                scale = 1.5;
                fireRate = 2000;
                break;
            case 'medium':
                spriteKey = 'enemy-medium';
                health = 2;
                score = 250;
                scale = 1.5;
                fireRate = 1500;
                break;
            case 'big':
                spriteKey = 'enemy-big';
                health = 3;
                score = 500;
                scale = 2;
                fireRate = 1000;
                break;
        }

        super(scene, x, y, spriteKey, 0);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.type = type;
        this.maxHealth = health;
        this.health = health;
        this.scoreValue = score;
        this.setScale(scale);

        // Play animation
        this.play(`enemy-${type}-fly`);

        // Movement properties for vertical shooter
        this.baseSpeed = type === 'small' ? 100 : type === 'medium' ? 80 : 60;
        this.moveTimer = 0;
        this.sineOffset = Math.random() * Math.PI * 2;

        // Shooting
        this.fireRate = fireRate;
        this.lastFired = 0;
        this.canShoot = true;

        // Set collider
        this.setSize(this.width * 0.7, this.height * 0.7);

        // No rotation needed - sprites already face down

        // Set initial velocity downward
        this.setVelocityY(this.baseSpeed);
    }

    update(time, delta) {
        if (!this.active) return;

        this.moveTimer += delta;

        // Vertical shooter movement - move down with slight side-to-side
        const sineMovement = Math.sin((this.moveTimer * 0.002) + this.sineOffset) * 30;

        if (this.type === 'small') {
            this.setVelocity(sineMovement, this.baseSpeed);
        } else if (this.type === 'medium') {
            this.setVelocity(sineMovement * 0.5, this.baseSpeed);
        } else {
            this.setVelocity(0, this.baseSpeed);
        }

        // Shooting toward player
        if (this.canShoot && time > this.lastFired + this.fireRate) {
            if (this.scene && this.scene.player && !this.scene.player.isDead) {
                this.shoot();
                this.lastFired = time;
            }
        }

        // Destroy if off bottom of screen
        if (this.y > 700) {
            this.destroy();
        }
    }

    shoot() {
        if (!this.active || !this.scene || !this.scene.createEnemyBullet) return;
        if (!this.scene.player || this.scene.player.isDead) return;

        this.scene.sound.play('shot2', { volume: 0.2 });

        // Shoot toward player
        const angle = Phaser.Math.Angle.Between(this.x, this.y, this.scene.player.x, this.scene.player.y);
        const offsetDistance = 15;
        const bulletX = this.x + Math.cos(angle) * offsetDistance;
        const bulletY = this.y + Math.sin(angle) * offsetDistance;

        this.scene.createEnemyBullet(bulletX, bulletY, angle);
    }

    takeDamage(amount = 1) {
        if (!this.active) return;

        this.health -= amount;

        // Flash effect
        this.setTint(0xff0000);
        this.scene.time.delayedCall(50, () => {
            if (this.active) this.clearTint();
        });

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        if (!this.active || !this.scene) return;

        // Save refs before destroy
        const scene = this.scene;
        const x = this.x;
        const y = this.y;

        // Create explosion
        const explosion = scene.add.sprite(x, y, 'explosion');
        explosion.setScale(1.5);
        explosion.play('explode');
        explosion.on('animationcomplete', () => {
            explosion.destroy();
        });

        scene.sound.play('explosion-sound', { volume: 0.3 });

        // Add score
        if (scene.addScore) {
            scene.addScore(this.scoreValue);
        }

        // Chance to drop power-up
        if (Math.random() < 0.15) {
            scene.createPowerUp(x, y);
        }

        this.destroy();
    }
}
