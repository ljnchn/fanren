// @ts-check
/**
 * 《凡人修仙传：青元剑诀》核心修仙数值、八阶境界、七大功法与四步主线状态机
 */

export const REALMS = Object.freeze([
  {
    index: 0, name: '炼气初期', stage: '炼气期',
    maxHp: 220, maxMp: 160, attack: 26, defense: 8, speed: 94,
    qiRequired: 100, flyingSwordCap: 3, needsTribulation: false, breakthroughHerbCount: 0,
    auraColor: '#56e39f',
    description: '初引灵气入体，青元剑诀第一层小成，可御使三柄青竹蜂云剑。',
  },
  {
    index: 1, name: '炼气中期', stage: '炼气期',
    maxHp: 280, maxMp: 210, attack: 34, defense: 11, speed: 98,
    qiRequired: 160, flyingSwordCap: 6, needsTribulation: false, breakthroughHerbCount: 0,
    auraColor: '#48e5b4',
    description: '经脉渐宽，青元剑气凝而不散，御剑数目倍增。',
  },
  {
    index: 2, name: '炼气后期', stage: '炼气期',
    maxHp: 350, maxMp: 270, attack: 44, defense: 15, speed: 102,
    qiRequired: 230, flyingSwordCap: 9, needsTribulation: false, breakthroughHerbCount: 1,
    auraColor: '#3adbd0',
    description: '灵力醇厚，剑盾护体愈发凝实，已可踏剑巡山。',
  },
  {
    index: 3, name: '炼气大圆满', stage: '炼气期',
    maxHp: 440, maxMp: 340, attack: 56, defense: 20, speed: 106,
    qiRequired: 320, flyingSwordCap: 12, needsTribulation: true, breakthroughHerbCount: 1,
    auraColor: '#47c7ff',
    description: '气海充盈至极，须借灵药之力引动天劫，破关筑基！',
  },
  {
    index: 4, name: '筑基初期', stage: '筑基期',
    maxHp: 620, maxMp: 480, attack: 78, defense: 28, speed: 112,
    qiRequired: 480, flyingSwordCap: 18, needsTribulation: false, breakthroughHerbCount: 1,
    auraColor: '#5aa6ff',
    description: '灵气化液，道基初成，青竹蜂云剑阵初露峥嵘！',
  },
  {
    index: 5, name: '筑基中期', stage: '筑基期',
    maxHp: 780, maxMp: 600, attack: 98, defense: 36, speed: 116,
    qiRequired: 650, flyingSwordCap: 24, needsTribulation: false, breakthroughHerbCount: 1,
    auraColor: '#8d8aff',
    description: '辟邪神雷与剑气相融，妖邪辟易。',
  },
  {
    index: 6, name: '筑基后期', stage: '筑基期',
    maxHp: 980, maxMp: 760, attack: 124, defense: 46, speed: 122,
    qiRequired: 880, flyingSwordCap: 36, needsTribulation: true, breakthroughHerbCount: 2,
    auraColor: '#c385ff',
    description: '灵液将凝金丹，再渡九霄雷劫即可成就结丹大道！',
  },
  {
    index: 7, name: '结丹初期', stage: '结丹期',
    maxHp: 1380, maxMp: 1080, attack: 170, defense: 64, speed: 128,
    qiRequired: 1500, flyingSwordCap: 72, needsTribulation: false, breakthroughHerbCount: 0,
    auraColor: '#ffd466',
    description: '金丹大道已成，七十二柄青竹蜂云剑齐出，大庚剑阵威震天南！',
  },
]);

