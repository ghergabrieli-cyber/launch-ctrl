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


  let ctx=null,master=null,timer=null,next=0,bar=0,on=false,starting=false,version=0;
  renderAudio();
  // Midnight Edition: original slow minor-mode pads, sparse sub and muted industrial texture.
  const beat=60/72,barTime=beat*4;
  const chords=[[55,110,130.81,164.81],[43.65,87.31,130.81,164.81],[49,98,146.83,174.61],[41.2,82.41,123.47,164.81]];
  function voice(freq,start,duration,volume,kind='sine',cutoff=420,attack=.35){
    if(!ctx||!master)return;
    const osc=ctx.createOscillator(),env=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type=kind;osc.frequency.value=freq;filter.type='lowpass';filter.frequency.value=cutoff;filter.Q.value=.25;
    env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(volume,start+attack);
    env.gain.setValueAtTime(volume,start+Math.max(attack,duration*.55));env.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(filter);filter.connect(env);env.connect(master);
    osc.onended=()=>{osc.disconnect();filter.disconnect();env.disconnect()};osc.start(start);osc.stop(start+duration+.03);
  }
  function schedule(){
    if(!on||!ctx)return;
    if(next<ctx.currentTime-.3)next=ctx.currentTime+.08;
    while(next<ctx.currentTime+.3){
      const chord=chords[Math.floor(bar/2)%chords.length],t=next;
      if(bar%2===0)chord.slice(1).forEach((freq,n)=>voice(freq,t+n*.12,barTime*2.15,.048,'triangle',330,1.8));
      voice(chord[0],t+.05,beat*2.6,.105,'sine',160,.45);
      if(bar%2===1)voice(chord[0]*2,t+beat*2,beat*1.6,.028,'triangle',200,.08);
      if(bar%4===3)voice(chord[2]*2,t+beat*2.5,beat*1.4,.013,'triangle',500,.2);
      next+=barTime;bar++;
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
    const old=ctx,gain=master;ctx=null;master=null;
    if(old){try{if(!immediate&&old.state==='running'&&gain){const t=old.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(0,t+.2);await new Promise(resolve=>setTimeout(resolve,220));}await old.close();}catch(_){}}
  }
  async function start(){
    if(starting||on||document.hidden)return;
    starting=true;const mine=++version;
    try{const instance=new AudioContext();ctx=instance;master=instance.createGain();master.gain.value=0;master.connect(instance.destination);
      await instance.resume();if(mine!==version||document.hidden){if(mine===version)await stop(true);else if(instance.state!=='closed')await instance.close();return;}
      master.gain.linearRampToValueAtTime(.10,instance.currentTime+.8);setStatus(true);next=instance.currentTime+.06;bar=0;schedule();timer=setInterval(schedule,150);
    }catch(_){if(mine===version)await stop(true);}finally{if(mine===version)starting=false;}
  }
  btn.addEventListener('click',()=>on||starting?stop():start());
  document.addEventListener('lc:ignition',ignition);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(on||starting))stop(true);});
  window.addEventListener('pagehide',()=>{if(on||starting)stop(true);});
})();
