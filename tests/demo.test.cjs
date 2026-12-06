const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../docs/app.js'),'utf8');
function app(shared={},extra={}){
 const mk=()=>({textContent:'',innerHTML:'',value:'',focus(){}}), els={'#view':mk(),'#notice':mk(),'#dialog-body':mk(),'#chat-form input':mk()}, callbacks={};
 els['#modal']={open:false,showModal(){this.open=true},close(){this.open=false}};
 const env=vm.createContext({document:{querySelector:q=>els[q],querySelectorAll:()=>[],addEventListener:(k,fn)=>{callbacks[k]=fn;}},localStorage:{getItem:k=>shared[k]??null,setItem:(k,v)=>shared[k]=v},FormData:class{constructor(t){this.d=t.data;}get(k){return this.d[k]??null;}has(k){return k in this.d;}getAll(k){return this.d[k]??[];}},...extra});
 Object.defineProperty(env,'top',{value:env,configurable:false});
 vm.runInContext(src,env);
 return {event(k,e){callbacks[k](e);},click(d){callbacks.click({target:{closest:()=>({dataset:d})},preventDefault(){}});},submit(id,data,ds={}){callbacks.submit({target:{id,data,dataset:ds},preventDefault(){}});},get html(){return els['#view'].innerHTML;},get modal(){return els['#dialog-body'].innerHTML;},get field(){return els['#chat-form input'];},get data(){return JSON.parse(shared['meetcute.v1']);}};
}
const choose=(a,vibe='Coffee & conversation',time='No preference',pace='No preference')=>a.submit('dream-form',{vibe,time,pace});
test('login opens Dream Date; all chosen quiz answers and secondary filters are strict',()=>{
 const storage={},a=app(storage);a.click({act:'demologin'});
 assert.match(a.html,/Dream Date quiz/);assert.doesNotMatch(a.html,/Aanya/);
 choose(a,'Coffee & conversation','Daytime','Slow & easy');assert.match(a.html,/1 available/);assert.match(a.html,/Aanya/);
 a.submit('filters',{city:'Mumbai',intent:'Any intention',tags:[]});assert.match(a.html,/No compatible profiles/);
 a.submit('filters',{city:'Any city',intent:'Any intention',tags:[]});assert.match(app(storage).html,/Aanya/);
});
test('Blind Mode renders no image, illustration or profile name; right swipe opens a mutual match',()=>{
 const a=app();a.click({act:'demologin'});choose(a);a.click({mode:'blind'});
 assert.match(a.html,/Bookshop browse/);assert.match(a.html,/Swipe left/);assert.doesNotMatch(a.html,/<svg|<img|Aanya/i);
 const target={closest:s=>s==='[data-swipe]'};
 a.event('pointerdown',{target,isPrimary:true,clientX:10,clientY:10,pointerId:7});
 a.event('pointerup',{clientX:105,clientY:18,pointerId:7});
 assert.match(a.modal,/demo match/);a.click({act:'matchchat',id:'a'});assert.match(a.html,/Simulated chat/);
 a.submit('chat-form',{message:'<safe>'});assert.match(a.html,/&lt;safe&gt;/);assert.match(a.html,/Demo reply/);
 a.click({act:'report',id:'a'});a.submit('report-form',{reason:'Harassment'},{id:'a'});
 assert.deepEqual(a.data.reports,[{id:'a',reason:'Harassment'}]);assert.deepEqual(a.data.matches,[]);
});
test('Pick a Plan and First Hello send distinct opening messages only for compatible profiles',()=>{
 const a=app();a.click({act:'demologin'});choose(a);a.click({mode:'plan'});
 assert.match(a.html,/Bookshop browse/);assert.doesNotMatch(a.html,/Gallery stroll/);
 a.click({act:'inviteplan',id:'m'});assert.deepEqual(a.data.matches,[]);
 a.click({act:'inviteplan',id:'a'});assert.match(a.data.chat.a[0].t,/Demo invite/);
 a.click({mode:'hello'});assert.match(a.html,/My oddly specific skill/);
 a.submit('hello-form',{hello:'I make great pasta.'},{id:'k'});assert.equal(a.data.chat.k[0].t,'I make great pasta.');
});
test('a left swipe passes without liking; no-match cases and reset stay honest',()=>{
 const a=app();a.click({act:'demologin'});choose(a,'Outdoors & activity','Daytime','Playful & spontaneous');
 assert.match(a.html,/Ishaan/);a.click({mode:'blind'});
 const target={closest:s=>s==='[data-swipe]'};
 a.event('pointerdown',{target,isPrimary:true,clientX:105,clientY:10,pointerId:1});a.event('pointerup',{clientX:5,clientY:10,pointerId:1});
 assert.deepEqual(a.data.likes,[]);assert.match(a.html,/No compatible profiles/);
 a.click({mode:'dream'});assert.match(a.html,/Ishaan/);a.click({act:'like'});assert.deepEqual(a.data.matches,[]);
 a.click({act:'confirmreset'});assert.equal(a.data.dream,null);assert.match(a.html,/Demo login/);
});
test('signup, profile edit, logout, and saved demo login still work',()=>{
 const storage={},a=app(storage);assert.match(a.html,/Demo login/);
 a.click({nav:'signup'});assert.match(a.html,/Sign up/);
 const fields={name:'Taylor & Co',age:'17',city:'Delhi',intent:'Long-term',bio:'Books',adult:'on'};
 a.submit('signup-form',fields);assert.match(a.html,/Sign up/);
 a.submit('signup-form',{...fields,age:'25'});assert.match(a.html,/Dream Date quiz/);
 a.click({nav:'profile'});assert.match(a.html,/Taylor &amp; Co/);
 a.submit('profile-form',{...fields,name:'Sam',age:'28'});assert.match(a.html,/Sam, 28/);
 a.click({act:'logout'});assert.match(a.html,/Log in with saved demo profile/);
 const fresh=app(storage);fresh.click({act:'customlogin'});fresh.click({nav:'profile'});assert.match(fresh.html,/Sam, 28/);
});
test('Ask First receives a scripted reply before any match; Connect carries both into chat',()=>{
 const a=app();a.click({act:'demologin'});choose(a,'Coffee & conversation','Daytime','Slow & easy');
 a.click({mode:'ask'});assert.match(a.html,/What makes a good first date/);assert.doesNotMatch(a.html,/<img|<svg/);
 a.submit('ask-form',{question:'Coffee or chai?'},{id:'m'});assert.deepEqual(a.data.qna,{});
 a.submit('ask-form',{question:'Coffee or chai?'},{id:'a'});assert.match(a.html,/Filter coffee/);assert.deepEqual(a.data.matches,[]);
 a.click({act:'connectask'});assert.deepEqual(a.data.matches,['a']);assert.equal(a.data.chat.a[0].t,'Coffee or chai?');assert.match(a.data.chat.a[1].t,/Scripted demo reply/);
});
test('Same Page requires each choice, reveals both, and does not decide for the user',()=>{
 const store={},a=app(store);a.click({act:'demologin'});choose(a,'Coffee & conversation','Daytime','Slow & easy');
 a.click({mode:'same'});assert.match(a.html,/Reveal both answers/);assert.doesNotMatch(a.html,/Them \(demo\)/);
 a.submit('same-form',{pick0:'0',pick1:'0'},{id:'a'});assert.doesNotMatch(a.html,/picks in common/);
 a.submit('same-form',{pick0:'0',pick1:'0',pick2:'0'},{id:'m'});assert.doesNotMatch(a.html,/picks in common/);
 a.submit('same-form',{pick0:'0',pick1:'0',pick2:'0'},{id:'a'});assert.match(a.html,/2 of 3 picks in common/);assert.deepEqual(a.data.matches,[]);
 assert.match(app(store).html,/Them \(demo\)/);
 a.click({act:'connectsame'});assert.deepEqual(a.data.matches,['a']);assert.match(a.data.chat.a[0].t,/Conversation style/);
});
test('Voice Notes plays a sample and a topic-matched audio reply before connecting',()=>{
 const a=app();a.click({act:'demologin'});choose(a,'Coffee & conversation','Daytime','Slow & easy');a.click({mode:'voice'});
 assert.match(a.html,/Record question/);assert.doesNotMatch(a.html,/reply-a-date/);
 a.event('change',{target:{id:'voice-topic',value:'weekend'}});
 a.click({act:'voice-sample'});assert.match(a.html,/audio\/question-weekend.mp3/);
 a.click({act:'voice-send'});assert.match(a.html,/audio\/reply-a-weekend.mp3/);assert.deepEqual(a.data.matches,[]);
 a.click({act:'voice-connect'});assert.deepEqual(a.data.matches,['a']);assert.match(a.data.chat.a[1].t,/long walk/);
});
test('microphone draft uses an object URL and frees tracks and clips on navigation',async()=>{
 let stopped=0, freed=[];
 class Rec{constructor(s){this.state='inactive';this.mimeType='audio/webm';}start(){this.state='recording';}stop(){this.state='inactive';this.ondataavailable?.({data:{size:123}});this.onstop?.();}}
 const fake={navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++;}}]})}},MediaRecorder:Rec,Blob:class{},URL:{createObjectURL:()=> 'blob:fake-voice',revokeObjectURL:x=>freed.push(x)},setTimeout:()=>1,clearTimeout:()=>{}};
 const a=app({},fake);a.click({act:'demologin'});choose(a);a.click({mode:'voice'});
 a.click({act:'voice-record'});await new Promise(setImmediate);assert.match(a.html,/Stop recording/);
 a.click({act:'voice-stop'});assert.equal(stopped,1);assert.match(a.html,/blob:fake-voice/);
 a.click({mode:'dream'});assert.deepEqual(freed,['blob:fake-voice']);
});
