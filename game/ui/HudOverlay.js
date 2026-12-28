// @ts-check
/**
 * 《凡人修仙传：青元剑诀》国风水墨金箔叠加 HUD
 * - 自动在 ?demo=1 / ?nohud=1 / webdriver 截屏模式下隐藏，确保像素艺术主画面零遮挡
 * - 提供境界玉牌（气血/法力/修为/突破）、掌天瓶充能、主线追踪、秘境横轴小地图、七大法宝快捷栏、BOSS 双阶段血条、浮空飘字、吐司与开场/胜败弹窗
 */
import { WORLD_W, WORLD_ZONES } from '../world/zones.js';

/**
 * @param {{ root: HTMLElement, bus: any, state: any, audio: any, getSim: () => any }} cfg
 */
export function mountHudOverlay(cfg) {
  const { root, bus, state, audio, getSim } = cfg;
  const params = new URLSearchParams(window.location.search);
  const headlessOrDemo =
    params.get('demo') === '1' ||
    params.get('nohud') === '1' ||
    navigator.webdriver === true;

  if (headlessOrDemo) {
    root.style.display = 'none';
    return;
  }

  root.innerHTML = `
    <div class="fr-hud" id="fr-hud">
      <!-- 左上：道途玉牌 -->
      <div class="fr-panel fr-status-card">
        <div class="fr-row-between">
          <div>
            <span class="fr-name">韩立</span>
            <span class="fr-realm" id="fr-realm">炼气初期</span>
          </div>
          <span class="fr-swords" id="fr-swords">飞剑 3</span>
        </div>
        <div class="fr-bar-wrap"><div class="fr-bar fr-hp" id="fr-hp-bar"></div><span id="fr-hp-txt">220/220</span></div>
        <div class="fr-bar-wrap"><div class="fr-bar fr-mp" id="fr-mp-bar"></div><span id="fr-mp-txt">160/160</span></div>
        <div class="fr-bar-wrap"><div class="fr-bar fr-qi" id="fr-qi-bar"></div><span id="fr-qi-txt">修为 0/100</span></div>
        <div class="fr-actions-mini">
          <button class="fr-btn fr-btn-gold" id="fr-break-btn">[B] 突破境界</button>
          <button class="fr-btn fr-btn-jade" id="fr-bottle-btn">[G] 掌天瓶 <span id="fr-bottle-pct">100%</span></button>
        </div>
      </div>

      <!-- 顶部中央：区域横幅 + BOSS 血条 -->
      <div class="fr-top-center">
        <div class="fr-zone-pill">
          <span id="fr-zone-name">黄枫谷主峰玉台</span>
          <span class="fr-zone-sub" id="fr-zone-qi">灵气 ×1.5</span>
        </div>
        <div class="fr-boss-box" id="fr-boss-box" hidden>
          <div class="fr-row-between">
            <span class="fr-boss-name" id="fr-boss-name">千年墨蛟王</span>
            <span class="fr-boss-phase" id="fr-boss-phase">一阶段</span>
          </div>
          <div class="fr-bar-wrap fr-bar-boss"><div class="fr-bar fr-boss-fill" id="fr-boss-bar"></div><span id="fr-boss-txt">960/960</span></div>
        </div>
      </div>

      <!-- 右上：横轴仙山罗盘与主线追踪 -->
      <div class="fr-top-right">
        <div class="fr-panel fr-map-card">
          <div class="fr-row-between">
            <span class="fr-mini-title">天南山脉 · 四大秘境</span>
            <div class="fr-mini-btns">
              <button class="fr-icon-btn" id="fr-mute-btn" title="静音 [M]">声</button>
              <button class="fr-icon-btn" id="fr-help-btn" title="操作指南">诀</button>
            </div>
          </div>
          <div class="fr-minimap" id="fr-minimap">
            <div class="fr-map-seg z1" title="黄枫谷主峰玉台"></div>
            <div class="fr-map-seg z2" title="青竹灵林"></div>
            <div class="fr-map-seg z3" title="碧波灵潭"></div>
            <div class="fr-map-seg z4" title="血色禁地祭坛"></div>
            <div class="fr-map-dot" id="fr-map-dot"></div>
          </div>
          <div class="fr-quest-box" id="fr-quest-box"></div>
        </div>
      </div>

      <!-- 中下：交互提示胶囊 -->
      <button class="fr-interact-pill" id="fr-interact-btn" hidden></button>

      <!-- 底部：七大法宝神通栏 + 御剑/打坐 -->
      <div class="fr-bottom-bar">
        <button class="fr-mode-btn" id="fr-flight-btn">[F] 御剑</button>
        <div class="fr-skills" id="fr-skills"></div>
        <button class="fr-mode-btn" id="fr-meditate-btn">[C] 打坐</button>
      </div>

      <!-- 吐司容器 -->
      <div class="fr-toasts" id="fr-toasts"></div>

      <!-- 开场水墨卷轴弹窗 -->
      <div class="fr-modal" id="fr-title-modal">
        <div class="fr-modal-card">
          <div class="fr-seal">PixelCore 像素光影版</div>
          <h1>凡人修仙传：青元剑诀</h1>
          <p class="fr-modal-desc">
            横跨黄枫谷主峰玉台、青竹灵林、碧波灵潭与血色禁地祭坛。<br />
            纯程序化 WebGL 2 延迟像素光影、实时水面倒影、八阶修仙渡劫与七十二柄青竹蜂云剑。
          </p>
          <div class="fr-key-grid">
            <span><b>A / D / Space</b> 移动与跳跃</span>
            <span><b>J / 左键</b> 青竹剑气三连斩</span>
            <span><b>1 ~ 4 / R</b> 蜂云剑 · 金光砖 · 剑盾 · 神雷 · 大庚阵</span>
            <span><b>F / C / E / G / B</b> 御剑 · 打坐 · 采药 · 掌天瓶 · 渡劫</span>
          </div>
          <button class="fr-start-btn" id="fr-start-btn">踏入仙途</button>
        </div>
      </div>

      <!-- 胜负 / 帮助弹窗 -->
      <div class="fr-modal" id="fr-end-modal" hidden>
        <div class="fr-modal-card">
          <h2 id="fr-end-title">问道长生</h2>
          <p class="fr-modal-desc" id="fr-end-desc"></p>
          <button class="fr-start-btn" id="fr-restart-btn">轮回重修</button>
        </div>
      </div>
    </div>
  `;

  const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
  const skillsWrap = $('fr-skills');

  // 初始化技能按钮
  const skillButtons = new Map();
  for (const sk of state.getSkillList()) {
    const btn = document.createElement('button');
    btn.className = 'fr-skill-slot';
    btn.style.setProperty('--accent', sk.accentColor);
    btn.innerHTML = `<span class="fr-sk-key">${sk.hotkey}</span><span class="fr-sk-name">${sk.shortName}</span><span class="fr-sk-cd"></span>`;
    btn.addEventListener('click', () => {
      audio.unlock();
      getSim()?.triggerSkill(sk.id);
    });
    skillsWrap.appendChild(btn);
    skillButtons.set(sk.id, btn);
  }

  // 开场弹窗
  const dismissTitle = () => {
    const m = $('fr-title-modal');
    if (m && !m.hidden) {
      m.hidden = true;
      audio.unlock();
      audio.startAmbient();
      const canvas = document.getElementById('view');
      if (canvas) canvas.focus();
    }
  };
  $('fr-start-btn').addEventListener('click', dismissTitle);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'Space') dismissTitle();
  });

  // 功能按钮绑定
  $('fr-break-btn').addEventListener('click', () => getSim()?.attemptBreakthrough());
  $('fr-bottle-btn').addEventListener('click', () => getSim()?.useGreenBottle());
  $('fr-flight-btn').addEventListener('click', () => getSim()?.toggleFlight());
  $('fr-meditate-btn').addEventListener('click', () => getSim()?.toggleMeditation());
  $('fr-interact-btn').addEventListener('click', () => getSim()?.interact());
  $('fr-mute-btn').addEventListener('click', () => {
    state.player.muted = audio.toggleMute();
    $('fr-mute-btn').textContent = state.player.muted ? '静' : '声';
  });
  $('fr-help-btn').addEventListener('click', () => {
    $('fr-title-modal').hidden = !$('fr-title-modal').hidden;
  });
  $('fr-restart-btn').addEventListener('click', () => {
    $('fr-end-modal').hidden = true;
    getSim()?.reset();
  });

  // 吐司通知
  bus.on('ui:toast', (/** @type {any} */ ev) => {
    const box = $('fr-toasts');
    const el = document.createElement('div');
    el.className = `fr-toast tone-${ev.tone || 'info'}`;
    el.textContent = ev.message;
    box.appendChild(el);
    setTimeout(() => el.remove(), ev.durationMs || 2600);
  });

  // BOSS 状态更新
  bus.on('combat:boss_status', (/** @type {any} */ ev) => {
    const box = $('fr-boss-box');
    box.hidden = !ev.active;
    if (!ev.active) return;
    $('fr-boss-name').textContent = `${ev.name} · ${ev.title}`;
    $('fr-boss-phase').textContent = ev.phase === 2 ? '二阶段 · 妖丹暴走' : '一阶段';
    $('fr-boss-bar').style.width = `${Math.max(0, Math.min(100, (ev.hp / ev.maxHp) * 100))}%`;
    $('fr-boss-txt').textContent = `${Math.ceil(ev.hp)} / ${ev.maxHp}`;
  });

  // 胜负弹窗
  bus.on('game:victory', (/** @type {any} */ ev) => {
    $('fr-end-title').textContent = '斩蛟证道 · 名动天南';
    $('fr-end-desc').textContent = `恭喜道友以【${ev.realmName}】修为诛灭千年墨蛟王！历时 ${ev.elapsedSeconds} 秒，共斩妖 ${ev.kills} 只。`;
    $('fr-end-modal').hidden = false;
  });
  bus.on('game:player_dead', () => {
    $('fr-end-title').textContent = '道躯陨落 · 重入轮回';
    $('fr-end-desc').textContent = '修仙路险，可点击下方按钮重返黄枫谷主峰玉台再证大道。';
    $('fr-end-modal').hidden = false;
  });

  // 定时刷新 HUD（约 15 Hz，避免 DOM 高频抖动）
  const syncHud = () => {
    const p = state.player;
    $('fr-realm').textContent = p.realmName;
    $('fr-swords').textContent = `飞剑 ${p.flyingSwordCap} · 灵石 ${p.spiritStones}`;
    $('fr-hp-bar').style.width = `${Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100))}%`;
    $('fr-hp-txt').textContent = `气血 ${Math.ceil(p.hp)}/${p.maxHp}${p.shield > 1 ? ` (+${Math.round(p.shield)})` : ''}`;
    $('fr-mp-bar').style.width = `${Math.max(0, Math.min(100, (p.mp / p.maxMp) * 100))}%`;
    $('fr-mp-txt').textContent = `法力 ${Math.ceil(p.mp)}/${p.maxMp}`;
    $('fr-qi-bar').style.width = `${Math.max(0, Math.min(100, (p.qi / p.maxQi) * 100))}%`;
    $('fr-qi-txt').textContent = `修为 ${Math.floor(p.qi)}/${p.maxQi}`;
    $('fr-bottle-pct').textContent = `${Math.floor(p.greenBottleCharge)}%`;

    $('fr-zone-name').textContent = p.currentZoneName;
    $('fr-zone-qi').textContent = `灵气 ×${p.currentQiDensity.toFixed(1)}`;
    $('fr-flight-btn').classList.toggle('is-active', p.isFlying);
    $('fr-meditate-btn').classList.toggle('is-active', p.isMeditating);
    $('fr-break-btn').classList.toggle('is-ready', state.canAttemptBreakthrough().ok);

    // 交互胶囊
    const interBtn = $('fr-interact-btn');
    if (p.nearestInteractable) {
      interBtn.hidden = false;
      interBtn.textContent = p.nearestInteractable.prompt;
    } else {
      interBtn.hidden = true;
    }

    // 横轴小地图红点
    const sim = getSim();
    if (sim && sim.ctl) {
      const pct = Math.max(0, Math.min(100, (sim.ctl.anim.x / WORLD_W) * 100));
      $('fr-map-dot').style.left = `${pct}%`;
    }

    // 主线任务
    const q = state.getActiveQuest();
    $('fr-quest-box').innerHTML = q
      ? `<div class="fr-q-title">主线：${q.title}</div><div class="fr-q-prog">${q.objectiveText} (${q.currentCount}/${q.targetCount})</div>`
      : `<div class="fr-q-title">天南大道已成</div><div class="fr-q-prog">所有主线试炼圆满达成！</div>`;

    // 技能冷却
    for (const sk of state.getSkillList()) {
      const btn = skillButtons.get(sk.id);
      if (!btn) continue;
      const cdEl = btn.querySelector('.fr-sk-cd');
      if (sk.remainingCooldown > 0.05) {
        btn.classList.add('is-cd');
        if (cdEl) cdEl.textContent = sk.remainingCooldown.toFixed(1);
      } else {
        btn.classList.remove('is-cd');
        if (cdEl) cdEl.textContent = '';
      }
    }
  };

  syncHud();
  window.setInterval(syncHud, 66);
  void WORLD_ZONES;
}