export function createInitialSkills() {
  return {
    sword_slash: {
      id: 'sword_slash', name: '青竹剑气', shortName: '剑气', hotkey: 'J/左键',
      description: '挥斩凝练青元剑气，三段连击斩裂妖邪。',
      mpCost: 0, cooldown: 0.30, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#52f2a8',
    },
    dash: {
      id: 'dash', name: '神风闪避', shortName: '神风', hotkey: 'K/Shift',
      description: '催动神风舟遁光，瞬间掠出数丈并规避伤害。',
      mpCost: 12, cooldown: 1.5, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#7be8ff',
    },
    flying_swords: {
      id: 'flying_swords', name: '青竹蜂云剑', shortName: '蜂云剑', hotkey: '1',
      description: '齐射环身青竹蜂云剑追踪穿刺敌群，境界越高飞剑愈多。',
      mpCost: 22, cooldown: 3.0, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#48f59b',
    },
    gold_seal: {
      id: 'gold_seal', name: '符宝·金光砖', shortName: '金光砖', hotkey: '2',
      description: '祭出古宝符宝，化作巨型金砖镇压前方范围妖兽并击退。',
      mpCost: 32, cooldown: 5.8, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#ffcb47',
    },
    sword_shield: {
      id: 'sword_shield', name: '青元剑盾', shortName: '剑盾', hotkey: '3',
      description: '以青元剑气在周身结成护体灵盾，吸收大量伤害并微弱回灵。',
      mpCost: 26, cooldown: 8.5, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#4de0d8',
    },
    spirit_thunder: {
      id: 'spirit_thunder', name: '辟邪神雷', shortName: '神雷', hotkey: '4',
      description: '引动金色辟邪神雷自九霄劈落，对妖魔鬼煞造成巨额克制伤害。',
      mpCost: 44, cooldown: 9.5, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#ffe97a',
    },
    sword_array: {
      id: 'sword_array', name: '大庚剑阵', shortName: '大庚阵', hotkey: 'R',
      description: '布下青元剑诀绝学大庚剑阵，万千金色剑丝持续绞杀阵中强敌！',
      mpCost: 70, cooldown: 16.0, remainingCooldown: 0, minRealmIndex: 0, accentColor: '#ffd452',
    },
  };
}

export function createInitialQuests() {
  return [
    {
      id: 'q1_gather_qi', order: 1, title: '吐纳聚灵 · 采药青竹林',
      description: '东行踏入青竹灵林，采摘 3 株天地灵草积蓄修为。',
      objectiveText: '采摘灵草', currentCount: 0, targetCount: 3,
      completed: false, active: true, rewardText: '修为 +120 · 灵石 +30',
    },
    {
      id: 'q2_foundation_tribulation', order: 2, title: '掌天催熟 · 渡劫筑基',
      description: '以掌天瓶绿液(G)催熟灵草或凝练修为，按(B)渡劫踏入筑基期！',
      objectiveText: '境界达到筑基初期', currentCount: 0, targetCount: 1,
      completed: false, active: false, rewardText: '灵石 +80 · 掌天瓶满充能',
    },
    {
      id: 'q3_purge_blood_beasts', order: 3, title: '试炼禁地 · 斩妖除魔',
      description: '横越碧波灵潭与禁地外围，斩杀 4 只妖狼与血煞傀儡。',
      objectiveText: '击杀禁地妖兽', currentCount: 0, targetCount: 4,
      completed: false, active: false, rewardText: '修为 +260 · 灵石 +120',
    },
    {
      id: 'q4_slay_ink_dragon', order: 4, title: '决战祭坛 · 斩杀千年墨蛟王',
      description: '踏入东方血色禁地祭坛，以青元剑诀与辟邪神雷诛灭千年墨蛟王！',
      objectiveText: '击败千年墨蛟王', currentCount: 0, targetCount: 1,
      completed: false, active: false, rewardText: '结丹机缘 · 天南扬名',
    },
  ];
}

export class GameState {
  /** @param {import('./EventBus.js').EventBus} bus */
  constructor(bus) {
    this.bus = bus;
    this.skills = createInitialSkills();
    this.quests = createInitialQuests();
    this.player = this.createInitialPlayerState();
    this.elapsedGameSeconds = 0;
    this.bottleRegenAccumulator = 0;
  }

  createInitialPlayerState() {
    const realm = REALMS[0];
    return {
      name: '韩立',
      realmIndex: realm.index,
      realmName: realm.name,
      hp: realm.maxHp,
      maxHp: realm.maxHp,
      mp: realm.maxMp,
      maxMp: realm.maxMp,
      qi: 0,
      maxQi: realm.qiRequired,
      attack: realm.attack,
      defense: realm.defense,
      speed: realm.speed,
      shield: 0,
      maxShield: Math.round(realm.maxHp * 0.6),
      flyingSwordCap: realm.flyingSwordCap,
      greenBottleCharge: 100,
      spiritStones: 20,
      herbs: { nichang: 0, tianling: 0, lingzhi: 0 },
      totalHerbsCollected: 0,
      isFlying: false,
      isMeditating: false,
      isTribulating: false,
      isDead: false,
      kills: 0,
      bossDefeated: false,
      currentZoneId: 'huangfeng_peak',
      currentZoneName: '黄枫谷主峰玉台',
      currentQiDensity: 1.5,
      nearestInteractable: /** @type {any} */ (null),
      rendererBackend: 'PixelCore WebGL 2',
      fps: 60,
      bloomEnabled: true,
      muted: false,
      gameStarted: true,
    };
  }

