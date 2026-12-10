/* LAUNCH CTRL — ORIGINAL GRID PULSE
 * A procedural, entirely original four-bar electronic loop.
 * User gesture required; sound starts OFF, respects reduced motion and tab visibility.
 * No external music, sound files, or third-party tracking.
 */
(() => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lc-audio-toggle';
  btn.setAttribute('aria-label', 'Enable original LAUNCH CTRL electronic soundtrack');
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<span class="lc-audio-led" aria-hidden="true"></span><span class="lc-audio-label">SOUND OFF</span>';
  (document.querySelector('.site-header-v2 .header-top')||document.querySelector('.site-footer')||document.body).appendChild(btn);
  const audioLabels={en:['Sound off','Sound on','Enable soundtrack','Mute soundtrack'],ro:['Sunet oprit','Sunet activ','Activează sunetul','Oprește sunetul'],fr:['Son coupé','Son actif','Activer le son','Couper le son'],de:['Ton aus','Ton an','Ton einschalten','Ton ausschalten'],it:['Audio disattivato','Audio attivo','Attiva audio','Disattiva audio'],ru:['Звук выключен','Звук включён','Включить звук','Выключить звук']};
  function renderAudio(){const t=audioLabels[document.documentElement.lang]||audioLabels.en;btn.querySelector('.lc-audio-label').textContent=t[on?1:0];btn.setAttribute('aria-label',t[on?3:2]);btn.title=t[on?3:2];}
  new MutationObserver(renderAudio).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  let ctx = null, master = null, interval = null, step = 0, on = false, starting=false;
  renderAudio();
  const bass = [55,55,65.41,55,73.42,55,82.41,49,55,55,65.41,55,82.41,73.42,65.41,49];
  const lead = [220,null,261.63,null,293.66,null,329.63,null,220,null,349.23,null,329.63,null,261.63,null];
  const tempo = 116; // original minimal synthwave pulse, 16-step cycle
  const sec = 60 / tempo / 4;

  function tone(freq, length, kind, volume, start, filterFreq) {
    if (!ctx || !master || !freq) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(filter);filter.connect(gain);gain.connect(master);
    osc.start(start);osc.stop(start + length + 0.03);
  }
  function tick() {
    if (!on || !ctx) return;
    const t = ctx.currentTime + 0.025;
    const i = step % 16;
    tone(bass[i], sec*1.65, 'sawtooth', .16, t, 340);
    if(i%4===0) tone(55, sec*2.7,'sine',.22,t,180);
    if(lead[i]) tone(lead[i],sec*1.45,'triangle',.13,t,980);
    if(i%2===1) tone(6800, .045,'triangle',.014,t,7500);
    step++;
  }
  async function stop() {
    on = false;
    if(interval){clearInterval(interval);interval=null}
    btn.classList.remove('is-playing');
    btn.querySelector('.lc-audio-label').textContent='SOUND OFF';
    btn.setAttribute('aria-pressed','false');
    renderAudio();
    if(ctx){const old=ctx;ctx=null;master=null;try{await old.close()}catch(_){}}
  }
  async function start() {
    if(starting||on)return;starting=true;
    try {
      if(!ctx){ctx = new AudioContext();master=ctx.createGain();master.gain.value=.18;master.connect(ctx.destination)}
      await ctx.resume();
      if(document.hidden){await stop();return;}
      on = true;step=0;
      btn.classList.add('is-playing');
      btn.querySelector('.lc-audio-label').textContent='SOUND ON';
      btn.setAttribute('aria-pressed','true');
      renderAudio();
      tick();interval=setInterval(tick,sec*1000);
    } catch(e) {stop()} finally {starting=false;}
  }
  btn.addEventListener('click',()=>on?stop():start());
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)stop()});
  window.addEventListener('pagehide',()=>{if(on)stop()});
})();
