/** Lightweight procedural soundscape; no licensed binaries are required. */
export class AudioSystem {
  constructor() { this.ctx = null; this.musicVolume = .35; this.sfxVolume = .55; this.nextBeat = 0; this.musicStarted = false; }
  start() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); if(this.musicStarted)return; this.musicStarted=true; this.nextBeat = this.ctx.currentTime; this.music(); }
  tone(freq, duration, type = 'sine', volume = .15, slide = 0, mix = this.sfxVolume) { if (!this.ctx) return; const t=this.ctx.currentTime, o=this.ctx.createOscillator(), g=this.ctx.createGain(); o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,freq+slide),t+duration);g.gain.setValueAtTime(volume*mix,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+duration); }
  play(name) { const s={ throw:[180,.13,'sawtooth',.22,500], hit:[80,.3,'square',.3,-45], dash:[400,.1,'triangle',.18,300], catch:[620,.16,'sine',.2,150], click:[360,.06,'triangle',.12,90], eliminate:[200,.35,'sawtooth',.22,-130] }[name]; if(s)this.tone(...s); }
  music() { if(!this.ctx)return; const beat=()=>{if(!this.ctx)return; const now=this.ctx.currentTime; while(this.nextBeat<now+.1){ const notes=[110,165,220,165]; this.tone(notes[Math.floor(this.nextBeat*2)%4],.18,'triangle',.06,0,this.musicVolume);this.nextBeat+=.45;} setTimeout(beat,80);}; beat(); }
}
