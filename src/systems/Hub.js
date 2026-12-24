export const PERMANENT_UPGRADES = [
  { id: 'dmg1', name: 'Reinforced Coils', cost: 50, effect: 'permanentDamage', value: 0.1 },
  { id: 'spd1', name: 'Servo Tuning', cost: 40, effect: 'permanentSpeed', value: 0.1 },
  { id: 'pierceUnlock', name: 'Pierce License', cost: 80, effect: 'unlock', value: 'pierce' },
  { id: 'cryoUnlock', name: 'Cryo License', cost: 80, effect: 'unlock', value: 'cryo' },
  { id: 'burstUnlock', name: 'Burst License', cost: 100, effect: 'unlock', value: 'burst' }
];
export class Hub {
  constructor(save) { this.save = save; }
  canAfford(upgrade, profile) { return (profile.energy || 0) >= upgrade.cost; }
  apply(upgrade, profile) {
    if (!this.canAfford(upgrade, profile)) return profile;
    profile.energy -= upgrade.cost;
    if (upgrade.effect === 'permanentDamage') profile.permanentDamage = (profile.permanentDamage || 0) + upgrade.value;
    else if (upgrade.effect === 'permanentSpeed') profile.permanentSpeed = (profile.permanentSpeed || 0) + upgrade.value;
    else if (upgrade.effect === 'unlock' && !profile.unlockedWeapons.includes(upgrade.value)) profile.unlockedWeapons.push(upgrade.value);
    return profile;
  }
}
