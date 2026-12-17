/* LAUNCH CTRL — ORIGINAL GRID PULSE
 * A procedural, entirely original moderate-tempo electronic groove.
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
  function renderAudio(){const t=audioLabels[document.documentElement.lang]||audioLabels.en;btn.querySelector('.lc-audio-label').textContent=t[on?1:0];btn.setAttribute('aria-label',t[on?1:0]+' — '+t[on?3:2]);btn.title=t[on?3:2];}
  new MutationObserver(renderAudio).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});


  let ctx=null,master=null,noise=null,timer=null,next=0,step=0,on=false,starting=false,version=0;
  renderAudio();
  // GRID PULSE: original restrained 112 BPM electro-house groove, warm major-key
  // chord voicings, short plucks, gentle percussion. No external samples.
  const beat=60/112, eighth=beat/2;
  const chords=[
    {bass:65.406,chord:[261.626,329.628,391.995,440]},
    {bass:97.999,chord:[246.942,293.665,391.995,440]},
    {bass:55,chord:[261.626,329.628,392,440]},
    {bass:87.307,chord:[261.626,349.228,440,523.251]}
  ];
  function voice(freq,start,duration,volume,kind='sine',cutoff=1100,attack=.012){
    if(!ctx||!master)return;
    const osc=ctx.createOscillator(),env=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type=kind;osc.frequency.value=freq;filter.type='lowpass';filter.frequency.value=cutoff;filter.Q.value=.3;
    env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(volume,start+attack);
    env.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(filter);filter.connect(env);env.connect(master);
    osc.onended=()=>{osc.disconnect();filter.disconnect();env.disconnect()};osc.start(start);osc.stop(start+duration+.01);
  }
  function kick(t){
    const osc=ctx.createOscillator(),env=ctx.createGain();osc.type='sine';
    osc.frequency.setValueAtTime(116,t);osc.frequency.exponentialRampToValueAtTime(50,t+.085);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.40,t+.006);env.gain.exponentialRampToValueAtTime(.0001,t+.18);
    osc.connect(env);env.connect(master);osc.onended=()=>{osc.disconnect();env.disconnect()};osc.start(t);osc.stop(t+.20);
  }
  function percussion(t,duration,volume,cutoff,kind){
    if(!noise)return;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();source.buffer=noise;
    filter.type=kind;filter.frequency.value=cutoff;filter.Q.value=.25;
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.008);env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.connect(filter);filter.connect(env);env.connect(master);
    source.onended=()=>{source.disconnect();filter.disconnect();env.disconnect()};source.start(t);source.stop(t+duration+.01);
  }
  function schedule(){
    if(!on||!ctx)return;
    if(next<ctx.currentTime-.15)next=ctx.currentTime+.05;
    while(next<ctx.currentTime+.18){
      const idx=step%8,bar=Math.floor(step/8),chord=chords[bar%chords.length],t=next;
      if(idx%2===0)kick(t);
      if(idx===2||idx===6)percussion(t+.018,.10,.060,1300,'bandpass');
      if(idx%2===1){
        percussion(t,.062,.032,6200,'highpass');
        voice(chord.bass,t+.025,.23,.22,'triangle',340);
        if(idx===1||idx===5)chord.chord.slice(0,3).forEach(f=>voice(f,t+.02,.23,.048,'triangle',1450));
        if(idx===3||idx===7)voice(chord.chord[(bar+idx)%4]*2,t+.015,.18,.035,'sine',2200);
      }
      next+=eighth;step++;
    }
  }
  function ignition(){
    if(!on||!ctx||!master||document.hidden)return;
    // A soft synthesized motor-like sweep, never a recorded or external engine sound.
    const t=ctx.currentTime+.02,osc=ctx.createOscillator(),env=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type='triangle';osc.frequency.setValueAtTime(42,t);osc.frequency.exponentialRampToValueAtTime(135,t+1.35);osc.frequency.exponentialRampToValueAtTime(48,t+2.55);
    filter.type='lowpass';filter.frequency.setValueAtTime(180,t);filter.frequency.exponentialRampToValueAtTime(550,t+1.35);filter.frequency.exponentialRampToValueAtTime(130,t+2.55);
    env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.11,t+.22);env.gain.exponentialRampToValueAtTime(.07,t+1.35);env.gain.exponentialRampToValueAtTime(.0001,t+2.6);
    osc.connect(filter);filter.connect(env);env.connect(master);osc.onended=()=>{osc.disconnect();filter.disconnect();env.disconnect()};osc.start(t);osc.stop(t+2.65);
  }
  function setStatus(state){on=state;btn.classList.toggle('is-playing',state);btn.setAttribute('aria-pressed',String(state));renderAudio();}
  async function stop(immediate=false){
    version++;starting=false;setStatus(false);if(timer){clearInterval(timer);timer=null;}
    const old=ctx,gain=master;ctx=null;master=null;noise=null;
    if(old){try{if(!immediate&&old.state==='running'&&gain){const t=old.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(0,t+.2);await new Promise(resolve=>setTimeout(resolve,220));}await old.close();}catch(_){}}
  }
  async function start(){
    if(starting||on||document.hidden)return;
    starting=true;const mine=++version;
    try{const instance=new AudioContext();ctx=instance;master=instance.createGain();master.gain.value=0;master.connect(instance.destination);
      noise=instance.createBuffer(1,Math.ceil(instance.sampleRate*.25),instance.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      await instance.resume();if(mine!==version||document.hidden){if(mine===version)await stop(true);else if(instance.state!=='closed')await instance.close();return;}
      master.gain.linearRampToValueAtTime(.18,instance.currentTime+.6);setStatus(true);next=instance.currentTime+.06;step=0;schedule();timer=setInterval(schedule,70);
    }catch(_){if(mine===version)await stop(true);}finally{if(mine===version)starting=false;}
  }
  btn.addEventListener('click',()=>on||starting?stop():start());
  document.addEventListener('lc:ignition',ignition);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(on||starting))stop(true);});
  window.addEventListener('pagehide',()=>{if(on||starting)stop(true);});
})();
