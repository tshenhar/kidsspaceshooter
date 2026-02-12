export default class PowerUp extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        // Random power-up type
        const types = [
            { frame: 0, type: 'rapidFire', color: 0xff0000 },
            { frame: 1, type: 'health', color: 0x0000ff },
            { frame: 2, type: 'speedBoost', color: 0x00ff00 },
            { frame: 3, type: 'scoreMultiplier', color: 0xffff00 }
        ];

        const randomType = Phaser.Math.RND.pick(types);

        super(scene, x, y, 'power-ups', randomType.frame);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.powerUpType = randomType.type;
        this.setScale(2);
        this.setTint(randomType.color);

        // Float downward slowly (vertical shooter)
        this.setVelocityY(40);

        // Floating side-to-side animation
        scene.tweens.add({
            targets: this,
            x: this.x + 20,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Rotate animation
        scene.tweens.add({
            targets: this,
            angle: 360,
            duration: 2000,
            repeat: -1,
            ease: 'Linear'
        });
    }

    update() {
        // Destroy if off bottom of screen
        if (this.y > 650) {
            this.destroy();
        }
    }

    collect() {
        if (!this.active || !this.scene) return;

        // Particle effect
        const particles = this.scene.add.particles(this.x, this.y, 'power-ups', {
            frame: this.frame.name,
            speed: { min: 50, max: 100 },
            scale: { start: 1, end: 0 },
            lifespan: 500,
            quantity: 8,
            tint: this.tintTopLeft
        });

        this.scene.time.delayedCall(500, () => {
            if (particles && particles.active) {
                particles.destroy();
            }
        });

        this.destroy();
    }
}
