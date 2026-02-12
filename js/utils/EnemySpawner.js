export default class EnemySpawner {
    constructor(scene) {
        this.scene = scene;
        this.currentWave = 1;
        this.maxWaves = 3;
        this.enemiesSpawned = 0;
        this.enemiesInWave = 0;
        this.spawnInterval = 1500; // ms between spawns
        this.lastSpawn = 0;
        this.waveActive = false;
        this.bossSpawned = false;
        this.bossWave = false; // Track if we're in boss wave
    }

    startWave() {
        this.waveActive = true;
        this.enemiesSpawned = 0;

        // Wave 1: 5 enemies, Wave 2: 10 enemies, Wave 3: 15 enemies + boss
        if (this.currentWave === 1) {
            this.enemiesInWave = 5;
        } else if (this.currentWave === 2) {
            this.enemiesInWave = 10;
        } else if (this.currentWave === 3) {
            this.enemiesInWave = 15;
            this.bossWave = true;
            // Spawn boss immediately for wave 3
            this.scene.time.delayedCall(1000, () => {
                this.spawnBoss();
            });
        }

        // Notify UI
        this.scene.events.emit('updateWave', this.currentWave);

        // Wave announcement
        const waveText = this.scene.add.text(
            this.scene.cameras.main.width / 2,
            this.scene.cameras.main.height / 2,
            `WAVE ${this.currentWave}`,
            {
                fontSize: '48px',
                fontFamily: 'monospace',
                fill: '#ffffff',
                stroke: '#000000',
                strokeThickness: 6
            }
        );
        waveText.setOrigin(0.5);
        waveText.setDepth(1000);

        this.scene.tweens.add({
            targets: waveText,
            scale: { from: 0, to: 1.5 },
            alpha: { from: 1, to: 0 },
            duration: 2000,
            ease: 'Power2.out',
            onComplete: () => {
                waveText.destroy();
            }
        });
    }

    update(time, delta) {
        if (!this.waveActive) return;

        // Spawn enemies
        if (this.enemiesSpawned < this.enemiesInWave && time > this.lastSpawn + this.spawnInterval) {
            this.spawnEnemy();
            this.lastSpawn = time;
            this.enemiesSpawned++;
        }

        // Check if wave is complete (for non-boss waves)
        if (!this.bossWave && this.enemiesSpawned >= this.enemiesInWave && this.scene.enemies.getLength() === 0) {
            this.completeWave();
        }

        // For boss wave, just wait for all enemies + boss to be defeated (handled by boss death)
    }

    spawnEnemy() {
        // Spawn from top only for vertical shooter
        const x = Phaser.Math.Between(50, 750);
        const y = -50;

        // Enemy type distribution based on wave
        let type;
        const rand = Math.random();

        if (this.currentWave === 1) {
            // Wave 1: Only small enemies
            type = 'small';
        } else if (this.currentWave === 2) {
            // Wave 2: Mix of small and medium
            type = rand < 0.6 ? 'small' : 'medium';
        } else {
            // Wave 3: All types
            type = rand < 0.4 ? 'small' : rand < 0.7 ? 'medium' : 'big';
        }

        this.scene.createEnemy(x, y, type);
    }

    completeWave() {
        this.waveActive = false;
        this.currentWave++;

        if (this.currentWave <= this.maxWaves) {
            // Start next wave after delay
            this.scene.time.delayedCall(2000, () => {
                this.startWave();
            });
        }
    }

    spawnBoss() {
        if (this.bossSpawned) return;
        this.bossSpawned = true;

        // Boss announcement
        const bossText = this.scene.add.text(
            this.scene.cameras.main.width / 2,
            this.scene.cameras.main.height / 2,
            'FINAL ROUND!\nBOSS APPROACHING!',
            {
                fontSize: '36px',
                fontFamily: 'monospace',
                fill: '#ff0000',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center'
            }
        );
        bossText.setOrigin(0.5);
        bossText.setDepth(1000);

        this.scene.tweens.add({
            targets: bossText,
            alpha: { from: 0, to: 1 },
            duration: 500,
            yoyo: true,
            repeat: 3,
            onComplete: () => {
                bossText.destroy();
                this.scene.createBoss(this.scene.cameras.main.width / 2, -100);
            }
        });
    }
}
