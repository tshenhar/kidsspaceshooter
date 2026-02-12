export default class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, angle = 0, speed = 400, isPlayerBullet = true) {
        const frame = isPlayerBullet ? 0 : 2;
        super(scene, x, y, 'laser-bolts', frame);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setScale(2);
        this.isPlayerBullet = isPlayerBullet;

        // Store desired velocity - will be applied by factory method after group.add()
        this.bulletAngle = angle;
        this.bulletSpeed = speed;

        // Set collider size
        this.setSize(6, 12);
    }

    // Called by GameScene factory methods AFTER adding to group
    applyVelocity() {
        this.setVelocity(
            Math.cos(this.bulletAngle) * this.bulletSpeed,
            Math.sin(this.bulletAngle) * this.bulletSpeed
        );
    }

    update() {
        // Destroy if off screen
        if (this.x > 850 || this.x < -50 || this.y > 650 || this.y < -50) {
            this.destroy();
        }
    }
}