  getCurrentRealm() {
    return REALMS[Math.min(this.player.realmIndex, REALMS.length - 1)];
  }

  getNextRealm() {
    const idx = this.player.realmIndex + 1;
    return idx < REALMS.length ? REALMS[idx] : null;
  }

  getTotalHerbStock() {
    return this.player.herbs.nichang + this.player.herbs.tianling + this.player.herbs.lingzhi;
  }

  getActiveQuest() {
    return this.quests.find((q) => q.active && !q.completed) ?? null;
  }

  getSkillList() {
    return [
      this.skills.sword_slash,
      this.skills.dash,
      this.skills.flying_swords,
      this.skills.gold_seal,
      this.skills.sword_shield,
      this.skills.spirit_thunder,
      this.skills.sword_array,
    ];
  }

  /** @param {any} zone */
  setCurrentZone(zone) {
    if (this.player.currentZoneId === zone.id) return;
    this.player.currentZoneId = zone.id;
    this.player.currentZoneName = zone.name;
    this.player.currentQiDensity = zone.qiDensity;
    this.bus.emit('zone:changed', { zone });
    this.bus.emit('state:changed', { reason: 'zone' });
  }

  /** @param {number} dt */
  tick(dt) {
    if (!this.player.gameStarted || this.player.isDead) return;
    this.elapsedGameSeconds += dt;

    for (const skill of Object.values(this.skills)) {
      if (skill.remainingCooldown > 0) {
        skill.remainingCooldown = Math.max(0, skill.remainingCooldown - dt);
      }
    }

    if (this.player.greenBottleCharge < 100) {
      this.bottleRegenAccumulator += dt * 4.5;
      if (this.bottleRegenAccumulator >= 0.5) {
        this.player.greenBottleCharge = Math.min(100, this.player.greenBottleCharge + this.bottleRegenAccumulator);
        this.bottleRegenAccumulator = 0;
      }
    }

    if (this.player.isFlying) {
      this.player.mp = Math.max(0, this.player.mp - dt * 4.2);
      if (this.player.mp <= 0.1) {
        this.player.isFlying = false;
        this.bus.emit('cultivation:flight_toggle', { active: false });
        this.bus.emit('ui:toast', { message: '法力耗尽，御剑遁光散去，已落回地面。', tone: 'warning' });
      }
    }

    const density = this.player.currentQiDensity;
    if (this.player.isMeditating) {
      this.heal(dt * this.player.maxHp * 0.09);
      this.restoreMp(dt * this.player.maxMp * 0.15 * density);
      this.addQi(dt * 24 * density, '打坐吐纳', true);
    } else if (!this.player.isFlying) {
      this.restoreMp(dt * (7 + this.player.realmIndex * 2.2) * density);
      this.heal(dt * (2.5 + this.player.realmIndex * 1.1));
    }

    if (this.player.shield > 0) {
      this.player.shield = Math.max(0, this.player.shield - dt * 2.2);
    }
  }

  /** @param {keyof ReturnType<typeof createInitialSkills>} skillId */
  canCastSkill(skillId) {
    if (!this.player.gameStarted) return { ok: false, reason: '尚未踏入仙途' };
    if (this.player.isDead) return { ok: false, reason: '道躯重伤，无法施法' };
    const skill = this.skills[skillId];
    if (!skill) return { ok: false, reason: '未知功法' };
    if (skill.remainingCooldown > 0.02) {
      return { ok: false, reason: `${skill.name}调息中（${skill.remainingCooldown.toFixed(1)}秒）` };
    }
    if (this.player.mp < skill.mpCost) {
      return { ok: false, reason: `法力不足，无法施展${skill.name}` };
    }
    return { ok: true };
  }

