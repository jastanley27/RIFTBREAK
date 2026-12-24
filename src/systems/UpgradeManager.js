export const UPGRADES = [
  { id: 'damage', name: 'Plasma Boost', desc: '+25% damage', apply: (scene) => { scene.damageMult = (scene.damageMult || 1) * 1.25; } },
  { id: 'fireRate', name: 'Rapid Coil', desc: 'Faster firing', apply: (scene) => { scene.fireDelay = Math.max(280, (scene.fireDelay || 800) * 0.78); } },
  { id: 'pierce', name: 'Overcharge', desc: 'Pierce +1', apply: (scene) => { scene.extraPierce = (scene.extraPierce || 0) + 1; } },
  { id: 'speed', name: 'Servo Drive', desc: '+15% move speed', apply: (scene) => { scene.playerSpeed = (scene.playerSpeed || 300) * 1.15; } },
  { id: 'chain', name: 'Chain Arc', desc: 'Unlock Chain weapon', apply: (scene) => { scene.weapons.addEvolution('chain'); } },
  { id: 'drone', name: 'Hunter Drone', desc: 'Unlock Drone weapon', apply: (scene) => { scene.weapons.addEvolution('drone'); } }
];
export class UpgradeManager {
  constructor(scene) { this.scene = scene; }
  getRandomUpgrades(count = 3) { return [...UPGRADES].sort(() => Math.random() - 0.5).slice(0, count); }
  apply(upgrade) { if (upgrade && upgrade.apply) upgrade.apply(this.scene); }
}
