import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem.js';
import { Hub, PERMANENT_UPGRADES } from '../systems/Hub.js';

export default class HubScene extends Phaser.Scene {
  constructor() {
    super('HubScene');
    this.save = new SaveSystem();
    this.hub = new Hub(this.save);
  }

  async create() {
    this.cameras.main.setBackgroundColor('#0D1117');
    this.profile = await this.save.load();
    this.add.text(640, 60, 'OPERATIONS HUB', {
      font: '36px monospace', color: '#00D4FF'
    }).setOrigin(0.5);
    this.energyText = this.add.text(640, 110, `ENERGY: ${this.profile.energy}`, {
      font: '22px monospace', color: '#FF5C00'
    }).setOrigin(0.5);
    this.add.text(640, 150, `BEST WAVE: ${this.profile.highestWave}  RUNS: ${this.profile.runs}`, {
      font: '16px monospace', color: '#B8C0CC'
    }).setOrigin(0.5);
    PERMANENT_UPGRADES.forEach((up, i) => {
      const y = 220 + i * 50;
      const owned = up.effect === 'unlock' && this.profile.unlockedWeapons.includes(up.value);
      const label = owned ? `${up.name} [OWNED]` : `${up.name} - ${up.cost} E`;
      const t = this.add.text(400, y, label, {
        font: '18px monospace',
        color: owned ? '#39FF14' : '#00D4FF',
        backgroundColor: '#1A2332',
        padding: { x: 12, y: 8 }
      }).setInteractive();
      t.on('pointerdown', async () => {
        if (owned) return;
        const updated = this.hub.apply(up, this.profile);
        await this.save.save(updated);
        this.profile = updated;
        this.energyText.setText(`ENERGY: ${this.profile.energy}`);
      });
    });
    const start = this.add.text(640, 520, 'START RUN', {
      font: '28px monospace', color: '#FFFFFF',
      backgroundColor: '#FF5C00', padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive();
    start.on('pointerdown', () => {
      this.scene.start('GameScene', { profile: this.profile });
    });
  }
}