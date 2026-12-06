(()=>{
'use strict';
const P=[
 ['a','Aanya',27,'Delhi','Long-term','Active this week',['Coffee','Books','Hiking'],'A Sunday done right','A long walk, a tiny bookshop and a cappuccino I absolutely didn’t need.','#ec927e','#5d3742','#b56b4f',true],
 ['k','Kabir',30,'Delhi','Long-term','Active this week',['Coffee','Music','Cooking'],'My oddly specific skill','Making a three-course meal out of what’s left in the fridge.','#a6b6a6','#334c44','#b47759',true],
 ['m','Meera',28,'Bengaluru','Long-term','Active this week',['Books','Music','Coffee'],'Let’s make a plan','A used-book crawl, then trade what we found over filter coffee.','#a7a1cf','#49375e','#a1624e',true],
 ['i','Ishaan',29,'Mumbai','Taking it slow','Active this week',['Hiking','Cooking','Music'],'I get excited about','A train leaving before sunrise and a breakfast spot nobody has posted yet.','#dba47a','#6d4b54','#9a5b46',false],
 ['n','Naina',26,'Mumbai','Taking it slow','Not active this week',['Music','Coffee','Hiking'],'Ask me about','The playlist I made for a rainy Marine Drive walk.','#b4a5bb','#614a69','#bd7c5b',true],
 ['d','Dev',31,'Bengaluru','Long-term','Not active this week',['Cooking','Books','Hiking'],'One little joy','Taking the scenic route home when I have nowhere else to be.','#8db9b8','#354c64','#8a513e',false]
];
const starterProfile={name:"Alex",age:28,city:"Delhi",intent:"Long-term",bio:"Coffee walks and finding a new favorite bookshop."};
const clean=()=>({session:null,profile:null,dream:null,mode:"dream",seen:{},qna:{},same:{},likes:[],passes:[],blocked:[],reports:[],matches:[],chat:{},prefs:{city:'Any city',intent:'Any intention',fresh:false,tags:[]}});
const key='meetcute.v1';let S=clean();try{const data=JSON.parse(localStorage.getItem(key));if(data)S={...S,...data,prefs:{...S.prefs,...data.prefs}}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{}};
const $=s=>document.querySelector(s), view=$('#view'), notice=$('#notice'), modal=$('#modal');
let page=S.session?(S.dream?'discover':'quiz'):'login',openChat=null,active=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person=id=>P.find(p=>p[0]===id);
const allowed=p=>(S.prefs.city==='Any city'||p[3]===S.prefs.city)&&(S.prefs.intent==='Any intention'||p[4]===S.prefs.intent)&&(!S.prefs.fresh||p[5]==='Active this week')&&S.prefs.tags.every(t=>p[6].includes(t));
function art(p){const [, , , , , , , , ,bg,dark,skin]=p; const shift=p[0]==='a'?0:22;return `<svg viewBox="0 0 460 235" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".18"/></pattern></defs><path fill="${bg}" d="M0 0h460v235H0z"/><path fill="url(#grid)" d="M0 0h460v235H0z"/><circle cx="320" cy="100" r="83" fill="#ffe5bd" opacity=".56"/><path d="M0 210Q130 98 213 235H0m460-15q-70-115-148 15h148" fill="${dark}" opacity=".25"/><g transform="translate(${shift},0)"><path d="M145 235q6-50 63-60h38q63 13 71 60" fill="${dark}"/><path d="M198 155h52l-4 26q-12 23-44 2z" fill="${skin}"/><path d="M176 106q-5-69 56-67 49 0 45 64l-7 47-22 23-55-4-19-28z" fill="#302233"/><path d="M193 101q5-21 23-29 4 15 43 20v31q-7 43-32 43-27 0-34-37z" fill="${skin}"/><path d="M207 109h4m27 0h4m-22 24q7 6 14 0" fill="none" stroke="#33202d" stroke-width="3.2" stroke-linecap="round"/><circle cx="195" cy="130" r="3" fill="#ffe3ad"/><circle cx="257" cy="129" r="3" fill="#ffe3ad"/></g><path d="M355 70v28m-14-14h28M112 148v20m-10-10h20" stroke="#fff0d7" stroke-width="2" stroke-linecap="round"/></svg>`;}
const panelHead=(title,detail,action='')=>`<div class="top"><div><h2>${title}</h2><p>${detail}</p></div>${action}</div>`;
const nav=$('nav');
const cities=['Delhi','Bengaluru','Mumbai'];
const intentions=['Long-term','Taking it slow','New connections'];
const selectOptions=(choices, selected)=>choices.map(o=>`<option${o===selected?' selected':''}>${o}</option>`).join('');
const visibleProfile=()=>S.session==='custom'?S.profile:{...starterProfile,...(S.demoProfile||{})};
function profileFields(p={}){return `
<label class="control">Display name <input name="name" required maxlength="32" placeholder="Pick a fictional name" value="${esc(p.name||'')}" autocomplete="off"></label>
<div class="formgrid"><label class="control">Age <input name="age" type="number" min="18" max="99" required placeholder="18+" value="${esc(p.age||'')}"></label>
<label class="control">City <select name="city">${selectOptions(cities,p.city)}</select></label></div>
<label class="control">Dating intention <select name="intent">${selectOptions(intentions,p.intent)}</select></label>
<label class="control">About me <textarea name="bio" maxlength="160" rows="2" placeholder="A small detail that makes you, you.">${esc(p.bio||'')}</textarea></label>`;}
function renderLogin(){return panelHead('Log in','No email, phone or password needed.')+`<div class="panel welcome"><div class="welcomeMark" aria-hidden="true">✦</div><h3>Something real starts with a good hello.</h3><p class="hint">Start with your Dream Date quiz, then explore seven ways to meet compatible people.</p><div class="stack"><button class="primary" data-act="demologin">Demo login</button>${S.profile?'<button data-act="customlogin">Log in with saved demo profile</button>':''}<button data-nav="signup">Create a demo account</button></div><p class="hint">For adults 18+. Nothing you enter leaves this browser. Don’t use real personal details.</p></div>`;}
function renderSignup(){return panelHead('Sign up','Create a fictional profile on this device.','<button data-nav="login">Log in</button>')+`<form id="signup-form" class="panel">${profileFields()}<label class="check"><input type="checkbox" name="adult" required> I’m 18 or older and this is a fictional profile.</label><button class="primary wide">Create demo account</button></form>`;}
function renderProfile(){const p=visibleProfile();return panelHead('My profile','Only visible on this device.')+`<form id="profile-form" class="panel"><div class="row"><div><p class="kicker">YOUR DEMO PROFILE</p><h3>${esc(p.name)}, ${esc(p.age)}</h3></div><div class="welcomeMark" aria-hidden="true">✦</div></div>${profileFields(p)}<button class="primary wide">Save profile</button><button type="button" data-act="logout">Log out</button></form>`;}
const signedPages=['discover','matches','settings','profile','quiz'];
const Q=[
 ['vibe','What would we do?',['Coffee & conversation','Art & culture','Outdoors & activity']],
 ['time','When would you go?',['No preference','Daytime','Evening']],
 ['pace','What pace feels right?',['No preference','Slow & easy','Playful & spontaneous']]
];
const D={
 a:['Coffee & conversation','Daytime','Slow & easy','Bookshop browse + filter coffee','I’m the person who checks out a tiny bookshop before a new café.'],
 k:['Coffee & conversation','Evening','Slow & easy','A quiet café after work','I cook to unwind and love a conversation that runs past closing time.'],
 m:['Art & culture','Daytime','Slow & easy','Gallery stroll + a café stop','I always read the little labels beside each painting.'],
 i:['Outdoors & activity','Daytime','Playful & spontaneous','Morning walk + street breakfast','I like starting early, getting outside and making the rest of the plan on the way.'],
 n:['Art & culture','Evening','Playful & spontaneous','Record shop + live music','I make playlists for everything and will happily trade your favorite song.'],
 d:['Outdoors & activity','Evening','Slow & easy','Sunset park walk','I take the scenic route and bring snacks for both of us.']
};
const modes={dream:['Dream Match','Profiles that fit your ideal date'],blind:['Blind Mode','Answers and bios, no photos'],plan:['Pick a Plan','Choose an activity, not a face'],hello:['First Hello','Answer their prompt'],ask:['Ask First','Send your own question'],same:['Same Page','Reveal both sets of picks'],voice:['Voice Notes','Ask and answer in audio']};
const seen=()=>S.seen?.[S.mode]||[];
function markSeen(id){S.seen??={};S.seen[S.mode]=[...new Set([...seen(),id])];}
const compatible=p=>!!S.dream&&Q.every(([key],i)=>S.dream[key]==='No preference'||S.dream[key]===D[p[0]][i]);
const available=()=>P.filter(p=>compatible(p)&&allowed(p)&&!seen().includes(p[0])&&!S.blocked.includes(p[0])&&!S.matches.includes(p[0]));
function renderQuiz(){
 return panelHead('Dream Date quiz','Three choices. Only compatible profiles.')+`<form id="dream-form" class="panel quiz">
 ${Q.map(([key,title,opts],i)=>`<fieldset class="quizgroup"><legend><span>0${i+1}</span> ${title}</legend><div class="choices">${opts.map((o,j)=>`<label><input required type="radio" name="${key}" value="${o}" ${(S.dream?.[key]===o||(!S.dream&&i>0&&j===0))?'checked':''}><span>${o}</span></label>`).join('')}</div></fieldset>`).join('')}
 <p class="hint">Every answer you specify is required for discovery. “No preference” leaves only that answer open.</p><button class="primary wide">Show compatible profiles</button></form>`;
}
function modeChooser(){return `<div class="modegrid" aria-label="Discovery modes">${Object.entries(modes).map(([id,[name,detail]])=>`<button data-mode="${id}" aria-pressed="${S.mode===id}"><b>${name}</b><span>${detail}</span></button>`).join('')}</div>`;}
function decision(p,action,note='',reply=''){
 if(!p||!available().some(row=>row[0]===p[0]))return;
 markSeen(p[0]);
 if(action==='pass'){save();render();tell('Profile passed in this mode.');return;}
 if(!S.likes.includes(p[0]))S.likes.push(p[0]);
 if(p[12]&&!S.matches.includes(p[0])){
   S.matches.push(p[0]);
   if(note)(S.chat[p[0]]??=[]).push({mine:true,t:note},{mine:false,t:reply||'I’m in! Let’s chat about it. (Demo reply)'});
   dialog(`<h2>It’s a demo match!</h2><p>You and ${p[1]} both said yes. Open your chat to keep it going.</p><div class="stack"><button class="primary" data-act="matchchat" data-id="${p[0]}">Open chat</button></div>`);
 }
 save();render();tell(p[12]?'Mutual demo match.':'Interest saved. No mutual match yet.');
}
function profileCard(p){
 const b=S.mode==='blind', [vibe,time,pace,plan,bio]=D[p[0]];
 return `<article class="card ${b?'blind':''}" data-swipe tabindex="0" aria-label="${b?'Text-only demo profile':'Demo profile for '+p[1]}">
 ${b?'<div class="blindMark">✧ <b>BLIND MODE</b><span>No photo or name on this card</span></div>':`<div class="art">${art(p)}<span class="label">Illustrated demo profile</span></div>`}
 <div class="profile"><div class="row"><h3>${b?'Meet someone new':p[1]+', '+p[2]}</h3><button class="more" data-act="safety" aria-label="Profile safety options">⋯</button></div><p class="small">${p[3]} · ${p[4]}</p><div class="chips">${[vibe,time,pace].map(t=>`<span class="chip intent">${t}</span>`).join('')}</div>
 <div class="prompt"><small>My dream date</small><strong>${plan}</strong></div><p class="bio">${bio}</p><div class="actions"><button data-act="pass">← Pass</button><button class="primary" data-act="like">Like →</button></div><p class="swipehint">Swipe left to pass, right to like.</p></div></article>`;
}
function planCards(queue){return `<div class="planstack">${queue.map(p=>{const [vibe,time,pace,plan]=D[p[0]];return `<article class="panel"><p class="kicker">DREAM DATE IDEA</p><h3>${plan}</h3><p class="hint">${p[3]} · ${time} · ${pace}</p><button class="primary wide" data-act="inviteplan" data-id="${p[0]}">Send demo invite</button></article>`;}).join('')}</div>`;}
function openerCard(p){return `<article class="panel"><p class="kicker">FIRST HELLO · FROM A COMPATIBLE PERSON</p><h3>${p[7]}</h3><p class="bio">${p[8]}</p><form id="hello-form" data-id="${p[0]}"><label class="control">Your answer<textarea name="hello" required maxlength="180" rows="3" placeholder="My version would be…"></textarea></label><div class="actions"><button type="button" data-act="pass">Skip</button><button class="primary">Send hello</button></div></form></article>`;}
const sampleQuestions=['What makes a good first date?','Coffee or chai?','How do you spend a free Sunday?'];
const drinks={a:'Filter coffee, especially somewhere with a bookshop nearby.',k:'Masala chai after sunset. The slower the conversation, the better.',m:'Coffee after a gallery visit, chai if it starts raining.',i:'Chai after a morning walk is hard to beat.',n:'A cold coffee on the train home from a gig.',d:'Ginger chai in a thermos while we walk.'};
function scriptedAnswer(p,q){
 const d=D[p[0]],x=q.toLowerCase();
 if(/coffee|chai|drink/.test(x))return drinks[p[0]];
 if(/sunday|weekend|free day/.test(x))return 'I’d pick '+d[3].charAt(0).toLowerCase()+d[3].slice(1)+'. '+d[4];
 if(/date|meet|plan/.test(x))return 'My first pick is '+d[3].charAt(0).toLowerCase()+d[3].slice(1)+'. '+(d[2]==='Slow & easy'?'Somewhere we can talk without rushing.':'Leave room for a spontaneous detour.');
 if(/relationship|looking for|intention/.test(x))return p[4]==='Long-term'?'I’m looking for something long-term if it feels right for both of us.':'I’m taking it slow and seeing how the connection feels.';
 return 'This demo doesn’t have a scripted answer to that topic. Here’s something from my bio instead: '+d[4];
}
function askCard(p){
 const q=S.qna?.[p[0]],d=D[p[0]];
 return `<article class="panel"><p class="kicker">ASK FIRST · NO PHOTO</p><h3>${q?'Their reply':'Ask one thing that matters'}</h3><p class="hint">${d[3]} · ${d[1]} · ${esc(p[3])}</p>
 ${q?`<div class="chatlog"><div class="bubble mine"><b>Your question</b><br>${esc(q.q)}</div><div class="bubble"><b>Scripted demo reply</b><br>${esc(q.a)}</div></div><div class="actions"><button data-act="pass">Pass</button><button class="primary" data-act="connectask">Connect</button></div>`:`<p class="hint">Ask a compatible person before deciding whether to connect. Replies in this demo are scripted.</p><form id="ask-form" data-id="${p[0]}"><label class="control">Your question<textarea name="question" maxlength="180" required rows="2" placeholder="What would you like to know?"></textarea></label><div class="chips questionChips">${sampleQuestions.map((text,i)=>`<button type="button" data-act="samplequestion" data-id="${i}">${text}</button>`).join('')}</div><button class="primary wide">Send question</button></form>`}</article>`;
}
const dilemmas=[
 ['Planning a first date','Pick a place together','Surprise me with a plan'],
 ['Conversation style','Start with playful banter','Get into deeper questions'],
 ['A good date is winding down','Say goodnight on a high','Keep exploring together']
];
const theirPicks={a:[0,1,0],k:[0,0,0],m:[0,1,1],i:[1,0,1],n:[1,0,0],d:[0,1,1]};
function samePageCard(p){
 const mine=S.same?.[p[0]], theirs=theirPicks[p[0]];
 if(!mine)return `<article class="panel"><p class="kicker">SAME PAGE · PHOTO-FREE</p><h3>Would we do it the same way?</h3><p class="hint">Pick your side in three date dilemmas. Their demo answers stay hidden until you submit yours.</p>
 <form id="same-form" data-id="${p[0]}" class="quiz">${dilemmas.map(([title,...opts],i)=>`<fieldset class="quizgroup"><legend><span>0${i+1}</span> ${title}</legend><div class="choices">${opts.map((o,j)=>`<label><input type="radio" name="pick${i}" value="${j}" required><span>${o}</span></label>`).join('')}</div></fieldset>`).join('')}
 <div class="actions"><button type="button" data-act="pass">Skip</button><button class="primary">Reveal both answers</button></div></form></article>`;
 const agreed=mine.filter((v,i)=>v===theirs[i]).length;
 return `<article class="panel"><p class="kicker">SAME PAGE · REVEALED</p><h3>${agreed} of 3 picks in common</h3><p class="hint">Not a compatibility score. A difference can be a good opener.</p><div class="dilemmaResults">${dilemmas.map(([label,...opts],i)=>`<section><h4>${label}</h4><p><b>You:</b> ${opts[mine[i]]}</p><p><b>Them (demo):</b> ${opts[theirs[i]]}</p></section>`).join('')}</div><div class="actions"><button data-act="pass">Pass</button><button class="primary" data-act="connectsame">Connect</button></div></article>`;
}
const VOICE_TOPICS=[["date", "Ideal first date", "What would your ideal first date be?"], ["weekend", "Weekend routine", "What does a good Sunday look like to you?"], ["conversation", "Conversation style", "What kind of conversation makes you want to stay longer?"]];
const VOICE_ANSWERS={"a": ["A little bookshop, then filter coffee somewhere we can talk without rushing.", "I go for a long walk before breakfast and usually end up with a new book.", "I like swapping tiny stories about our week. I can always tell when someone is really listening."], "k": ["A quiet cafe after work. Good chai and enough time to forget we checked the clock.", "I cook something new and invite a friend over to tell me whether it worked.", "Start with a joke and take it from there. A tangent about music is always welcome."], "m": ["A quiet gallery in the afternoon, with a coffee stop to compare what we both noticed.", "I wander through a used book market and pick something I would never normally read.", "I like talking about what surprised us lately. You learn a lot from those little moments."], "i": ["A morning walk somewhere green, then breakfast at a place we discover on the way.", "An early train, a long hike, and a big breakfast. I plan the first bit and improvise the rest.", "I like funny stories that turn into a real conversation without anyone forcing it."], "n": ["A record shop and a small live music show. We can swap favorite songs afterwards.", "I make a playlist, take a slow walk, and text someone a song that made me think of them.", "Something playful. Tell me what song would play if your day had an opening scene."], "d": ["An evening park walk with homemade snacks. The point is having time to talk.", "I read a little, cook a little, and take the scenic route home.", "I like those easy pauses when nobody feels the need to fill every second."]};
const freshVoice=(id=null)=>({id,topic:'date',audio:null,objectUrl:null,reply:false,stream:null,recorder:null,timer:null,pending:false,recording:false,finishing:false});
let voice=freshVoice();
function stopVoiceTracks(v){if(v.timer){clearTimeout(v.timer);v.timer=null;}v.stream?.getTracks().forEach(track=>track.stop());v.stream=null;}
function clearVoice(){
 const old=voice;voice=freshVoice();
 if(old.recorder?.state==='recording')old.recorder.stop();
 stopVoiceTracks(old);
 if(old.objectUrl)URL.revokeObjectURL(old.objectUrl);
}
function releaseVoiceClip(){
 if(voice.objectUrl)URL.revokeObjectURL(voice.objectUrl);
 voice.objectUrl=null;voice.audio=null;voice.reply=false;
}
async function recordVoice(){
 const v=voice;
 if(!v.id||v.pending||v.recording||v.finishing)return;
 if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){tell('Recording is not available here. You can still use the sample voice question.');return;}
 v.pending=true;render();tell('Allow microphone access to record a question.');
 try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(voice!==v){stream.getTracks().forEach(track=>track.stop());return;}
   v.stream=stream;
   const rec=new MediaRecorder(stream), chunks=[];
   v.recorder=rec;v.pending=false;v.recording=true;releaseVoiceClip();
   rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
   rec.onerror=()=>{stopVoiceTracks(v);if(voice!==v)return;v.recorder=null;v.pending=v.recording=v.finishing=false;render();tell('Recording failed. Try a sample voice question instead.');};
   rec.onstop=()=>{
     stopVoiceTracks(v);
     if(voice!==v||v.recorder!==rec)return;
     v.recorder=null;v.recording=v.finishing=false;
     if(chunks.length){const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});v.objectUrl=URL.createObjectURL(blob);v.audio=v.objectUrl;}
     render();tell(v.audio?'Recording ready. Play it back before sending.':'No sound was captured. Try again or use a sample.');
   };
   rec.start();v.timer=setTimeout(()=>{if(voice===v)finishVoice();},15000);render();tell('Recording now. Stop when you finish your question.');
 }catch{
   stopVoiceTracks(v);
   if(voice!==v)return;
   v.recorder=null;v.pending=v.recording=v.finishing=false;
   render();tell('Microphone unavailable or not allowed. Use a sample question to try the full flow.');
 }
}
function finishVoice(){
 if(voice.recorder?.state!=='recording')return;
 voice.finishing=true;voice.recording=false;voice.recorder.stop();render();tell('Finishing recording…');
}
function voiceCard(p){
 if(voice.id!==p[0]){clearVoice();voice=freshVoice(p[0]);}
 const ix=VOICE_TOPICS.findIndex(([id])=>id===voice.topic);
 const [tid,label,question]=VOICE_TOPICS[ix], answer=VOICE_ANSWERS[p[0]][ix];
 const disabled=voice.recording||voice.pending||voice.finishing;
 const questionPlayer=voice.audio?`<div class="voicebox"><b>${voice.objectUrl?'Your recording':'Sample voice question'}</b><audio controls preload="none" src="${esc(voice.audio)}"></audio>${voice.objectUrl?'':`<p class="hint">${question}</p>`}</div>`:'';
 const replyPlayer=voice.reply?`<div class="voicebox reply"><b>Demo voice reply</b><audio controls preload="none" src="audio/reply-${p[0]}-${tid}.mp3"></audio><details><summary>Read transcript</summary><p>${answer}</p></details></div>`:'';
 return `<article class="panel"><p class="kicker">VOICE NOTES · PHOTO-FREE</p><h3>Ask it out loud.</h3><p class="hint">Record up to 15 seconds or use a sample. Audio stays in this tab. The demo doesn’t transcribe your recording; the reply follows the topic you select.</p>
 <label class="control">Question topic<select id="voice-topic" ${disabled?'disabled':''}>${VOICE_TOPICS.map(([id,title])=>`<option value="${id}" ${voice.topic===id?'selected':''}>${title}</option>`).join('')}</select></label>
 <div class="actions"><button data-act="${voice.recording?'voice-stop':'voice-record'}" ${voice.pending||voice.finishing?'disabled':''}>${voice.recording?'Stop recording':voice.pending?'Waiting for microphone…':voice.finishing?'Finishing…':'Record question'}</button><button data-act="voice-sample" ${disabled?'disabled':''}>Use sample question</button></div>
 ${questionPlayer}
 ${voice.audio&&!voice.reply?`<button class="primary wide" data-act="voice-send" ${disabled?'disabled':''}>Send voice question</button>`:''}
 ${replyPlayer}
 <div class="actions"><button data-act="pass">Skip</button>${voice.reply?'<button class="primary" data-act="voice-connect">Connect</button>':''}</div></article>`;
}
function render(){
 if(nav)nav.hidden=!S.session;
 if(!S.session&&signedPages.includes(page))page='login';
 if(page==='discover'&&!S.dream)page='quiz';
 if(page==='quiz'){view.innerHTML=renderQuiz();return;}
 document.querySelectorAll('nav button').forEach(b=>{b.removeAttribute('aria-current');if(b.dataset.nav===page)b.setAttribute('aria-current','page')});
 if(page==='login'){view.innerHTML=renderLogin();return;}
 if(page==='signup'){view.innerHTML=renderSignup();return;}
 if(page==='profile'){view.innerHTML=renderProfile();return;}
 if(page==='discover'){
   const queue=available(),p=queue[0];active=p?.[0]??null;
   const noResults=`<div class="panel"><h3>No compatible profiles left here.</h3><p class="hint">We won’t show profiles that miss your selected answers. Edit your quiz or try a different mode.</p><div class="actions"><button data-act="revisit">Revisit viewed profiles</button><button class="primary" data-nav="quiz">Edit Dream Date</button></div></div>`;
   const count=queue.length+' available · '+S.dream.vibe;
   view.innerHTML=panelHead('Discover',count,'<button data-nav="quiz">Edit Dream Date</button>')+modeChooser()+(p?(S.mode==='plan'?planCards(queue):S.mode==='hello'?openerCard(p):S.mode==='ask'?askCard(p):S.mode==='same'?samePageCard(p):S.mode==='voice'?voiceCard(p):profileCard(p)):noResults);

 }else if(page==='matches'){
   if(openChat&&!S.matches.includes(openChat))openChat=null;
   if(openChat){const p=person(openChat);active=p[0];view.innerHTML=panelHead(p[1],'Simulated chat · no message leaves this browser','<button data-act="backmatches">All matches</button>')+`<div class="panel"><div class="row"><span class="small">Start with the prompt you liked.</span><button class="more" data-act="safety" aria-label="Chat safety options">⋯</button></div><div class="chatlog">${(S.chat[p[0]]||[]).map(x=>`<div class="bubble ${x.mine?'mine':''}">${esc(x.t)}</div>`).join('')||'<p class="hint">No messages yet.</p>'}</div><button data-act="starter">Use a starter</button><form class="composer" id="chat-form"><input name="message" maxlength="280" required placeholder="Write a message" aria-label="Message"><button class="primary">Send</button></form></div>`;}
   else view.innerHTML=panelHead('Matches','Mutual likes only · simulated')+`<div class="panel stack">${S.matches.map(id=>`<button data-chat="${id}">${person(id)[1]} · Open chat</button>`).join('')||'<p class="hint">No matches yet. Try one of the seven Discover modes.</p>'}</div>`;
 }else if(page==='settings'){
   const select=(n,opts)=>`<select name="${n}">${opts.map(o=>`<option${S.prefs[n]===o?' selected':''}>${o}</option>`).join('')}</select>`;
   view.innerHTML=panelHead('Preferences','Every selected filter is required.')+`<form id="filters" class="panel"><label class="control">City${select('city',['Any city','Delhi','Bengaluru','Mumbai'])}</label><label class="control">Dating intention${select('intent',['Any intention','Long-term','Taking it slow','New connections'])}</label><fieldset><legend>Shared interests</legend>${['Books','Coffee','Cooking','Hiking','Music'].map(t=>`<label><input type="checkbox" name="tags" value="${t}" ${S.prefs.tags.includes(t)?'checked':''}>${t}</label>`).join('')}</fieldset><label class="check"><input type="checkbox" name="fresh" ${S.prefs.fresh?'checked':''}> Active this week only</label><div class="actions"><button type="button" data-act="reset">Reset demo</button><button class="primary">Save filters</button></div><button type="button" class="textbtn" data-nav="research">Read the research notes</button></form>`;
 }else view.innerHTML=panelHead('What reviews told us','Qualitative review scan · India-first')+`<div class="panel"><p><b>Trust first.</b> Reviewers described suspicious profiles and harassment. We made block/report easy to find and never imply that an illustration is a verified person.</p><p><b>Respect preferences.</b> Reviewers requested useful location, interest and intent filters. In this demo all your selected filters are strict, and a dry feed stays honest.</p><p><b>Make conversation free.</b> Subscription frustrations and weak openers motivated free prompt likes, mutual chat and context-based starters.</p><p class="hint">Public reviews are anecdotes, not a representative survey or proof of any platform’s behavior.</p><p class="hint">Sources: <a href="https://apps.apple.com/in/app/tinder-dating-app-meet-date/id547702041?platform=iphone&amp;see-all=reviews">Tinder</a> · <a href="https://apps.apple.com/in/app/bumble-dating-app-chat-date/id930441707?platform=iphone&amp;see-all=reviews">Bumble</a> · <a href="https://apps.apple.com/in/app/hinge-dating-app-match-date/id595287172?platform=iphone&amp;see-all=reviews">Hinge</a> · <a href="https://apps.apple.com/in/app/aisle-indian-dating-app/id1001481078?platform=iphone&amp;see-all=reviews">Aisle</a>.</p><button data-nav="discover">Back to app</button></div>`;
}
function go(p){clearVoice();page=p;openChat=null;notice.textContent='';render();}
function tell(m){notice.textContent=m;}
function dialog(html){$('#dialog-body').innerHTML=html;if(!modal.open)modal.showModal();}
function hide(id,reported){if(!S.blocked.includes(id))S.blocked.push(id);if(reported)S.reports.push({id,reason:reported});S.matches=S.matches.filter(x=>x!==id);delete S.chat[id];save();modal.close();render();tell(reported?'Demo report saved locally. Profile hidden.':'Profile blocked on this device.');}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-nav],[data-act],[data-chat],[data-mode]');if(!b)return;e.preventDefault();const {nav,act,chat,mode}=b.dataset;
 if(nav)return go(nav==='discover'&&!S.session?'login':nav);
 if(act==='demologin'||(act==='customlogin'&&S.profile)){S.session=act==='demologin'?'preset':'custom';save();go('discover');tell('Signed into the demo.');return;}
 if(act==='logout'){S.session=null;save();go('login');return;}
 if(!S.session)return;
 if(mode&&modes[mode]){S.mode=mode;save();go('discover');return;}
 if(chat){openChat=chat;render();return}
 const p=person(active);
 if(act==='pass'||act==='like'){if(S.mode==='voice')clearVoice();decision(p,act);return;}
 if(act==='samplequestion'){const field=$('#ask-form textarea');if(field){field.value=sampleQuestions[Number(b.dataset.id)]||'';field.focus();}return;}
 if(act==='voice-record'){if(S.mode==='voice')void recordVoice();return;}
 if(act==='voice-stop'){finishVoice();return;}
 if(act==='voice-sample'&&S.mode==='voice'&&p&&voice.id===p[0]){releaseVoiceClip();voice.audio='audio/question-'+voice.topic+'.mp3';render();tell('Sample voice question ready.');return;}
 if(act==='voice-send'&&S.mode==='voice'&&p&&voice.id===p[0]&&voice.audio){voice.reply=true;render();tell('Demo voice reply received.');return;}
 if(act==='voice-connect'&&S.mode==='voice'&&p&&voice.id===p[0]&&voice.reply){
   const ix=VOICE_TOPICS.findIndex(([id])=>id===voice.topic), topics=VOICE_TOPICS[ix];clearVoice();
   decision(p,'like','We exchanged demo voice notes about '+topics[1].toLowerCase()+'.',VOICE_ANSWERS[p[0]][ix]+' (Demo voice reply transcript)');return;
 }
 if(act==='connectsame'){
   const mine=p&&S.same?.[p[0]];
   if(S.mode==='same'&&mine){const theirs=theirPicks[p[0]], n=mine.filter((v,i)=>v===theirs[i]).length, diff=mine.findIndex((v,i)=>v!==theirs[i]);
     decision(p,'like',diff<0?"We picked the same answers in Same Page. Want to plan something?":`We agreed on ${n} of 3 picks. I’m curious about yours for “${dilemmas[diff][0]}”!`);}
   return;
 }
 if(act==='connectask'){const qa=p&&S.qna?.[p[0]];if(qa)decision(p,'like',qa.q,qa.a+' (Scripted demo reply)');return;}
 if(act==='inviteplan'){const candidate=person(b.dataset.id);if(candidate)decision(candidate,'like','How about '+D[candidate[0]][3]+'? (Demo invite)');return;}
 if(act==='matchchat'){modal.close();page='matches';openChat=b.dataset.id;render();}
 if(act==='backmatches'){openChat=null;render();}
 if(act==='revisit'){S.seen[S.mode]=[];save();render();tell('Viewed profiles are available again in this mode.');}
 if(act==='starter'&&p){const field=$('#chat-form input');field.value='I liked your prompt about “'+p[7].toLowerCase()+'”. What got you into that?';field.focus();}
 if(act==='safety'&&p)dialog(`<h2>Safety options</h2><p>Blocking immediately hides ${p[1]} and removes their demo chat. A demo report stays on this device.</p><div class="stack"><button data-act="block" data-id="${p[0]}">Block profile</button><button data-act="report" data-id="${p[0]}">Report profile</button></div>`);
 if(act==='block')hide(b.dataset.id,false);
 if(act==='report')dialog(`<h2>Report profile</h2><p>This is a demo; nothing is sent to a moderation team.</p><form id="report-form" data-id="${b.dataset.id}"><label class="control">Reason<select name="reason" required><option value="">Choose a reason</option><option>Suspicious profile</option><option>Harassment</option><option>Other</option></select></label><button class="primary">Save report and hide</button></form>`);
 if(act==='reset')dialog('<h2>Reset your demo?</h2><p>This clears your local profile, chats, likes, reports and filters.</p><div class="stack"><button class="primary" data-act="confirmreset">Clear demo data</button></div>');
 if(act==='confirmreset'){S=clean();save();modal.close();go('login');tell('Demo data reset.');}
});
document.addEventListener('submit',e=>{
 const id=e.target.id;if(!['filters','chat-form','report-form','signup-form','profile-form','dream-form','hello-form','ask-form','same-form'].includes(id))return;e.preventDefault();const f=new FormData(e.target);
 if(id==='signup-form'||id==='profile-form'){
   const name=String(f.get('name')||'').trim().slice(0,32), age=Number(f.get('age')), city=f.get('city'), intent=f.get('intent');
   if(!name||!Number.isInteger(age)||age<18||age>99||!cities.includes(city)||!intentions.includes(intent)){tell('Enter a fictional name, valid city, and age between 18 and 99.');return;}
   const profile={name,age,city,intent,bio:String(f.get('bio')||'').trim().slice(0,160)};
   if(id==='signup-form'){if(!f.has('adult')){tell('Confirm you are 18 or older.');return;}S.profile=profile;S.session='custom';save();go('discover');tell('Demo profile created.');}
   else if(S.session){if(S.session==='custom')S.profile=profile;else S.demoProfile=profile;save();render();tell('Profile updated.');}
   return;
 }
 if(!S.session)return;
 if(id==='dream-form'){
   const answers={};
   for(const [field,,opts] of Q){const chosen=f.get(field);if(!opts.includes(chosen)){tell('Answer all three questions to see matches.');return;}answers[field]=chosen;}
   S.dream=answers; save(); go('discover'); tell('Dream Date saved.'); return;
 }
 if(id==='same-form'){
   const p=person(e.target.dataset.id), picks=dilemmas.map((_,i)=>f.get('pick'+i));
   if(S.mode==='same'&&p&&p[0]===active&&available().some(row=>row[0]===p[0])&&picks.every(v=>v==='0'||v==='1')){
     S.same??={};S.same[p[0]]=picks.map(Number);save();render();tell('Both sets of choices revealed.');
   }
   return;
 }
 if(id==='ask-form'){
   const p=person(e.target.dataset.id),q=String(f.get('question')||'').trim().slice(0,180);
   if(S.mode==='ask'&&q&&p&&p[0]===active&&available().some(row=>row[0]===p[0])){
     S.qna??={};S.qna[p[0]]={q,a:scriptedAnswer(p,q)};save();render();tell('Scripted demo reply received.');
   }
   return;
 }
 if(id==='hello-form'){const hello=String(f.get('hello')||'').trim().slice(0,180);if(hello)decision(person(e.target.dataset.id),'like',hello);return;}
 if(id==='filters'){S.prefs={city:f.get('city'),intent:f.get('intent'),fresh:f.has('fresh'),tags:f.getAll('tags')};save();go('discover');tell('Preferences saved.');}
 if(id==='chat-form'&&openChat&&S.matches.includes(openChat)){const t=f.get('message').trim();if(!t)return;const p=person(openChat);const list=S.chat[p[0]]??=[];list.push({mine:true,t});if(list.length===1)list.push({mine:false,t:'That’s a good question! What would your version be? (Demo reply)'});S.chat[p[0]]=list;save();render();$('#chat-form input').focus();}
 if(id==='report-form'&&f.get('reason'))hide(e.target.dataset.id,f.get('reason'));
});
document.addEventListener('change',e=>{
 if(e.target.id!=='voice-topic'||S.mode!=='voice'||!VOICE_TOPICS.some(([id])=>id===e.target.value))return;
 releaseVoiceClip();voice.topic=e.target.value;render();tell('Question topic updated.');
});
if(typeof window!=='undefined')window.addEventListener?.('pagehide',clearVoice);
let swipeStart=null;
document.addEventListener('pointerdown',e=>{
 const card=e.target.closest('[data-swipe]');
 if(card&&e.isPrimary&&!e.target.closest('button,a,input,textarea'))swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId};
});
document.addEventListener('pointercancel',()=>{swipeStart=null;});
document.addEventListener('pointerup',e=>{
 const start=swipeStart;swipeStart=null;
 if(!start||page!=='discover'||e.pointerId!==start.id)return;
 const dx=e.clientX-start.x,dy=e.clientY-start.y;
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)decision(person(active),dx>0?'like':'pass');
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('[data-swipe]')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();decision(person(active),e.key==='ArrowLeft'?'pass':'like');}
});
render();

})();
