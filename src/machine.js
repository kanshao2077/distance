export const CONFIG = {
 holdSeconds: 8,
 silenceSeconds: 4,
 model: 'distance-pod.glb',
 fallbackModel: 'distance-pod-v2.glb',
 modelHeight: 2.7,
 modelYaw: .95,
 fallbackYaw: .79,
 modelLift: .018,
 podStart: 3.35,
 approachTravel: .7,
};
export class Experiment {
 constructor(){this.reset()}
 reset(){Object.assign(this,{state:'INTRO',progress:0,presses:0,held:0,elapsed:0,silence:0,holding:false})}
 enter(){if(this.state==='INTRO')this.state='IDLE'}
 press(){if(!['IDLE','APPROACHING'].includes(this.state)||this.holding)return;this.holding=true;this.presses++;this.state='APPROACHING'}
 release(){this.holding=false;if(this.state==='APPROACHING')this.state='IDLE';if(this.state==='COMPLETE')this.state='RELEASED'}
 tick(dt){if(!['INTRO','RESULT'].includes(this.state))this.elapsed+=dt;if(this.holding&&this.state==='APPROACHING'){this.held+=dt;this.progress=Math.min(1,this.held/CONFIG.holdSeconds);if(this.progress===1)this.state='COMPLETE'}if(this.state==='RELEASED'){this.silence+=dt;if(this.silence>=CONFIG.silenceSeconds)this.state='RESULT'}}
}