  /** @param {keyof ReturnType<typeof createInitialSkills>} skillId */
  consumeSkill(skillId) {
    const check = this.canCastSkill(skillId);
    if (!check.ok) {
      if (check.reason && skillId !== 'sword_slash') {
        this.bus.emit('ui:toast', { message: check.reason, tone: 'warning', durationMs: 1600 });
      }
      return false;
    }
    const skill = this.skills[skillId];
    this.player.mp = Math.max(0, this.player.mp - skill.mpCost);
    skill.remainingCooldown = skill.cooldown;
    if (this.player.isMeditating) {
      this.player.isMeditating = false;
      this.bus.emit('cultivation:meditate_toggle', { active: false });
    }
    this.bus.emit('combat:skill_cast', { skillId });
    return true;
  }

  /** @param {number} rawDamage */
  applyDamageToPlayer(rawDamage) {
    if (this.player.isDead) return { hpLost: 0, shieldAbsorbed: 0, died: true };
    const mitigated = Math.max(4, Math.round(rawDamage - this.player.defense * 0.45));
    let remaining = mitigated;
    let shieldAbsorbed = 0;

    if (this.player.shield > 0) {
      shieldAbsorbed = Math.min(this.player.shield, remaining);
      this.player.shield -= shieldAbsorbed;
      remaining -= shieldAbsorbed;
    }

    const hpLost = Math.round(remaining);
    this.player.hp = Math.max(0, this.player.hp - hpLost);

    if (this.player.isMeditating && hpLost > 0) {
      this.player.isMeditating = false;
      this.bus.emit('cultivation:meditate_toggle', { active: false });
    }

    this.bus.emit('combat:player_hit', { damage: hpLost, absorbedByShield: shieldAbsorbed });
    this.bus.emit('audio:play', { sound: 'player_hurt' });

    if (this.player.hp <= 0) {
      this.player.isDead = true;
      this.player.isFlying = false;
      this.player.isMeditating = false;
      this.bus.emit('game:player_dead');
      this.bus.emit('ui:toast', {
        message: '道躯重创！点击「轮回重修」重返黄枫谷主峰。',
        tone: 'danger', durationMs: 5000,
      });
      return { hpLost, shieldAbsorbed, died: true };
    }
    this.bus.emit('state:changed', { reason: 'player_damage' });
    return { hpLost, shieldAbsorbed, died: false };
  }

