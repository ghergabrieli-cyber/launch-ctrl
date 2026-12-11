/* LAUNCH CTRL — ORIGINAL GRID PULSE
 * A procedural, entirely original ambient electronic soundscape.
 * User gesture required; sound starts OFF and stops when the tab is hidden.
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
  // Slow, restrained pit-lane atmosphere: warm pads, soft sub and no hi-hats.
  const tempo = 84;
  const sec = 60 / tempo / 2;
  const chords = [[110,164.81,220],[98,146.83,196],[130.81,196,261.63],[82.41,123.47,164.81]];
  function tone(freq, length, kind, volume, start, filterFreq, attack) {
    if (!ctx || !master || !freq) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    filter.Q.value = 0.3;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(filter);filter.connect(gain);gain.connect(master);
    osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};
    osc.start(start);osc.stop(start + length + 0.03);
  }
  function tick() {
    if (!on || !ctx) return;
    const t = ctx.currentTime + 0.035;
    const i = step % 64;
    const chord = chords[Math.floor(i/16)];
    if(i%16===0) chord.forEach((f,j)=>tone(f,sec*18,'triangle',.065,t+j*.08,480,1.3));
    if(i%4===0) tone(chord[0]/2,sec*3.5,'sine',.10,t,170,.15);
    if(i%16===8) tone(chord[2],sec*5,'sine',.035,t,450,.4);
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
      if(!ctx){ctx = new AudioContext();master=ctx.createGain();master.gain.value=.12;master.connect(ctx.destination)}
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
