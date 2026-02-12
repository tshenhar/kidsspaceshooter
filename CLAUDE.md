# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

Since this is a browser-based game with ES6 modules, you must run a local HTTP server:

```bash
# Python (recommended)
python -m http.server 8000

# Node.js alternative
npx http-server -p 8000
```

Then open http://localhost:8000 in a browser.

## Project Overview

A vertical scrolling space shooter built with **Phaser 3.60.0**, featuring round-based combat, power-ups, combo system, and a final boss battle. Classic arcade-style gameplay similar to Galaga or 1942. The game uses:
- HTML5 Canvas rendering
- Arcade Physics (no gravity)
- 800x600 resolution
- ES6 modules (no build system)

## Architecture

### Scene Flow
The game uses Phaser's scene management system:

1. **BootScene** (`js/scenes/BootScene.js`)
   - Loads all assets (sprites, backgrounds, sounds)
   - Creates sprite animations for player, enemies, explosions, power-ups
   - Auto-transitions to MenuScene when complete

2. **MenuScene** (`js/scenes/MenuScene.js`)
   - Title screen with start button
   - Loads high score from localStorage
   - Starts GameScene and UIScene simultaneously

3. **GameScene** (`js/scenes/GameScene.js`)
   - Core gameplay loop
   - Manages all game entities and physics groups
   - Handles collisions and game state (pause, game over, victory)
   - Contains factory methods for entity creation
   - Communicates with UIScene via events

4. **UIScene** (`js/scenes/UIScene.js`)
   - Overlay HUD (runs parallel to GameScene)
   - Listens to GameScene events to update displays
   - Shows: score, high score, health, lives, wave number, combo multiplier, boss health bar, active power-ups

### Entity System

All game entities extend `Phaser.Physics.Arcade.Sprite`:

- **Player** (`js/entities/Player.js`)
  - Horizontal movement only (WASD/Arrows for left/right)
  - Fixed upward shooting (SPACE)
  - Always faces upward (rotation = -Math.PI/2)
  - Positioned at bottom center of screen
  - Health system (3 HP, 3 lives, brief invincibility on respawn)
  - Power-up tracking with timers

- **Enemy** (`js/entities/Enemy.js`)
  - Three types: small (wavy downward), medium (slight wavy), big (straight down)
  - Each with unique health, speed, score values
  - Spawn from top, move downward, auto-destroy when off bottom of screen
  - All face downward (rotation = Math.PI/2)

- **Boss** (`js/entities/Boss.js`)
  - 50 HP with health bar
  - Appears in Round 3 (final round) along with 15 regular enemies
  - Two phases: circular spray (phase 1), + tracking missiles (phase 2 at 50% HP)
  - Moves side-to-side at top of screen
  - Faces downward (rotation = Math.PI/2)
  - Awards 5000 points on defeat, triggers victory

- **Bullet** (`js/entities/Bullet.js`)
  - Used for both player and enemy projectiles
  - Constructor determines ownership and appearance
  - Auto-destroys when off-screen

- **PowerUp** (`js/entities/PowerUp.js`)
  - Four types: rapid fire (red), health restore (blue), speed boost (green), score multiplier (yellow)
  - 15% drop chance from enemy kills
  - Animated sprite and particle effects on collection

### Manager Classes

- **EnemySpawner** (`js/utils/EnemySpawner.js`)
  - Controls round progression (3 rounds total)
  - Round 1: 5 enemies (small only)
  - Round 2: 10 enemies (small + medium mix)
  - Round 3: 15 enemies (all types) + boss spawns immediately (final round)
  - All enemies spawn from top of screen only
  - Manages spawn timing and enemy type distribution

- **ScoreManager** (`js/utils/ScoreManager.js`)
  - Tracks score and high score (localStorage persistence)
  - Combo system: tracks kills within 2-second window
  - Multipliers: 2x (3 kills), 3x (6 kills), 4x (10 kills)
  - Power-up score multipliers stack with combos
  - Updates UIScene via events

## Key Patterns

### Factory Methods
GameScene provides factory methods for creating entities:
```javascript
createPlayerBullet(x, y, angle, speed)
createEnemyBullet(x, y, angle)
createBossBullet(x, y, angle)
createEnemy(x, y, type)
createPowerUp(x, y)
createBoss(x, y)
```

Entities should be created through these methods, not directly instantiated, as they handle group membership.

### Physics Groups
GameScene uses Phaser groups for collision detection and object pooling:
- `this.playerBullets` - player projectiles
- `this.enemyBullets` - enemy/boss projectiles
- `this.enemies` - all active enemies
- `this.bosses` - boss entity (single-member group)
- `this.powerUps` - collectible power-ups

All groups have `runChildUpdate: true` to call `update()` on each member.

### Scene Communication
GameScene emits events that UIScene listens to:
```javascript
// In GameScene
this.events.emit('updateScore', score);
this.events.emit('updateHealth', health);
this.events.emit('updateLives', lives);
this.events.emit('updateWave', waveNumber);
this.events.emit('updateCombo', multiplier);
this.events.emit('updateBossHealth', current, max);
this.events.emit('addPowerUpIndicator', type, duration);

// In UIScene
this.gameScene.events.on('updateScore', this.updateScore, this);
```

### Power-Up System
Power-ups are tracked in Player with timers:
```javascript
this.activePowerUps = [
  { type: 'rapid-fire', timeRemaining: 15000 },
  { type: 'speed-boost', timeRemaining: 8000 }
];
```

When timers expire, effects are removed and UIScene indicators fade out.

## Asset Structure

Assets located in `assets/` directory:
- `sprites/` - Player ship, enemies (small/medium/big), boss, bullets, power-ups, explosions
- `backgrounds/` - Desert background, clouds (parallax scrolling)
- `sounds/` - Shooting, hit, explosion effects

Source assets are in `Legacy Collection/` but game references only the `assets/` copies.

## Game State Management

GameScene tracks state with flags:
- `this.isPaused` - ESC key toggles pause
- `this.isGameOver` - Triggered when player loses all lives
- `this.isVictory` - Triggered when boss is defeated

When paused/game over/victory, the update loop returns early and appropriate overlay UI is shown.

## Debugging

Toggle physics debug mode in `js/main.js`:
```javascript
physics: {
    default: 'arcade',
    arcade: {
        debug: true  // Shows collision boxes
    }
}
```

## Common Modifications

**Add new enemy type:**
1. Add sprite and animations in BootScene
2. Add type case in Enemy constructor
3. Update EnemySpawner spawn logic

**Add new power-up:**
1. Add sprite frame in BootScene animations
2. Add type case in PowerUp constructor
3. Add effect handling in Player.addPowerUp()
4. Add timer management in Player.update()

**Adjust difficulty:**
- Modify wave counts/enemy counts in EnemySpawner
- Adjust player health/fire rate in Player
- Change boss HP/attack patterns in Boss

**Change controls:**
- Movement keys defined in Player constructor
- Shooting handled in Player.update() via mouse/keyboard input