  /** @param {number} amount */
  heal(amount) {
    if (this.player.isDead || amount <= 0) return;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + amount);
  }

  /** @param {number} amount */
  restoreMp(amount) {
    if (this.player.isDead || amount <= 0) return;
    this.player.mp = Math.min(this.player.maxMp, this.player.mp + amount);
  }

  /** @param {number} amount */
  addShield(amount) {
    if (this.player.isDead || amount <= 0) return;
    this.player.shield = Math.min(this.player.maxShield, this.player.shield + amount);
    this.bus.emit('state:changed', { reason: 'shield' });
  }

  /** @param {number} amount @param {string} source @param {boolean} [silent] */
  addQi(amount, source, silent = false) {
    if (this.player.isDead || amount <= 0) return;
    const prevFull = this.player.qi >= this.player.maxQi;
    this.player.qi = Math.min(this.player.maxQi * 1.25, this.player.qi + amount);
    if (!silent) this.bus.emit('cultivation:qi_gained', { amount: Math.round(amount), source });
    const nowFull = this.player.qi >= this.player.maxQi;
    if (!prevFull && nowFull && this.getNextRealm()) {
      const next = /** @type {any} */ (this.getNextRealm());
      this.bus.emit('ui:toast', {
        message: `修为已臻瓶颈！按 [B] 冲击【${next.name}】${next.needsTribulation ? '（引动天劫）' : ''}！`,
        tone: 'realm', durationMs: 4000,
      });
    }
  }

  /** @param {any} herb */
  onHerbCollected(herb) {
    /** @type {any} */ (this.player.herbs)[herb.type] = (/** @type {any} */ (this.player.herbs)[herb.type] ?? 0) + 1;
    this.player.totalHerbsCollected += 1;
    const qiGain = herb.isMatured ? Math.round(herb.qiValue * 2.2) : herb.qiValue;
    this.addQi(qiGain, `采摘${herb.name}`);
    this.restoreMp(35);
    this.bus.emit('cultivation:herb_collected', { herb });
    this.bus.emit('audio:play', { sound: 'herb_collect' });
    this.bus.emit('ui:toast', {
      message: `采得${herb.isMatured ? '千年催熟·' : ''}${herb.name}，修为 +${qiGain}！`,
      tone: 'success',
    });
    this.advanceQuest('q1_gather_qi', 1);
    this.bus.emit('state:changed', { reason: 'herb_collected' });
  }

  canUseGreenBottle() {
    if (this.player.isDead) return { ok: false, reason: '道躯重伤，无法催动掌天瓶' };
    if (this.player.greenBottleCharge < 50) {
      return { ok: false, reason: `掌天瓶绿液尚未凝成（${Math.floor(this.player.greenBottleCharge)}%，需 50%）` };
    }
    return { ok: true };
  }

  consumeGreenBottleCharge(cost = 50) {
    if (this.player.greenBottleCharge < cost) return false;
    this.player.greenBottleCharge = Math.max(0, this.player.greenBottleCharge - cost);
    this.bus.emit('audio:play', { sound: 'green_bottle' });
    this.bus.emit('state:changed', { reason: 'green_bottle' });
    return true;
  }

  canAttemptBreakthrough() {
    const next = this.getNextRealm();
    if (!next) return { ok: false, needsTribulation: false, targetRealm: null, reason: '已臻最高境界【结丹初期】！' };
    if (this.player.isTribulating) return { ok: false, needsTribulation: true, targetRealm: next, reason: '正在渡劫中！' };
    if (this.player.qi < this.player.maxQi) {
      const lack = Math.ceil(this.player.maxQi - this.player.qi);
      return { ok: false, needsTribulation: next.needsTribulation, targetRealm: next, reason: `修为尚差 ${lack} 点，可打坐(C)、采药或催动掌天瓶(G)。` };
    }
    const current = this.getCurrentRealm();
    if (current.breakthroughHerbCount > 0 && this.getTotalHerbStock() < current.breakthroughHerbCount) {
      return { ok: false, needsTribulation: current.needsTribulation, targetRealm: next, reason: `突破【${next.name}】需 ${current.breakthroughHerbCount} 株灵草护脉。` };
    }
    return { ok: true, needsTribulation: current.needsTribulation, targetRealm: next };
  }

  /** @param {number} count */
  consumeHerbs(count) {
    let left = count;
    for (const type of /** @type {const} */ (['nichang', 'tianling', 'lingzhi'])) {
      if (left <= 0) break;
      const take = Math.min(this.player.herbs[type], left);
      this.player.herbs[type] -= take;
      left -= take;
    }
  }

  beginTribulation() {
    const check = this.canAttemptBreakthrough();
    if (!check.ok || !check.targetRealm) {
      if (check.reason) this.bus.emit('ui:toast', { message: check.reason, tone: 'warning' });
      return null;
    }
    this.player.isTribulating = true;
    this.player.isMeditating = false;
    this.bus.emit('cultivation:tribulation_start', { targetRealm: check.targetRealm });
    this.bus.emit('ui:toast', {
      message: `九霄天劫降临！稳守心神渡过【${check.targetRealm.name}】雷劫！`,
      tone: 'realm', durationMs: 4200,
    });
    this.bus.emit('state:changed', { reason: 'tribulation_start' });
    return check.targetRealm;
  }

  completeBreakthrough(fromTribulation = false) {
    const next = this.getNextRealm();
    if (!next) return null;
    const current = this.getCurrentRealm();
    if (!fromTribulation) {
      const check = this.canAttemptBreakthrough();
      if (!check.ok) {
        if (check.reason) this.bus.emit('ui:toast', { message: check.reason, tone: 'warning' });
        return null;
      }
    }
    if (current.breakthroughHerbCount > 0) this.consumeHerbs(current.breakthroughHerbCount);

    const overflowQi = Math.max(0, this.player.qi - this.player.maxQi);
    this.player.realmIndex = next.index;
    this.player.realmName = next.name;
    this.player.maxHp = next.maxHp;
    this.player.hp = next.maxHp;
    this.player.maxMp = next.maxMp;
    this.player.mp = next.maxMp;
    this.player.maxQi = next.qiRequired;
    this.player.qi = Math.min(overflowQi * 0.4, next.qiRequired * 0.5);
    this.player.attack = next.attack;
    this.player.defense = next.defense;
    this.player.speed = next.speed;
    this.player.maxShield = Math.round(next.maxHp * 0.6);
    this.player.shield = Math.min(this.player.maxShield, Math.round(next.maxHp * 0.25));
    this.player.flyingSwordCap = next.flyingSwordCap;
    this.player.isTribulating = false;

    this.bus.emit('audio:play', { sound: 'breakthrough' });
    this.bus.emit('cultivation:realm_up', { newRealm: next });
    if (fromTribulation) this.bus.emit('cultivation:tribulation_complete', { newRealm: next, success: true });
    this.bus.emit('ui:toast', {
      message: `大道可期！突破至【${next.name}】，青竹蜂云剑上限升至 ${next.flyingSwordCap} 柄！`,
      tone: 'realm', durationMs: 4200,
    });
    if (this.player.realmIndex >= 4) this.completeQuestById('q2_foundation_tribulation');
    this.bus.emit('state:changed', { reason: 'realm_up' });
    return next;
  }

  /** @param {any} enemy */
  onEnemyKilled(enemy) {
    this.player.kills += 1;
    const qiReward = enemy.isBoss ? 420 : enemy.kind === 'blood_puppet' ? 75 : 48;
    const stoneReward = enemy.isBoss ? 300 : enemy.kind === 'blood_puppet' ? 28 : 15;
    this.player.spiritStones += stoneReward;
    this.addQi(qiReward, `斩杀${enemy.name}`);
    this.bus.emit('combat:enemy_killed', { enemy, qiReward, stoneReward });

    if (enemy.isBoss) {
      this.player.bossDefeated = true;
      this.completeQuestById('q4_slay_ink_dragon');
      this.bus.emit('ui:toast', {
        message: `千年墨蛟王伏诛！修为 +${qiReward}，灵石 +${stoneReward}！`,
        tone: 'realm', durationMs: 5500,
      });
      this.bus.emit('game:victory', {
        elapsedSeconds: Math.round(this.elapsedGameSeconds),
        kills: this.player.kills,
        realmName: this.player.realmName,
      });
    } else {
      this.advanceQuest('q3_purge_blood_beasts', 1);
    }
    this.bus.emit('state:changed', { reason: 'enemy_killed' });
  }

  /** @param {string} questId @param {number} delta */
  advanceQuest(questId, delta) {
    const quest = this.quests.find((q) => q.id === questId);
    if (!quest || quest.completed) return;
    quest.currentCount = Math.min(quest.targetCount, quest.currentCount + delta);
    if (quest.currentCount >= quest.targetCount) this.finishQuest(quest);
    else this.bus.emit('quest:updated', { quests: this.quests, activeQuest: this.getActiveQuest() });
  }

  /** @param {string} questId */
  completeQuestById(questId) {
    const quest = this.quests.find((q) => q.id === questId);
    if (!quest || quest.completed) return;
    quest.currentCount = quest.targetCount;
    this.finishQuest(quest);
  }

  /** @param {any} quest */
  finishQuest(quest) {
    if (quest.completed) return;
    quest.completed = true;
    quest.active = false;
    if (quest.id === 'q1_gather_qi') { this.addQi(120, '主线奖励'); this.player.spiritStones += 30; }
    else if (quest.id === 'q2_foundation_tribulation') { this.player.spiritStones += 80; this.player.greenBottleCharge = 100; }
    else if (quest.id === 'q3_purge_blood_beasts') { this.addQi(260, '主线奖励'); this.player.spiritStones += 120; }
    else if (quest.id === 'q4_slay_ink_dragon') { this.addQi(300, '主线奖励'); this.player.spiritStones += 200; }

    const next = this.quests.find((q) => !q.completed);
    if (next) next.active = true;
    this.bus.emit('audio:play', { sound: 'quest_complete' });
    this.bus.emit('quest:completed', { quest });
    this.bus.emit('quest:updated', { quests: this.quests, activeQuest: this.getActiveQuest() });
    this.bus.emit('ui:toast', { message: `主线达成：【${quest.title}】(${quest.rewardText})`, tone: 'success', durationMs: 3600 });
  }

  reset() {
    const started = this.player.gameStarted;
    const muted = this.player.muted;
    this.skills = createInitialSkills();
    this.quests = createInitialQuests();
    this.player = this.createInitialPlayerState();
    this.player.gameStarted = started;
    this.player.muted = muted;
    this.elapsedGameSeconds = 0;
    this.bottleRegenAccumulator = 0;
    this.bus.emit('quest:updated', { quests: this.quests, activeQuest: this.getActiveQuest() });
    this.bus.emit('state:changed', { reason: 'reset' });
  }
}
