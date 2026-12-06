'use strict';
const P=[
 ['a','Aanya',27,'Delhi','Long-term','Active this week',['Coffee','Books','Hiking'],'A Sunday done right','A long walk, a tiny bookshop and a cappuccino I absolutely didn’t need.','#ec927e','#5d3742','#b56b4f',true],
 ['k','Kabir',30,'Delhi','Long-term','Active this week',['Coffee','Music','Cooking'],'My oddly specific skill','Making a three-course meal out of what’s left in the fridge.','#a6b6a6','#334c44','#b47759',true],
 ['m','Meera',28,'Bengaluru','Long-term','Active this week',['Books','Music','Coffee'],'Let’s make a plan','A used-book crawl, then trade what we found over filter coffee.','#a7a1cf','#49375e','#a1624e',true],
 ['i','Ishaan',29,'Mumbai','Taking it slow','Active this week',['Hiking','Cooking','Music'],'I get excited about','A train leaving before sunrise and a breakfast spot nobody has posted yet.','#dba47a','#6d4b54','#9a5b46',false],
 ['n','Naina',26,'Mumbai','Taking it slow','Not active this week',['Music','Coffee','Hiking'],'Ask me about','The playlist I made for a rainy Marine Drive walk.','#b4a5bb','#614a69','#bd7c5b',true],
 ['d','Dev',31,'Bengaluru','Long-term','Not active this week',['Cooking','Books','Hiking'],'One little joy','Taking the scenic route home when I have nowhere else to be.','#8db9b8','#354c64','#8a513e',false]
];
const clean=()=>({likes:[],passes:[],blocked:[],reports:[],matches:[],chat:{},prefs:{city:'Any city',intent:'Any intention',fresh:true,tags:[]}});
const key='meetcute.v1';let S=clean();try{const data=JSON.parse(localStorage.getItem(key));if(data)S={...S,...data,prefs:{...S.prefs,...data.prefs}}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{}};
const $=s=>document.querySelector(s), view=$('#view'), notice=$('#notice'), modal=$('#modal');
let page='discover',openChat=null,active=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person=id=>P.find(p=>p[0]===id);
const allowed=p=>(S.prefs.city==='Any city'||p[3]===S.prefs.city)&&(S.prefs.intent==='Any intention'||p[4]===S.prefs.intent)&&(!S.prefs.fresh||p[5]==='Active this week')&&S.prefs.tags.every(t=>p[6].includes(t));
function art(p){const [, , , , , , , , ,bg,dark,skin]=p; const shift=p[0]==='a'?0:22;return `<svg viewBox="0 0 460 235" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".18"/></pattern></defs><path fill="${bg}" d="M0 0h460v235H0z"/><path fill="url(#grid)" d="M0 0h460v235H0z"/><circle cx="320" cy="100" r="83" fill="#ffe5bd" opacity=".56"/><path d="M0 210Q130 98 213 235H0m460-15q-70-115-148 15h148" fill="${dark}" opacity=".25"/><g transform="translate(${shift},0)"><path d="M145 235q6-50 63-60h38q63 13 71 60" fill="${dark}"/><path d="M198 155h52l-4 26q-12 23-44 2z" fill="${skin}"/><path d="M176 106q-5-69 56-67 49 0 45 64l-7 47-22 23-55-4-19-28z" fill="#302233"/><path d="M193 101q5-21 23-29 4 15 43 20v31q-7 43-32 43-27 0-34-37z" fill="${skin}"/><path d="M207 109h4m27 0h4m-22 24q7 6 14 0" fill="none" stroke="#33202d" stroke-width="3.2" stroke-linecap="round"/><circle cx="195" cy="130" r="3" fill="#ffe3ad"/><circle cx="257" cy="129" r="3" fill="#ffe3ad"/></g><path d="M355 70v28m-14-14h28M112 148v20m-10-10h20" stroke="#fff0d7" stroke-width="2" stroke-linecap="round"/></svg>`;}
const top=(title,detail,action='')=>`<div class="top"><div><h2>${title}</h2><p>${detail}</p></div>${action}</div>`;
function render(){
 document.querySelectorAll('nav button').forEach(b=>{b.removeAttribute('aria-current');if(b.dataset.nav===page)b.setAttribute('aria-current','page')});
 if(page==='discover'){
   const queue=P.filter(p=>allowed(p)&&!S.likes.includes(p[0])&&!S.passes.includes(p[0])&&!S.blocked.includes(p[0]));
   const p=queue[0];active=p?.[0]??null;
   view.innerHTML=top('Discover',queue.length+' profiles fit your preferences','<button data-nav="settings">Filters</button>')+(p?`<article class="card"><div class="art">${art(p)}<span class="label">Illustrated demo profile</span></div><div class="profile"><div class="row"><h3>${p[1]}, ${p[2]}</h3><button class="more" data-act="safety" aria-label="Safety options for ${p[1]}">⋯</button></div><p class="small">${p[3]} · ${p[5]}</p><div class="chips"><span class="chip intent">${p[4]}</span>${p[6].map(t=>`<span class="chip">${t}</span>`).join('')}</div><div class="prompt"><small>${p[7]}</small><strong>${p[8]}</strong></div><div class="actions"><button data-act="pass">Pass</button><button class="primary" data-act="like">♡ Like this prompt</button></div></div></article>`:`<div class="panel"><h3>You’re all caught up.</h3><p class="hint">We won’t quietly loosen your preferences. Try different filters or revisit passed profiles.</p><button data-nav="settings">Edit filters</button> <button data-act="revisit">Revisit passes</button></div>`);
 }else if(page==='matches'){
   if(openChat&&!S.matches.includes(openChat))openChat=null;
   if(openChat){const p=person(openChat);active=p[0];view.innerHTML=top(p[1],'Simulated chat · no message leaves this browser','<button data-act="backmatches">All matches</button>')+`<div class="panel"><div class="row"><span class="small">Start with the prompt you liked.</span><button class="more" data-act="safety" aria-label="Chat safety options">⋯</button></div><div class="chatlog">${(S.chat[p[0]]||[]).map(x=>`<div class="bubble ${x.mine?'mine':''}">${esc(x.t)}</div>`).join('')||'<p class="hint">No messages yet.</p>'}</div><button data-act="starter">Use a starter</button><form class="composer" id="chat-form"><input name="message" maxlength="280" required placeholder="Write a message" aria-label="Message"><button class="primary">Send</button></form></div>`;}
   else view.innerHTML=top('Matches','Mutual likes only · simulated')+`<div class="panel stack">${S.matches.map(id=>`<button data-chat="${id}">${person(id)[1]} · Open chat</button>`).join('')||'<p class="hint">No matches yet. Like a prompt in Discover to try the flow.</p>'}</div>`;
 }else if(page==='settings'){
   const select=(n,opts)=>`<select name="${n}">${opts.map(o=>`<option${S.prefs[n]===o?' selected':''}>${o}</option>`).join('')}</select>`;
   view.innerHTML=top('Preferences','Every selected filter is required.')+`<form id="filters" class="panel"><label class="control">City${select('city',['Any city','Delhi','Bengaluru','Mumbai'])}</label><label class="control">Dating intention${select('intent',['Any intention','Long-term','Taking it slow'])}</label><fieldset><legend>Shared interests</legend>${['Books','Coffee','Cooking','Hiking','Music'].map(t=>`<label><input type="checkbox" name="tags" value="${t}" ${S.prefs.tags.includes(t)?'checked':''}>${t}</label>`).join('')}</fieldset><label class="check"><input type="checkbox" name="fresh" ${S.prefs.fresh?'checked':''}> Active this week only</label><div class="actions"><button type="button" data-act="reset">Reset demo</button><button class="primary">Save filters</button></div><button type="button" class="textbtn" data-nav="research">Read the research notes</button></form>`;
 }else view.innerHTML=top('What reviews told us','Qualitative review scan · India-first')+`<div class="panel"><p><b>Trust first.</b> Reviewers described suspicious profiles and harassment. We made block/report easy to find and never imply that an illustration is a verified person.</p><p><b>Respect preferences.</b> Reviewers requested useful location, interest and intent filters. In this demo all your selected filters are strict, and a dry feed stays honest.</p><p><b>Make conversation free.</b> Subscription frustrations and weak openers motivated free prompt likes, mutual chat and context-based starters.</p><p class="hint">Public reviews are anecdotes, not a representative survey or proof of any platform’s behavior.</p><p class="hint">Sources: <a href="https://apps.apple.com/in/app/tinder-dating-app-meet-date/id547702041?platform=iphone&amp;see-all=reviews">Tinder</a> · <a href="https://apps.apple.com/in/app/bumble-dating-app-chat-date/id930441707?platform=iphone&amp;see-all=reviews">Bumble</a> · <a href="https://apps.apple.com/in/app/hinge-dating-app-match-date/id595287172?platform=iphone&amp;see-all=reviews">Hinge</a> · <a href="https://apps.apple.com/in/app/aisle-indian-dating-app/id1001481078?platform=iphone&amp;see-all=reviews">Aisle</a>.</p><button data-nav="discover">Back to Discover</button></div>`;
}
function go(p){page=p;openChat=null;notice.textContent='';render();}
function tell(m){notice.textContent=m;}
function dialog(html){$('#dialog-body').innerHTML=html;if(!modal.open)modal.showModal();}
function hide(id,reported){if(!S.blocked.includes(id))S.blocked.push(id);if(reported)S.reports.push({id,reason:reported});S.matches=S.matches.filter(x=>x!==id);delete S.chat[id];save();modal.close();render();tell(reported?'Demo report saved locally. Profile hidden.':'Profile blocked on this device.');}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-nav],[data-act],[data-chat]');if(!b)return;e.preventDefault();const {nav,act,chat}=b.dataset;
 if(nav)return go(nav);if(chat){openChat=chat;render();return}
 const p=person(active);
 if(act==='pass'&&p){S.passes.push(p[0]);save();render();tell('Profile passed.');}
 if(act==='like'&&p){S.likes.push(p[0]);if(p[12]){S.matches.push(p[0]);dialog(`<h2>It’s a demo match!</h2><p>You and ${p[1]} liked each other. Open your chat to try a prompt-based opener.</p><div class="stack"><button class="primary" data-act="matchchat" data-id="${p[0]}">Open chat</button></div>`);}save();render();tell(p[12]?'Mutual demo match.':'Like saved. No mutual match yet.');}
 if(act==='matchchat'){modal.close();page='matches';openChat=b.dataset.id;render();}
 if(act==='backmatches'){openChat=null;render();}
 if(act==='revisit'){S.passes=[];save();render();tell('Passed profiles are available again.');}
 if(act==='starter'&&p){const field=$('#chat-form input');field.value='I liked your prompt about “'+p[7].toLowerCase()+'”. What got you into that?';field.focus();}
 if(act==='safety'&&p)dialog(`<h2>Safety options</h2><p>Blocking immediately hides ${p[1]} and removes their demo chat. A demo report stays on this device.</p><div class="stack"><button data-act="block" data-id="${p[0]}">Block profile</button><button data-act="report" data-id="${p[0]}">Report profile</button></div>`);
 if(act==='block')hide(b.dataset.id,false);
 if(act==='report')dialog(`<h2>Report profile</h2><p>This is a demo; nothing is sent to a moderation team.</p><form id="report-form" data-id="${b.dataset.id}"><label class="control">Reason<select name="reason" required><option value="">Choose a reason</option><option>Suspicious profile</option><option>Harassment</option><option>Other</option></select></label><button class="primary">Save report and hide</button></form>`);
 if(act==='reset')dialog('<h2>Reset your demo?</h2><p>This clears your local chats, likes, reports and filters.</p><div class="stack"><button class="primary" data-act="confirmreset">Clear demo data</button></div>');
 if(act==='confirmreset'){S=clean();save();modal.close();go('discover');tell('Demo data reset.');}
});
document.addEventListener('submit',e=>{
 const id=e.target.id;if(!['filters','chat-form','report-form'].includes(id))return;e.preventDefault();const f=new FormData(e.target);
 if(id==='filters'){S.prefs={city:f.get('city'),intent:f.get('intent'),fresh:f.has('fresh'),tags:f.getAll('tags')};save();go('discover');tell('Preferences saved.');}
 if(id==='chat-form'&&openChat&&S.matches.includes(openChat)){const t=f.get('message').trim();if(!t)return;const p=person(openChat);const list=S.chat[p[0]]??=[];list.push({mine:true,t});if(list.length===1)list.push({mine:false,t:'That’s a good question! What would your version be? (Demo reply)'});S.chat[p[0]]=list;save();render();$('#chat-form input').focus();}
 if(id==='report-form'&&f.get('reason'))hide(e.target.dataset.id,f.get('reason'));
});
render();
