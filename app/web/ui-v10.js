(() => {
  'use strict';

  const MODULES = [
    {name:'Operations', code:'OPS // 01', desc:'Leveling, missions, and long-run automation.', state:'READY', cls:''},
    {name:'Events', code:'EVENT // 02', desc:'Seasonal combat loops and event utilities.', state:'LIVE', cls:''},
    {name:'Dailies & Bosses', code:'DAILY // 03', desc:'Boss rotations, dailies, and progression.', state:'READY', cls:''},
    {name:'War', code:'WAR // 04', desc:'Future clan warfare command surface.', state:'LOCKED', cls:'soon'}
  ];

  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scrollToNode(node){
    node?.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'start'});
  }

  function rebuildAuth(){
    const view = $('#auth-view');
    const card = $('.auth-card', view);
    if(!view || !card || $('.v10-auth-layout', view)) return;

    card.classList.remove('glass-panel','tilt');
    $$('[data-tilt]', card).forEach(el => {
      el.removeAttribute('data-tilt');
      el.removeAttribute('data-tilt-glare');
      el.removeAttribute('data-tilt-max-glare');
    });

    const layout = document.createElement('div');
    layout.className = 'v10-auth-layout';

    const hero = document.createElement('section');
    hero.className = 'v10-auth-hero';
    hero.innerHTML = `
      <div class="v10-auth-eyebrow">MYNINJA // SECURE ACCESS</div>
      <div class="v10-auth-mark"><img src="/panel/assets/icon-192.png" alt=""></div>
      <div class="v10-auth-copy">
        <h2>ENTER THE <span>ECLIPSE.</span></h2>
        <p>A focused control surface for Ninja Sage automation, live telemetry, and cloud operations.</p>
      </div>`;

    const panel = document.createElement('section');
    panel.className = 'v10-auth-panel';

    view.insertBefore(layout, card);
    layout.append(hero, panel);
    panel.appendChild(card);
  }

  function makeTopbar(app){
    if($('.v10-topbar', app)) return;
    const bar = document.createElement('header');
    bar.className = 'v10-topbar';
    bar.innerHTML = `
      <div class="v10-brand">
        <img src="/panel/assets/icon-192.png" alt="" aria-hidden="true">
        <div>
          <div class="v10-brand-title">Ninja Sage</div>
          <div class="v10-brand-sub">ECLIPSE OPS // <span id="v10-user-label">standby</span></div>
        </div>
      </div>
      <div class="v10-top-actions">
        <div class="v10-live">ONLINE</div>
        <button class="v10-icon-btn" id="v10-open-settings" type="button" aria-label="Settings" title="Settings">
          <i class="fa-solid fa-sliders"></i>
        </button>
      </div>`;
    app.insertBefore(bar, app.firstChild);
    $('#v10-open-settings', bar)?.addEventListener('click', () => $('#btn-settings')?.click());
  }

  function buildStageHead(){
    const section = document.createElement('section');
    section.className = 'v10-stage-head';
    section.innerHTML = `
      <div>
        <div class="v10-section-kicker">LIVE COMMAND SURFACE</div>
        <h1>Command Deck</h1>
        <p>Choose a mission system, monitor execution, and keep the active cloud job under control.</p>
      </div>
      <div class="v10-directive">
        <small>Current directive</small>
        <strong id="v10-directive-text">Idle â€” awaiting orders</strong>
      </div>`;
    return section;
  }

  function makeNav(className){
    const nav = document.createElement('nav');
    nav.className = className;
    nav.innerHTML = `
      <button type="button" class="active" data-v10-nav="deck"><i class="fa-solid fa-grid-2"></i><span>Deck</span></button>
      <button type="button" data-v10-nav="activity"><i class="fa-solid fa-wave-square"></i><span>Activity</span></button>
      <button type="button" data-v10-nav="agent"><i class="fa-solid fa-user-ninja"></i><span>Agent</span></button>
      <button type="button" data-v10-nav="settings"><i class="fa-solid fa-sliders"></i><span>Settings</span></button>`;
    nav.addEventListener('click', e => {
      const b = e.target.closest('button[data-v10-nav]');
      if(!b) return;
      $$('button[data-v10-nav]', nav).forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const mode = b.dataset.v10Nav;
      if(mode === 'deck') scrollToNode($('.dashboard-grid'));
      if(mode === 'activity') scrollToNode($('.terminal-wrapper'));
      if(mode === 'agent') scrollToNode($('.sidebar'));
      if(mode === 'settings') $('#btn-settings')?.click();
    });
    return nav;
  }

  function rebuildApp(){
    const app = $('#app-shell');
    const sidebar = $('.sidebar', app);
    const dashboard = $('.dashboard-grid', app);
    const terminal = $('.terminal-wrapper', app);
    const footer = app?.querySelector(':scope > footer');
    if(!app || !sidebar || !dashboard || !terminal || $('.v10-frame', app)) return;

    makeTopbar(app);

    const frame = document.createElement('div');
    frame.className = 'v10-frame';
    const rail = makeNav('v10-rail');
    const content = document.createElement('main');
    content.className = 'v10-content';
    const side = document.createElement('aside');
    side.className = 'v10-side';

    app.insertBefore(frame, sidebar);
    frame.append(rail, content, side);
    content.append(buildStageHead(), dashboard, terminal);
    if(footer){ footer.classList.add('v10-footer'); content.appendChild(footer); }
    side.appendChild(sidebar);

    document.body.appendChild(makeNav('v10-bottom-nav'));
  }

  function enhanceProfile(){
    const card = $('.profile-card');
    if(!card) return;

    if(!$('.v10-agent-head', card)){
      const avatar = $('.avatar-ring', card);
      const name = $('.profile-name', card);
      const id = $('.profile-id', card);
      if(avatar && name && id){
        const head = document.createElement('div');
        head.className = 'v10-agent-head';
        card.insertBefore(head, avatar);
        head.append(avatar, name, id);
      }
    }

    const refresh = $('#btn-refresh-stats');
    refresh?.parentElement?.classList.add('v10-profile-actions');

    const analytics = $('#ns-analytics');
    if(analytics && !$('.v10-analytics-toggle', card)){
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'v10-analytics-toggle';
      toggle.setAttribute('aria-expanded','false');
      toggle.innerHTML = `<span><i class="fa-solid fa-chart-simple"></i>&nbsp; Performance telemetry</span><i class="fa-solid fa-chevron-down"></i>`;
      analytics.parentNode.insertBefore(toggle, analytics);
      toggle.addEventListener('click', () => {
        const open = card.classList.toggle('v10-analytics-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
  }

  function enhanceModules(){
    const cards = $$('.dashboard-grid > .module-card');
    cards.forEach((card, index) => {
      card.classList.remove('tilt');
      ['data-tilt','data-tilt-max','data-tilt-speed','data-tilt-glare','data-tilt-max-glare'].forEach(a => card.removeAttribute(a));

      const title = $('.module-title h3', card);
      const cfg = MODULES.find(x => x.name === title?.textContent.trim());
      if(!cfg) return;

      card.dataset.v10Index = String(index + 1).padStart(2,'0');
      const titleBox = $('.module-title', card);
      titleBox?.setAttribute('data-v10-kicker', cfg.code);

      if(titleBox && !$('.v10-module-desc', titleBox)){
        const d = document.createElement('div');
        d.className = 'v10-module-desc';
        d.textContent = cfg.desc;
        titleBox.appendChild(d);
      }

      if(!$('.v10-module-foot', card)){
        const f = document.createElement('div');
        f.className = 'v10-module-foot';
        f.innerHTML = `<span class="v10-module-state ${cfg.cls}">${cfg.state}</span><span class="v10-module-arrow"><i class="fa-solid ${card.classList.contains('disabled-card')?'fa-lock':'fa-arrow-up-right'}"></i></span>`;
        card.appendChild(f);
      }

      if(!card.classList.contains('disabled-card') && card.hasAttribute('onclick')){
        card.setAttribute('role','button');
        card.setAttribute('tabindex','0');
        card.addEventListener('keydown', e => {
          if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); card.click(); }
        });
      }
    });
  }

  function syncMirrors(){
    const name = $('#metric-char');
    const status = $('#bot-status-text');
    const user = $('#v10-user-label');
    const directive = $('#v10-directive-text');

    const apply = () => {
      if(user && name) user.textContent = (name.textContent || 'standby').trim();
      if(directive && status) directive.textContent = (status.textContent || 'Idle â€” awaiting orders').trim();
    };
    apply();
    if(name) new MutationObserver(apply).observe(name,{childList:true,subtree:true,characterData:true});
    if(status) new MutationObserver(apply).observe(status,{childList:true,subtree:true,characterData:true,attributes:true});
  }

  function watchAnalytics(){
    const card = $('.profile-card');
    if(!card) return;
    const observer = new MutationObserver(() => enhanceProfile());
    observer.observe(card,{childList:true,subtree:true});
  }

  function watchModals(){
    const modals = $$('.modal-overlay');
    const sync = () => document.body.classList.toggle('v10-modal-open', modals.some(m => m.classList.contains('show')));
    modals.forEach(m => new MutationObserver(sync).observe(m,{attributes:true,attributeFilter:['class']}));
    sync();
  }

  function cleanupLegacy(){
    $('#ns-mobile-nav')?.remove();
    $$('.tilt,[data-tilt]').forEach(el => {
      el.classList.remove('tilt');
      ['data-tilt','data-tilt-max','data-tilt-speed','data-tilt-glare','data-tilt-max-glare'].forEach(a => el.removeAttribute(a));
      el.style.transform = '';
    });
    const h = $('.terminal-header h3');
    if(h) h.textContent = 'Activity Stream';
  }

  function init(){
    document.documentElement.classList.add('myninja-eclipse-v10');
    rebuildAuth();
    rebuildApp();
    enhanceProfile();
    enhanceModules();
    cleanupLegacy();
    syncMirrors();
    watchAnalytics();
    watchModals();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
