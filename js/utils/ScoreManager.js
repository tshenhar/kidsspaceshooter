export default class ScoreManager {
    constructor(scene) {
        this.scene = scene;
        this.score = 0;
        this.combo = 0;
        this.comboMultiplier = 1;
        this.comboTimer = 0;
        this.comboTimeout = 2000; // 2 seconds to maintain combo
        this.maxComboMultiplier = 4;
    }

    addScore(points) {
        // Apply player multiplier and combo
        const player = this.scene.player;
        const multiplier = player ? player.scoreMultiplier : 1;
        const totalPoints = Math.floor(points * multiplier * this.comboMultiplier);

        this.score += totalPoints;

        // Update combo
        this.combo++;
        this.comboTimer = Date.now();

        // Update combo multiplier
        if (this.combo >= 10) {
            this.comboMultiplier = 4;
        } else if (this.combo >= 6) {
            this.comboMultiplier = 3;
        } else if (this.combo >= 3) {
            this.comboMultiplier = 2;
        } else {
            this.comboMultiplier = 1;
        }

        // Emit score update
        this.scene.events.emit('updateScore', this.score);
        this.scene.events.emit('updateCombo', this.combo, this.comboMultiplier);
    }

    update() {
        // Reset combo if timeout
        if (this.combo > 0 && Date.now() - this.comboTimer > this.comboTimeout) {
            this.combo = 0;
            this.comboMultiplier = 1;
            this.scene.events.emit('updateCombo', this.combo, this.comboMultiplier);
        }
    }

    getScore() {
        return this.score;
    }

    reset() {
        this.score = 0;
        this.combo = 0;
        this.comboMultiplier = 1;
        this.comboTimer = 0;
    }
}
