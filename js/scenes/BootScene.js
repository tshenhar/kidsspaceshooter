export default class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Create loading bar
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

        const loadingText = this.make.text({
            x: width / 2,
            y: height / 2 - 50,
            text: 'Loading...',
            style: {
                font: '20px monospace',
                fill: '#ffffff'
            }
        });
        loadingText.setOrigin(0.5, 0.5);

        const percentText = this.make.text({
            x: width / 2,
            y: height / 2,
            text: '0%',
            style: {
                font: '18px monospace',
                fill: '#ffffff'
            }
        });
        percentText.setOrigin(0.5, 0.5);

        // Update loading bar
        this.load.on('progress', (value) => {
            percentText.setText(parseInt(value * 100) + '%');
            progressBar.clear();
            progressBar.fillStyle(0xffffff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
            percentText.destroy();
        });

        // Load space backgrounds
        this.load.image('space-bg', 'assets/backgrounds/space-bg.png');
        this.load.image('space-stars', 'assets/backgrounds/space-stars.png');

        // Load sounds
        this.load.audio('shot1', 'assets/sounds/shot1.wav');
        this.load.audio('shot2', 'assets/sounds/shot2.wav');
        this.load.audio('hit', 'assets/sounds/hit.wav');
        this.load.audio('explosion-sound', 'assets/sounds/explosion.wav');
    }

    create() {
        // Generate all pixel art sprites for vertical shooter
        this.generateSprites();

        // Create animations
        this.createAnimations();

        // Start menu scene
        this.scene.start('MenuScene');
    }

    generateSprites() {
        this.generatePlayerShip();
        this.generateEnemySmall();
        this.generateEnemyMedium();
        this.generateEnemyBig();
        this.generateLaserBolts();
        this.generatePowerUps();
        this.generateExplosion();
    }

    generatePlayerShip() {
        // Player ship facing UP - 16x16, single frame
        const fw = 16, fh = 16;
        const gfx = this.make.graphics({ add: false });

        // Frame 0 - ship facing up
        // Body
        gfx.fillStyle(0x4488ff);
        gfx.fillRect(6, 3, 4, 11);   // center column
        gfx.fillRect(5, 5, 6, 8);    // wider body
        // Wings
        gfx.fillStyle(0x3366cc);
        gfx.fillRect(2, 8, 3, 5);    // left wing
        gfx.fillRect(11, 8, 3, 5);   // right wing
        gfx.fillRect(1, 10, 2, 3);   // left wing tip
        gfx.fillRect(13, 10, 2, 3);  // right wing tip
        // Nose
        gfx.fillStyle(0x66aaff);
        gfx.fillRect(7, 1, 2, 3);    // nose tip
        // Cockpit
        gfx.fillStyle(0x00ffff);
        gfx.fillRect(7, 5, 2, 2);    // cockpit window
        // Engine glow
        gfx.fillStyle(0xff6600);
        gfx.fillRect(6, 14, 4, 2);   // engine exhaust
        gfx.fillStyle(0xffaa00);
        gfx.fillRect(7, 14, 2, 2);   // engine core

        gfx.generateTexture('player-ship', fw, fh);
        gfx.destroy();

        // Add frame data
        const tex = this.textures.get('player-ship');
        tex.add(0, 0, 0, 0, fw, fh);
    }

    generateEnemySmall() {
        // Small enemy facing DOWN - 2 frames, 16x16 each
        const fw = 16, fh = 16;
        const totalW = fw * 2;
        const gfx = this.make.graphics({ add: false });

        // Frame 0
        this.drawSmallEnemy(gfx, 0, 0xee3355, 0xff4466);
        // Frame 1 (slightly different tint for animation)
        this.drawSmallEnemy(gfx, fw, 0xff4466, 0xff6688);

        gfx.generateTexture('enemy-small', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('enemy-small');
        tex.add(0, 0, 0, 0, fw, fh);
        tex.add(1, 0, fw, 0, fw, fh);
    }

    drawSmallEnemy(gfx, ox, color1, color2) {
        // Small enemy pointing DOWN
        gfx.fillStyle(color1);
        gfx.fillRect(ox + 6, 1, 4, 3);    // top
        gfx.fillRect(ox + 4, 3, 8, 4);    // body
        gfx.fillRect(ox + 3, 5, 10, 3);   // wide part
        gfx.fillStyle(color2);
        gfx.fillRect(ox + 5, 8, 6, 3);    // bottom section
        gfx.fillRect(ox + 6, 11, 4, 2);   // point
        gfx.fillRect(ox + 7, 13, 2, 2);   // tip
        // Eyes
        gfx.fillStyle(0xffff00);
        gfx.fillRect(ox + 5, 4, 2, 2);
        gfx.fillRect(ox + 9, 4, 2, 2);
    }

    generateEnemyMedium() {
        // Medium enemy facing DOWN - 2 frames, 32x16 each
        const fw = 32, fh = 16;
        const totalW = fw * 2;
        const gfx = this.make.graphics({ add: false });

        // Frame 0
        this.drawMediumEnemy(gfx, 0, 0xcc6600, 0xff8800);
        // Frame 1
        this.drawMediumEnemy(gfx, fw, 0xff8800, 0xffaa33);

        gfx.generateTexture('enemy-medium', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('enemy-medium');
        tex.add(0, 0, 0, 0, fw, fh);
        tex.add(1, 0, fw, 0, fw, fh);
    }

    drawMediumEnemy(gfx, ox, color1, color2) {
        // Medium enemy pointing DOWN - wider ship
        gfx.fillStyle(color1);
        gfx.fillRect(ox + 10, 1, 12, 3);   // top
        gfx.fillRect(ox + 6, 3, 20, 4);    // upper body
        gfx.fillRect(ox + 4, 6, 24, 3);    // wide mid
        gfx.fillStyle(color2);
        gfx.fillRect(ox + 8, 9, 16, 3);    // lower body
        gfx.fillRect(ox + 12, 12, 8, 2);   // point
        gfx.fillRect(ox + 14, 14, 4, 2);   // tip
        // Wing tips
        gfx.fillStyle(color1);
        gfx.fillRect(ox + 2, 5, 3, 5);     // left wing
        gfx.fillRect(ox + 27, 5, 3, 5);    // right wing
        // Eyes
        gfx.fillStyle(0xff0000);
        gfx.fillRect(ox + 11, 4, 3, 2);
        gfx.fillRect(ox + 18, 4, 3, 2);
    }

    generateEnemyBig() {
        // Big enemy facing DOWN - 2 frames, 32x32 each
        const fw = 32, fh = 32;
        const totalW = fw * 2;
        const gfx = this.make.graphics({ add: false });

        // Frame 0
        this.drawBigEnemy(gfx, 0, 0x881155, 0xaa2277);
        // Frame 1
        this.drawBigEnemy(gfx, fw, 0xaa2277, 0xcc3399);

        gfx.generateTexture('enemy-big', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('enemy-big');
        tex.add(0, 0, 0, 0, fw, fh);
        tex.add(1, 0, fw, 0, fw, fh);
    }

    drawBigEnemy(gfx, ox, color1, color2) {
        // Big enemy pointing DOWN - large intimidating ship
        gfx.fillStyle(color1);
        gfx.fillRect(ox + 10, 2, 12, 4);   // top
        gfx.fillRect(ox + 6, 5, 20, 6);    // upper body
        gfx.fillRect(ox + 4, 8, 24, 8);    // main body
        gfx.fillRect(ox + 2, 12, 28, 4);   // wide section
        gfx.fillStyle(color2);
        gfx.fillRect(ox + 6, 16, 20, 5);   // lower body
        gfx.fillRect(ox + 10, 21, 12, 4);  // bottom
        gfx.fillRect(ox + 13, 25, 6, 3);   // point
        gfx.fillRect(ox + 14, 28, 4, 3);   // tip
        // Wings
        gfx.fillStyle(color1);
        gfx.fillRect(ox + 0, 10, 4, 8);    // left wing
        gfx.fillRect(ox + 28, 10, 4, 8);   // right wing
        // Eyes
        gfx.fillStyle(0xff0000);
        gfx.fillRect(ox + 10, 7, 4, 3);
        gfx.fillRect(ox + 18, 7, 4, 3);
        // Inner eye
        gfx.fillStyle(0xffff00);
        gfx.fillRect(ox + 11, 8, 2, 1);
        gfx.fillRect(ox + 19, 8, 2, 1);
    }

    generateLaserBolts() {
        // 4 frames, 16x16 each
        const fw = 16, fh = 16;
        const totalW = fw * 4;
        const gfx = this.make.graphics({ add: false });

        // Frame 0 - Player bullet (cyan, vertical pointing UP)
        gfx.fillStyle(0x00ccff);
        gfx.fillRect(7, 2, 2, 12);
        gfx.fillStyle(0x88eeff);
        gfx.fillRect(7, 2, 2, 4);     // bright tip
        gfx.fillStyle(0xffffff);
        gfx.fillRect(7, 2, 2, 2);     // white hot tip

        // Frame 1 - Player bullet variant
        gfx.fillStyle(0x00ccff);
        gfx.fillRect(fw + 7, 3, 2, 10);
        gfx.fillStyle(0xaaeeff);
        gfx.fillRect(fw + 7, 3, 2, 3);
        gfx.fillStyle(0xffffff);
        gfx.fillRect(fw + 7, 3, 2, 1);

        // Frame 2 - Enemy bullet (red/pink, pointing DOWN)
        gfx.fillStyle(0xff3355);
        gfx.fillRect(fw * 2 + 7, 2, 2, 12);
        gfx.fillStyle(0xff8899);
        gfx.fillRect(fw * 2 + 7, 10, 2, 4);  // bright tip at bottom
        gfx.fillStyle(0xffffff);
        gfx.fillRect(fw * 2 + 7, 12, 2, 2);  // white hot tip

        // Frame 3 - Enemy bullet variant
        gfx.fillStyle(0xff3355);
        gfx.fillRect(fw * 3 + 7, 3, 2, 10);
        gfx.fillStyle(0xff8899);
        gfx.fillRect(fw * 3 + 7, 9, 2, 4);
        gfx.fillStyle(0xffffff);
        gfx.fillRect(fw * 3 + 7, 11, 2, 2);

        gfx.generateTexture('laser-bolts', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('laser-bolts');
        tex.add(0, 0, 0, 0, fw, fh);
        tex.add(1, 0, fw, 0, fw, fh);
        tex.add(2, 0, fw * 2, 0, fw, fh);
        tex.add(3, 0, fw * 3, 0, fw, fh);
    }

    generatePowerUps() {
        // 4 frames, 16x16 each
        const fw = 16, fh = 16;
        const totalW = fw * 4;
        const gfx = this.make.graphics({ add: false });

        const colors = [0xff4444, 0x4444ff, 0x44ff44, 0xffff44];
        for (let i = 0; i < 4; i++) {
            const ox = i * fw;
            // Diamond shape
            gfx.fillStyle(colors[i]);
            gfx.fillRect(ox + 6, 2, 4, 2);
            gfx.fillRect(ox + 4, 4, 8, 2);
            gfx.fillRect(ox + 3, 6, 10, 4);
            gfx.fillRect(ox + 4, 10, 8, 2);
            gfx.fillRect(ox + 6, 12, 4, 2);
            // Inner glow
            gfx.fillStyle(0xffffff);
            gfx.fillRect(ox + 6, 6, 4, 4);
        }

        gfx.generateTexture('power-ups', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('power-ups');
        for (let i = 0; i < 4; i++) {
            tex.add(i, 0, i * fw, 0, fw, fh);
        }
    }

    generateExplosion() {
        // 5 frames, 32x32 each - growing explosion
        const fw = 32, fh = 32;
        const totalW = fw * 5;
        const gfx = this.make.graphics({ add: false });
        const cx = 16, cy = 16;

        for (let i = 0; i < 5; i++) {
            const ox = i * fw;
            const radius = 4 + i * 3;
            const alpha = 1 - (i * 0.15);

            // Outer ring
            gfx.fillStyle(0xff4400, alpha);
            gfx.fillCircle(ox + cx, cy, radius);

            // Mid ring
            gfx.fillStyle(0xff8800, alpha);
            gfx.fillCircle(ox + cx, cy, radius * 0.7);

            // Core
            gfx.fillStyle(0xffcc00, alpha);
            gfx.fillCircle(ox + cx, cy, radius * 0.4);

            // White hot center (first few frames only)
            if (i < 3) {
                gfx.fillStyle(0xffffff, alpha);
                gfx.fillCircle(ox + cx, cy, radius * 0.2);
            }
        }

        gfx.generateTexture('explosion', totalW, fh);
        gfx.destroy();

        const tex = this.textures.get('explosion');
        for (let i = 0; i < 5; i++) {
            tex.add(i, 0, i * fw, 0, fw, fh);
        }
    }

    createAnimations() {
        // Player ship animations
        this.anims.create({
            key: 'player-idle',
            frames: this.anims.generateFrameNumbers('player-ship', { start: 0, end: 0 }),
            frameRate: 10,
            repeat: -1
        });

        // Enemy animations
        this.anims.create({
            key: 'enemy-small-fly',
            frames: this.anims.generateFrameNumbers('enemy-small', { start: 0, end: 1 }),
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'enemy-medium-fly',
            frames: this.anims.generateFrameNumbers('enemy-medium', { start: 0, end: 1 }),
            frameRate: 8,
            repeat: -1
        });

        this.anims.create({
            key: 'enemy-big-fly',
            frames: this.anims.generateFrameNumbers('enemy-big', { start: 0, end: 1 }),
            frameRate: 8,
            repeat: -1
        });

        // Explosion animation
        this.anims.create({
            key: 'explode',
            frames: this.anims.generateFrameNumbers('explosion', { start: 0, end: 4 }),
            frameRate: 15,
            repeat: 0,
            hideOnComplete: true
        });

        // Laser animations
        this.anims.create({
            key: 'laser-player',
            frames: [{ key: 'laser-bolts', frame: 0 }],
            frameRate: 10
        });

        this.anims.create({
            key: 'laser-enemy',
            frames: [{ key: 'laser-bolts', frame: 2 }],
            frameRate: 10
        });
    }
}
