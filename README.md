# Space Shooter Game

A browser-based vertical scrolling space shooter built with Phaser 3, featuring classic arcade-style shoot-em-up gameplay with power-ups, boss battles, and progressive difficulty.

## 🎮 Game Features

### Core Gameplay
- **Player Ship Control**: Move left/right with WASD or Arrow Keys, shoot upward with SPACE
- **Health System**: 3 hit points per life
- **Lives System**: 3 lives to complete the game
- **Enemy Rounds**: 3 progressively difficult rounds culminating in a boss battle
- **Boss Battle**: Epic final round with boss and numerous enemies

### Enemy Types
1. **Small Enemies** (100 pts)
   - Fast downward movement with wavy side-to-side patterns
   - Weak but numerous

2. **Medium Enemies** (250 pts)
   - Balanced speed and health
   - Slight side-to-side movement while descending

3. **Big Enemies** (500 pts)
   - Slow but durable
   - Straight downward assault

4. **Boss** (5000 pts)
   - 50 HP with health bar
   - Moves side-to-side at top of screen
   - **Phase 1**: Circular bullet spray
   - **Phase 2** (50% HP): Faster attacks + tracking missiles

### Power-Up System
Power-ups drop randomly (15% chance) when enemies are destroyed:

- 🔴 **Red Power-Up**: Rapid Fire (2x fire rate for 15 seconds)
- 🔵 **Blue Power-Up**: Health Restore (+1 HP)
- 🟢 **Green Power-Up**: Speed Boost (1.5x movement speed for 15 seconds)
- 🟡 **Yellow Power-Up**: Score Multiplier (2x points for 15 seconds)

### Scoring & Combo System
- Base points: Small (100), Medium (250), Big (500), Boss (5000)
- **Combo Multipliers**:
  - 3+ kills in 2 seconds: 2x multiplier
  - 6+ kills in 2 seconds: 3x multiplier
  - 10+ kills in 2 seconds: 4x multiplier
- High score saved in browser localStorage
- Power-up multipliers stack with combo multipliers

### Visual Effects
- Smooth vertical scrolling desert background
- Explosion animations on enemy death
- Screen shake on damage
- Camera flash on boss phase transition
- Slow-motion effect on boss defeat
- Particle effects for power-up collection

### UI/HUD
- Current score (top left)
- High score (top right)
- Health bar (bottom left)
- Lives counter (bottom left)
- Round indicator (top center)
- Combo multiplier display
- Boss health bar (appears during final round)
- Active power-up indicators

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Python 3 or Node.js (for local server)

### Installation & Running

1. **Navigate to the game directory**:
   ```bash
   cd F:\Projects\SpaceShooter
   ```

2. **Start a local web server**:

   **Option A - Python**:
   ```bash
   python -m http.server 8000
   ```

   **Option B - Node.js**:
   ```bash
   npx http-server -p 8000
   ```

3. **Open your browser** and navigate to:
   ```
   http://localhost:8000
   ```

4. **Play the game!**
   - Click "START GAME" or press SPACE/ENTER

## 🎯 How to Play

### Controls
- **Movement**: WASD or Arrow Keys (Left/Right)
- **Shoot**: SPACE (hold for continuous upward fire)
- **Pause**: ESC
- **Menu Navigation**: SPACE or ENTER

### Tips & Strategy
1. **Stay Mobile**: Constantly move left and right to dodge enemy bullets coming from above
2. **Use Power-Ups**: Collect them for significant advantages
3. **Build Combos**: Chain kills quickly for higher scores
4. **Round 3 Strategy**:
   - Focus on clearing regular enemies first for more maneuverability
   - Learn the boss bullet patterns
   - Stay alert when boss reaches 50% HP (Phase 2 is more aggressive)
   - Use rapid fire power-ups during the final round
5. **Invincibility Period**: Use the brief invincibility after respawn to reposition safely at the bottom

### Win Conditions
- **Round 1**: Defeat 5 enemies
- **Round 2**: Defeat 10 enemies
- **Round 3**: Defeat 15 enemies + boss to win the game!

### Lose Condition
- Lose all 3 lives during any round

## 📁 Project Structure

```
SpaceShooter/
├── index.html              # Game entry point
├── README.md              # This file
├── css/
│   └── style.css          # Game styling
├── js/
│   ├── main.js            # Phaser config & initialization
│   ├── scenes/
│   │   ├── BootScene.js   # Asset loading & animations
│   │   ├── MenuScene.js   # Title screen
│   │   ├── GameScene.js   # Main gameplay logic
│   │   └── UIScene.js     # HUD overlay
│   ├── entities/
│   │   ├── Player.js      # Player ship mechanics
│   │   ├── Enemy.js       # Enemy behavior
│   │   ├── Boss.js        # Boss enemy
│   │   ├── Bullet.js      # Projectiles
│   │   └── PowerUp.js     # Power-up collectibles
│   └── utils/
│       ├── EnemySpawner.js # Wave & spawn management
│       └── ScoreManager.js # Score & combo system
└── assets/
    ├── sprites/           # Game sprites
    ├── backgrounds/       # Background images
    └── sounds/           # Sound effects
```

## 🛠️ Technical Details

### Technology Stack
- **Game Engine**: Phaser 3.60.0
- **Game Style**: Vertical scrolling shooter (like Galaga, 1942)
- **Platform**: HTML5 Canvas
- **Physics**: Arcade Physics
- **Resolution**: 800x600 pixels
- **Asset Source**: Legacy Collection SpaceShipShooter pack

### Performance
- Target: 60 FPS
- Object pooling for bullets and enemies
- Efficient collision detection
- Optimized particle systems

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## 🎨 Asset Credits

All visual and audio assets from the **Legacy Collection - SpaceShipShooter Pack**:
- Player & enemy ships
- Laser projectiles
- Power-up sprites
- Explosion animations
- Desert background with clouds
- Sound effects (shooting, hits, explosions)

## 📝 Development Notes

### Implemented Milestones

✅ **Milestone 1: Core Vertical Shooter Mechanics**
- Player movement (left/right) and upward shooting
- 3 enemy types descending from top
- Collision detection
- Health system (3 HP)
- Vertical scrolling background
- Score counter
- Explosion animations

✅ **Milestone 2: Power-Ups & Progression**
- Lives system (3 lives with respawn)
- High score persistence
- 4 power-up types
- Enemy movement patterns (wavy, straight down)
- Combo system
- 3-round progression system
- Enhanced HUD

✅ **Milestone 3: Boss Battle & Polish**
- Boss enemy in final round with 2 phases
- Boss health bar
- Multiple attack patterns
- Visual effects (shake, flash, particles)
- Pause menu
- Victory/Game Over screens
- Performance optimizations

## 🐛 Known Issues
None currently! Enjoy the classic vertical shooter experience!

## 🔄 Future Enhancements (Optional)
- Additional weapon types (spread shot, missiles)
- More boss types
- Endless mode
- Leaderboard system
- Mobile touch controls
- Background music
- Additional levels/environments

## 📜 License
Educational project using freely available assets from Legacy Collection.

---

**Enjoy the game! Try to beat your high score! 🚀**
