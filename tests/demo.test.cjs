const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../docs/app.js'),'utf8');
function app(shared={}){
 const mk=()=>({textContent:'',innerHTML:'',value:'',focus(){}}), els={'#view':mk(),'#notice':mk(),'#dialog-body':mk(),'#chat-form input':mk()}, callbacks={};
 els['#modal']={open:false,showModal(){this.open=true},close(){this.open=false}};
 const env=vm.createContext({document:{querySelector:q=>els[q],querySelectorAll:()=>[],addEventListener:(k,fn)=>{callbacks[k]=fn;}},localStorage:{getItem:k=>shared[k]??null,setItem:(k,v)=>shared[k]=v},FormData:class{constructor(t){this.d=t.data;}get(k){return this.d[k]??null;}has(k){return k in this.d;}getAll(k){return this.d[k]??[];}}});
 Object.defineProperty(env,'top',{value:env,configurable:false});
 vm.runInContext(src,env);
 return {click(d){callbacks.click({target:{closest:()=>({dataset:d})},preventDefault(){}});},submit(id,data,ds={}){callbacks.submit({target:{id,data,dataset:ds},preventDefault(){}});},get html(){return els['#view'].innerHTML;},get modal(){return els['#dialog-body'].innerHTML;},get field(){return els['#chat-form input'];},get data(){return JSON.parse(shared['meetcute.v1']);}};
}
test('strict city, intent, and all interests; survives reload',()=>{const storage={},a=app(storage);a.click({act:'demologin'});assert.match(a.html,/Aanya/);a.submit('filters',{city:'Mumbai',intent:'Long-term',fresh:'on',tags:['Music']});assert.match(a.html,/all caught up/);a.submit('filters',{city:'Bengaluru',intent:'Long-term',fresh:'on',tags:['Books','Coffee']});assert.match(a.html,/Meera/);assert.match(app(storage).html,/Meera/);});
test('mutual like, prompt starter, escaped chat, local report removes thread',()=>{const a=app();a.click({act:'demologin'});a.click({act:'like'});assert.match(a.modal,/demo match/);a.click({act:'matchchat',id:'a'});a.click({act:'starter'});assert.match(a.field.value,/sunday/);a.submit('chat-form',{message:'<safe>'});assert.match(a.html,/&lt;safe&gt;/);assert.match(a.html,/Demo reply/);a.click({act:'report',id:'a'});a.submit('report-form',{reason:'Harassment'},{id:'a'});assert.deepEqual(a.data.reports,[{id:'a',reason:'Harassment'}]);assert.deepEqual(a.data.matches,[]);assert.match(a.html,/No matches/);});
test('unreciprocated like creates no match; reset clears local state',()=>{const a=app();a.click({act:'demologin'});a.submit('filters',{city:'Mumbai',intent:'Any intention',fresh:'on'});assert.match(a.html,/Ishaan/);a.click({act:'like'});assert.deepEqual(a.data.matches,[]);a.click({act:'confirmreset'});assert.deepEqual(a.data.likes,[]);assert.match(a.html,/Demo login/);});

test('logged-out browser can sign up with demo details, edit, log out, and sign in again',()=>{
 const storage={},a=app(storage);
 assert.match(a.html,/Demo login/);assert.doesNotMatch(a.html,/Aanya/);
 a.click({nav:'signup'});assert.match(a.html,/Sign up/);
 const fields={name:'Taylor & Co',age:'17',city:'Delhi',intent:'Long-term',bio:'Books',adult:'on'};
 a.submit('signup-form',fields);assert.match(a.html,/Sign up/);
 a.submit('signup-form',{...fields,age:'25'});assert.match(a.html,/Aanya/);
 a.click({nav:'profile'});assert.match(a.html,/Taylor &amp; Co/);
 a.submit('profile-form',{...fields,name:'Sam',age:'28'});assert.match(a.html,/Sam, 28/);
 a.click({act:'logout'});assert.match(a.html,/Log in with saved demo profile/);
 const fresh=app(storage);fresh.click({act:'customlogin'});fresh.click({nav:'profile'});assert.match(fresh.html,/Sam, 28/);
});
