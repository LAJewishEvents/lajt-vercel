(function(){let selected=null;window.v89Invite=function(id){selected=(allEvents||[]).find(e=>String(e.id)===String(id));if(!selected){showToast('Event unavailable');return;}let d=document.getElementById('v89InviteDialog');if(!d){d=document.createElement('dialog');d.id='v89InviteDialog';d.innerHTML='<h2>Who’s coming with you?</h2><p id="v89InviteTitle"></p><button data-choice="friends">Invite LAJT friends<small>Send an in-app event invitation.</small></button><button data-choice="wa">Invite via WhatsApp<small>Friends don’t need an LAJT account yet.</small></button><button data-choice="copy">Copy event invitation link</button><button data-choice="close">Close</button>';document.body.appendChild(d);d.addEventListener('click',async function(e){const b=e.target.closest('[data-choice]');if(!b)return;const event=selected;if(!event)return;const choice=b.dataset.choice;d.close();if(choice==='friends'){openSendToFriend(String(event.id));}else if(choice==='wa'){lajt7231Compose(event);}else if(choice==='copy'){const link=createEventInviteLink(event.id);try{await navigator.clipboard.writeText(link);showToast('Invite link copied');}catch(_){window.prompt('Copy event invitation link',link);}}});}d.querySelector('p').textContent='Make it a plan. Invite someone to '+lajtDisplayTitle(selected.title||'this event')+'.';if(!d.open)d.showModal();};})();
;
(()=>{const c=document.getElementById('v102-film'),im=document.getElementById('v102-source');if(!c||!im)return;const g=c.getContext('2d'),host=c.closest('.lajt7310-film'),title=document.getElementById('v102-title'),kick=document.getElementById('v102-kicker'),bar=document.getElementById('v102-progress');if(!g)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const W=960,H=480, mw=840,mh=472;const mesh=document.createElement('canvas');mesh.width=mw;mesh.height=mh;const m=mesh.getContext('2d');const src=document.createElement('canvas');src.width=mw;src.height=mh;const q=src.getContext('2d');let ready=false,elapsed=0,last=0,drawn=0;const zones=[[.12,.36,.10,.18,1],[.25,.39,.08,.16,2],[.36,.32,.08,.15,3],[.60,.35,.09,.16,4],[.80,.39,.08,.16,5],[.94,.37,.10,.17,6],[.41,.57,.10,.10,7],[.51,.56,.09,.10,8],[.62,.61,.10,.10,9]];function init(){if(!im.naturalWidth)return;q.drawImage(im,0,0,mw,mh);ready=true;}if(im.complete)init();else im.addEventListener('load',init,{once:true});const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};function deform(t){const toast=smooth((t-6.7)/1.1)*(1-smooth((t-9.4)/1.3));m.clearRect(0,0,mw,mh);m.drawImage(src,0,0);for(let j=0;j<zones.length;j++){const [x,y,rx,ry,p]=zones[j];const dx=Math.sin(t*1.8+p)*2.1,dy=Math.sin(t*2.1+p)*1.6-(j>=6?toast*7:0);m.save();m.translate(x*mw,y*mh);m.scale(rx*mw,ry*mh);m.beginPath();m.ellipse(0,0,1,1,0,0,Math.PI*2);m.clip();m.scale(1/(rx*mw),1/(ry*mh));m.translate(-x*mw,-y*mh);m.globalAlpha=.72;m.drawImage(src,dx,dy);m.restore();}}function shot(x,y,w,h,dx,dy,dw,dh){g.drawImage(mesh,x*mw,y*mh,w*mw,h*mh,dx,dy,dw,dh)}function wide(t,z){let w=1/z,h=w*W/H*0.0+w*.89;shot((1-w)/2,(1-h)*.43,w,h,0,0,W,H)}function render(t){deform(t);g.clearRect(0,0,W,H);let i=t<3.3?0:t<6.7?1:t<10.3?2:3;let u=[t/3.3,(t-3.3)/3.4,(t-6.7)/3.6,(t-10.3)/4.7][i];if(i===0)wide(t,1+.10*smooth(u));if(i===1){let z=.34-.025*u;shot(.17+.012*u,.16,z,z*1.78,0,0,478,H);shot(.56-.008*u,.16,z,z*1.78,482,0,478,H);g.fillStyle='#d7b77c';g.fillRect(478,0,4,H)}if(i===2){let z=.59-.05*u;shot(.24+.025*u,.34,z,z*.89,0,0,W,H)}if(i===3)wide(t,1.13-.13*smooth(u));let fade=Math.max(0,1-Math.min(u,1-u)*18)*.42;g.fillStyle=`rgba(12,20,32,${fade})`;g.fillRect(0,0,W,H);const glow=g.createRadialGradient(W*.60,H*.67,2,W*.60,H*.67,85);glow.addColorStop(0,`rgba(255,184,76,${.11+.035*Math.sin(t*12)})`);glow.addColorStop(1,'rgba(255,184,76,0)');g.fillStyle=glow;g.fillRect(0,0,W,H);kick.textContent=['LOS ANGELES · FRIDAY NIGHT','REAL CONNECTION','L’CHAIM','LA JEWISH TONIGHT'][i];title.textContent=['Find your people.','From strangers to friends.','Make memories together.','There’s a seat for you.'][i];bar.style.width=(t/15*100)+'%';}function frame(now){requestAnimationFrame(frame);const dt=last?Math.min(now-last,80):0;last=now;if(!ready)return;if(reduced.matches){if(!drawn){render(12);drawn=now}return}if(document.hidden||host?.classList.contains('is-paused')||!c.getClientRects().length)return;elapsed+=dt;if(now-drawn<33)return;drawn=now;render(elapsed/1000%15)}requestAnimationFrame(frame)})();
;
document.addEventListener('click',event=>{
 if(event.target.closest('.bottom .tab,#feedPageTabs .feed-page-tab,[data-jump="calendar"]')){
   window.scrollTo({top:0,behavior:'instant'});
 }
});
;
(()=>{
'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q)), disc=window.v117Discovery, root=$('#discovery26');
if(!root||!disc)return;
const h=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const me=()=>currentProfile?.synced?String(currentProfile.id):'', pals=()=>me()?getAcceptedFriendProfilesForCurrentProfile().filter(p=>p&&!p.is_mock&&!/^(mock|demo|seed)[_-]/i.test(p.id)):[], friends=e=>me()?getFriendGoingProfilesForEvent(e.id).filter(p=>!p.is_mock):[];
const title=e=>lajtDisplayTitle(e.title||'Community event'), hood=e=>e.neighborhood||e.region||e.location||'Los Angeles', first=p=>String(p?.name||'Friend').split(' ')[0], when=e=>new Date(e.start_time).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles'}), find=id=>[...allEvents,...(tonightEventsCache||[]),...(thisWeekEventsCache||[])].find(e=>String(e.id)===String(id)), going=e=>!!(userRsvpEventIds.has(String(e.id))||eventActionState(e.id).going);
const paths={share:'M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',save:'M6 3h12v18l-6-4-6 4Z',add:'M12 5v14M5 12h14',check:'M4 12l5 5L20 6',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',heart:'M12 21 3 12C-2 4 7 0 12 6c5-6 14-2 9 6Z',right:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18'};
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,t,id='',cl='')=>'<button type="button" class="'+cl+'" data-v="'+a+'" data-key="'+h(id)+'">'+t+'</button>';
const face=p=>'<i class="face117">'+h(first(p).charAt(0))+(/^https:\/\/|^data:image\/(png|jpeg|webp)/i.test(p.photo_url||'')?'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+h(p.photo_url)+'" onerror="this.remove()">':'')+'</i>';
const box=(tag,id,parent,at='beforeend')=>{parent.insertAdjacentHTML(at,'<'+tag+' class="p117" id="'+id+'"></'+tag+'>');return $('#'+id)};
const inject=(e,s)=>{if(e&&e._content!==s){e.innerHTML=s;e._content=s}};
box('section','picks3',$('#homeNetworkFriendSearch'),'afterend');const top=box('section','start117',root,'afterbegin'), highlights=box('section','high117',$('.d26hero',root),'afterend'), after=box('section','after117',$('.d26results',root),'beforebegin');
root.append($('#v77Pulse'));
const sheet=box('dialog','sheet117',document.body);sheet.setAttribute('aria-labelledby','heading117');
let mode='',owner='',remote=null,working=false,profileTab='overview',events=[],loaded=!!allEvents.length,request=0;
const read=k=>{try{return localStorage.getItem('p117'+k)}catch{}}, write=(k,v)=>{try{localStorage.setItem('p117'+k,v)}catch{}};
const night=v=>{document.documentElement.classList.toggle('night117',v);write('night',v?'yes':'no')};
night(read('night')==='yes');
function display(name,body){sequence++;
 sheet.innerHTML='<header><h2 id="heading117">'+h(name)+'</h2>'+btn('close',icon('close'))+'</header><div id="content117">'+body+'</div><p role="status" id="status117"></p>';
 $('[data-v=close]',sheet).ariaLabel='Close';if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function notify(t){if(sheet.open)$('#status117').textContent=t;else showToast(t)}
function login(){display('Join LA Jewish Tonight','<p>Save plans, find friends and invite them along. You can browse events without signing in.</p>'+btn('signin','Continue with Google','','primary')+btn('close','Keep browsing'))}
const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function stamp(t){const [y,m,d]=['year','month','day'].map(k=>+day.formatToParts(new Date(t)).find(x=>x.type===k).value);return Date.UTC(y,m-1,d)/86400000}
const offset=e=>stamp(e.start_time)-stamp(Date.now()), weekend=e=>{const n=offset(e),d=new Date(stamp(Date.now())*86400000).getUTCDay();return n>=Math.max(0,(7-d)%7-2)&&n<=(7-d)%7};
function accept(e){return mode==='Friends'?friends(e).length>0:mode==='Tonight'?offset(e)===0:mode==='Tomorrow'?offset(e)===1:mode==='Weekend'?weekend(e):mode==='Shabbat'?/shabbat|shabbos|friday night/i.test([title(e),e.category,e.description].join(' ')):true}
function social(e){
 const f=friends(e), s=eventActionState(e.id),g=going(e),n=Number(countsByEvent[String(e.id)]?.rsvps||0);
 const who=f.length?f.slice(0,3).map(face).join('')+'<span>'+h(first(f[0]))+(f.length>1?' + '+(f.length-1):'')+' going</span>':n?h(n)+' going':'';
 return '<div class="p117 social117">'+(who?'<div class="going117">'+who+'</div>':'')+'<div class="acts117">'+btn('going',icon(g?'check':'add')+(g?'Going':'I’m going'),e.id,g?'confirmed':'primary')+btn('save',icon('save')+(s.saved?'Saved':'Save'),e.id,s.saved?'selected':'')+btn('invite',icon('share')+'Invite',e.id)+'</div></div>'
}
function row(e,sub='',a='event'){
 return '<button class="row117" data-v="'+a+'" data-key="'+h(e.id)+'">'+mini(e)+'<span><small>'+h(sub||when(e))+'</small><b>'+h(title(e))+'</b><em>'+h(sub?when(e):hood(e))+'</em></span>'+icon('right')+'</button>'
}
function mini(e){return '<span class="img117">'+renderEventImageTag(e,'pic117','','','',true)+'</span>'}
function suggestions(a){
 const pref=String(currentProfile?.neighborhood||'').trim().toLowerCase(),keywords=new Set();
 for(const e of a){const s=eventActionState(e.id);if(s.saved||s.liked||going(e))for(const w of title(e).toLowerCase().match(/[a-z]{4,}/g)||[])if(!['with','jewish','from','angeles','your'].includes(w))keywords.add(w)}
 return a.filter(e=>!going(e)&&!eventActionState(e.id).saved).map(e=>{
 const near=pref&&pref!=='los angeles'&&[hood(e),e.location].join(' ').toLowerCase().includes(pref);
 const common=(title(e).toLowerCase().match(/[a-z]{4,}/g)||[]).some(w=>keywords.has(w));
 return {e,score:(near?3:0)+(common?2:0)+Math.min(friends(e).length,3),why:near?'Near your neighborhood':common?'Similar to your plans':'Friends going'}
 }).filter(x=>x.score).sort((x,y)=>y.score-x.score).slice(0,4)
}
function posts(p){return (remote?.posts||[]).filter(x=>x.uid===String(p.id)&&events.some(e=>String(e.id)===x.eid))}
function plans(p){return events.filter(e=>friends(e).some(x=>String(x.id)===String(p.id)))}
function ring(p,list){return list.some(going)?'Together':posts(p).length?'Shared':list.some(e=>offset(e)===0)?'Tonight':list.length?'Upcoming':'Friends'}
function paint(a,st){
 events=a;const signed=!!me();root.classList.toggle('member117',signed);
 const byFriend=new Map();
 for(const e of a)for(const p of friends(e)){if(!byFriend.has(p.id))byFriend.set(p.id,[]);byFriend.get(p.id).push(e)}
 const people=pals().map(p=>({p,r:ring(p,byFriend.get(p.id)||[])})).sort((a,b)=>Number(a.r==='Friends')-Number(b.r==='Friends'));
 const strip=people.map(({p,r})=>btn('pal','<i class="ring117 '+r+'">'+face(p)+'</i><b>'+h(first(p))+'</b><small>'+r+'</small>',p.id)).join('');
 const circle=btn('network','<i class="ring117 add117">'+icon('add')+'</i><b>Find friends</b>','','circle117');
 inject(document.getElementById('friends122'),(signed?(strip?'<div class="strip117">'+strip+'</div>':''):'<div class="join117"><b>Make plans with friends</b>'+btn('signin','Continue with Google')+'</div>'));
 inject(top,'<div class="quick117">'+['All','Friends','Tonight','Tomorrow','Weekend','Shabbat'].map(x=>btn('quick',x,x,(mode||(!st.cat&&st.date==='all'?'All':''))===x?'primary':'')).join('')+'</div>');
 const filters=!!(mode||st.q||st.cat||st.area||st.date!=='all');
 root.classList.toggle('filter117',filters);
 const shared=people.flatMap(({p})=>posts(p).map(x=>({...x,p}))).sort((a,b)=>b.posted.localeCompare(a.posted)).slice(0,3);
 const rec=signed?suggestions(a).filter(x=>!shared.some(y=>y.eid===String(x.e.id))).slice(0,2):[];
 const empty=!loaded?'<div class="skel117" role="status">Loading events…</div>':'<div class="empty117">No events loaded. '+btn('retry','Refresh events')+'</div>';
 inject(document.getElementById('picks3'),filters?'':(shared.length?'<h2>Friends shared</h2>'+shared.map(x=>row(find(x.eid),first(x.p)+' shared')).join(''):'')+(rec.length?'<h2>For you</h2>'+rec.map(x=>row(x.e,x.why)).join(''):''));
 inject(highlights,a.length?'':empty);
 for(const [key,label] of [['prev','Previous events'],['next','Next events']]){const b=$('[data-v='+key+']',highlights);if(b)b.ariaLabel=label}
 inject(after,'');
 for(const chip of $$('.quick117 button',top))chip.setAttribute('aria-pressed',String(chip.classList.contains('primary')));
 for(const tab of $$('#tabs117 nav button'))tab.setAttribute('aria-pressed',String(tab.classList.contains('primary')));
}
window.L117={paint,social,login,accept,label:()=>mode==='Friends'?'Friends going':mode==='Weekend'?'This weekend':mode,clear(){mode=''}};
let sequence=0;
async function copy(text){try{await navigator.clipboard.writeText(text);notify('Copied')}catch{window.prompt('Copy this text',text)}}
function invite(e){
 
 display('Invite friends','<b>'+h(title(e))+'</b><p>'+h(when(e))+' · '+h(hood(e))+'</p><label>Personal message<textarea id="note117" maxlength="400">'+h((me()?first(currentProfile)+' invited you to ':'Join me at ')+title(e)+'! '+(going(e)?'I’m going. ':'')+'Want to go together?')+'</textarea></label>'+btn('wa','Share on WhatsApp',e.id,'primary')+btn('copy','Copy public event link',e.id)+btn('story','Create Story graphic',e.id)+btn('internal','Invite on LAJT',e.id)+(me()?'<label class="opt117"><input id="connect117" type="checkbox"> Include a personal friend invitation in WhatsApp</label><small>Anyone with the link could accept it. Share only with someone you know.</small>'+ (remote?btn('post',isPosted(e)?'Remove from friends’ feed':'Share to friends’ feed for 7 days',e.id):''):''));
}
function isPosted(e){return remote?.posts.some(x=>x.uid===me()&&x.eid===String(e.id))}
async function whatsapp(e,b){
 const msg=$('#note117').value,link=new URL(createEventInviteLink(e.id)),seq=sequence,id=me(),opt=$('#connect117')?.checked;
 b.disabled=true;notify('Preparing invitation…');
 try{
 if(id){try{const c=await ensureSupabaseClient();const r=await c.rpc('lajt_create_event_share_v7233',{p_event_id:String(e.id)});if(!r.error&&typeof r.data==='string'&&/^[a-zA-Z0-9_-]{12,256}$/.test(r.data))link.searchParams.set('event_token',r.data)}catch{}}
 if(opt){const token=await createPersonalInviteCode();if(!token){notify('Couldn’t create a friend link. Retry or uncheck the invitation option.');return}link.searchParams.set('invite',token)}
 if(!sheet.open||seq!==sequence||id!==me())return;
 const text=[msg,when(e)+' PT',hood(e),'View on LA Jewish Tonight',link.href].join('\n');
 const url='https://wa.me/?text='+encodeURIComponent(text);
 sheet.close();location.href=url;
 }finally{b.disabled=false}
}
function agenda(){
 const a=events.filter(e=>going(e)||savedEventIds.has(String(e.id))||eventActionState(e.id).saved||eventActionState(e.id).liked);
 display('Share my agenda','<p>Pick up to eight events. Anyone with the link can see the selection. Saved status, friends and other plans stay private.</p>'+ (a.length?'<div id="choices117">'+a.map(e=>'<label class="opt117"><input type="checkbox" value="'+h(e.id)+'"><span>'+h(title(e))+'<br><small>'+h(when(e))+'</small></span></label>').join('')+'</div>'+btn('agendaLink','Copy selected plans','','primary')+btn('agendaWA','Share selection on WhatsApp'):'<p>Save an event or tap I’m going to create a shareable agenda.</p>'+btn('browse','Browse events')))
}
function sharePlans(wa){
 const ids=$$('#choices117 input:checked').map(b=>b.value);
 if(!ids.length||ids.length>8)return notify('Choose one to eight events.');
 const u=new URL('https://lajewishtonight.com/');ids.forEach(id=>u.searchParams.append('plans',id));
 const text='Want to join me?\n'+ids.map(id=>title(find(id))+' · '+when(find(id))).join('\n')+'\n'+u.href;
 if(wa)location.href='https://wa.me/?text='+encodeURIComponent(text);else copy(u.href)
}
const query=new URL(location.href).searchParams;
let pendingPlans=query.getAll('plans').slice(0,8);
function preview(){if(!pendingPlans.length||!events.length||sheet.open)return;const found=events.filter(e=>pendingPlans.includes(String(e.id)));pendingPlans=[];display('Plans shared with you','<p>Open an event to see details. Registration may be required.</p>'+(found.map(e=>row(e)).join('')||'<p>These plans are no longer available.</p>')+btn('browse','Explore LA'))}
async function story(e){
 display('Story preview','<canvas id="story117" width="1080" height="1920" aria-label="Event poster"></canvas><p>Download the image for Stories. Add the public event URL using a link sticker.</p>'+btn('copy','Copy sticker link',e.id));
 const c=$('#story117'),ctx=c.getContext('2d');
 ctx.fillStyle='#102f31';ctx.fillRect(0,0,1080,1920);
 const sky=new Image();sky.src=getComputedStyle(document.documentElement).getPropertyValue('--sky116').trim().slice(4,-1).replace(/["']/g,'');
 try{await sky.decode();ctx.drawImage(sky,-1200,0,2280,741)}catch{}
 const gradient=ctx.createLinearGradient(0,490,0,745);gradient.addColorStop(0,'#102f3100');gradient.addColorStop(1,'#102f31');ctx.fillStyle=gradient;ctx.fillRect(0,490,1080,260);
 ctx.fillStyle='#ffdfad';ctx.font='bold 40px sans-serif';ctx.fillText('LA  /  JEWISH TONIGHT',84,794);
 function lines(str,y,size,max,font,color){
 ctx.fillStyle=color;ctx.font=font.replace('SIZE',size+'px');let line='',i=0;
 for(const w of String(str).split(/\s+/)){
 if(ctx.measureText(line+' '+w).width>910&&line){if(i===max-1){line+='…';break}ctx.fillText(line,84,y,910);line='';y+=size*1.14;i++}
 line+=(line?' ':'')+w
 }ctx.fillText(line,84,y,910);return y
 }
 const end=lines(title(e),939,88,4,'400 SIZE "Harbor Serif",Georgia','#fff');
 lines(when(e)+' PT',end+114,48,1,'bold SIZE sans-serif','#ffdfad');
 lines(hood(e),end+185,44,2,'SIZE sans-serif','#dce7ff');
 ctx.fillStyle='#fff';ctx.font='bold 43px sans-serif';ctx.fillText('lajewishtonight.com',84,1650);
 if(!c.isConnected)return;
 c.toBlob(blob=>{if(!blob||!c.isConnected)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='LAJT-Story.png';link.className='primary';link.textContent='Download PNG';c.after(link);setTimeout(()=>URL.revokeObjectURL(url),180000)},'image/png')
}
function pal(id){
 const p=pals().find(x=>String(x.id)===id);if(!p)return notify('Friend unavailable');
 const list=plans(p),news=posts(p),mut=remote?.mutual?.[id];
 display(p.name||'Friend',face(p)+'<p>'+h(p.neighborhood||p.city||'Los Angeles')+(mut?' · '+mut+' visible mutual friend'+(mut===1?'':'s'):'')+'</p>'+btn('message','Message',id,'primary')+btn('person','View profile',id)+(news.length?'<h3>Shared recently</h3>'+news.map(x=>row(find(x.eid))).join(''):'')+'<h3>Upcoming plans</h3>'+(list.map(e=>row(e,going(e)?'Going together':'')).join('')||'<p>No visible plans yet.</p>')+'<small>Gold · Together &nbsp; Purple · Shared &nbsp; Green · Tonight &nbsp; Blue · Upcoming &nbsp; Gray · No visible activity</small>')
}
async function rpc(op='read',val=''){
 if(!me()||working)return false;
 const id=me(),seq=++request;working=true;
 try{
 const c=await ensureSupabaseClient(),session=await c.auth.getSession();
 if(session.data?.session?.user?.id!==id)throw Error();
 const {data,error}=await c.rpc('lajt_social117',{op,val});
 if(error||!data||!Array.isArray(data.posts))throw Error();
 if(seq!==request||me()!==id)return false;
 remote=data;disc.render();profile();return true
 }catch{if(op!=='read')notify('Couldn’t confirm the change. Please retry.');return false}finally{working=false}
}
async function privacy(love=false){
 if(!me())return login();
 if(!remote){
 display(love?'Secret Admirer':'Privacy','<p>Checking availability…</p>');
 const seq=sequence;await rpc();if(!sheet.open||seq!==sequence)return;
 if(!remote)return display(love?'Secret Admirer':'Privacy','<p>Private social features are unavailable right now. No changes were saved.</p>'+btn(love?'love':'privacy','Try again'))
 }
 const r=remote;
 if(!love)return display('Sharing and privacy','<p>Allow your confirmed friends to count you as a mutual friend. Only a total is shown.</p>'+btn('pref',r.counts?'Mutual counts on · Turn off':'Turn on mutual counts',r.counts?'counts-off':'counts-on')+'<h3>My shared posts</h3><p>Visible to friends for seven days. Removing a post does not change your RSVP or revoke links already sent.</p>'+ (r.posts.filter(x=>x.uid===me()).map(x=>btn('post','Remove · '+h(find(x.eid)?title(find(x.eid)):'Past event'),x.eid)).join('')||'<small>No active posts</small>')+btn('love','Secret Admirer'));
 const list=pals().filter(p=>r.eligible.includes(String(p.id)));
 display('Secret Admirer',r.admirer?'<p>Choose up to three participating friends. Only mutual picks are revealed. Leaving clears your selections and matches.</p>'+ (list.map(p=>{const id=String(p.id);return '<div class="match117">'+face(p)+'<b>'+h(p.name)+'</b>'+(r.matches.includes(id)?btn('message','Match · Chat',id,'confirmed'):'')+btn('pick',r.mine.includes(id)?'Undo':'Choose',id)+'</div>'}).join('')||'<p>No participating friends yet.</p>')+r.mine.filter(id=>!list.some(p=>p.id===id)).map(id=>btn('pick','Remove unavailable selection',id)).join('')+btn('pref','Leave Secret Admirer','leave'):'<p>For adults 18+ only. Participating friends can see you’ve joined. Your choices stay hidden from other members unless you both choose each other. Picks are stored on LAJT until withdrawn or you leave.</p>'+btn('pref','I’m 18+ and want to join','join','primary'))
}
const dash=$('#profileDashboard'),tabs=box('div','tabs117',dash,'beforebegin');
const cal=box('div','plan117',$('#planView .a44-header'),'afterend');cal.innerHTML=btn('agenda',icon('share')+' Share my agenda');
const nav=box('div','tools117',$('#profileView .top'),'afterend');nav.innerHTML=btn('night',icon('moon')+' Appearance');
const tools=box('div','settings117',dash,'afterend');
const search=$('#searchInput');
let searchDelay;
search.addEventListener('input',()=>{clearTimeout(searchDelay);searchDelay=setTimeout(()=>{if($('#feedSection').classList.contains('active'))disc.search(search.value.trim())},230)});
const focusSearch=()=>{search.focus();search.select()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!sheet.open&&search.offsetWidth){e.preventDefault();focusSearch()}});
function profile(){
 const signed=!!me(),shown=signed&&!dash.classList.contains('hidden');
 tabs.hidden=!shown;tools.hidden=!shown||profileTab!=='settings';nav.hidden=shown;
 $('#profileView').classList.toggle('signed117',signed);
 if(!shown)return;
 const n=pals().length, orgs=typeof profileOrganizationSubscriptions!=='undefined'?profileOrganizationSubscriptions.size:0;
 inject(tabs,'<div class="stats117">'+[['Friends',n],['Plans',events.filter(going).length],['Following',orgs]].map(([k,v])=>'<span><b>'+Number(v||0)+'</b>'+k+'</span>').join('')+'</div><nav aria-label="Profile sections">'+['overview','friends','activity','settings'].map(t=>btn('tab',t,t,profileTab===t?'primary':'')).join('')+'</nav>');
 inject(tools,btn('edit','Edit profile')+btn('privacy','Sharing and privacy')+btn('alerts','Notifications')+btn('night',icon('moon')+' Appearance'));
 for(const item of dash.children){
 const t=item.matches('#profileGoogleStatusCard,#profileEventbriteCard')?'settings':item.matches('#profileFriendsCircleCard,#profilePendingRequestsCard,.lajt-native-discovery-card,.connections-card')?'friends':item.matches('.dashboard-section,.lajt-profile-social-context')?'activity':'overview';
 if(item.dataset.section!==t)item.dataset.section=t;
 }
 if(dash.dataset.page!==profileTab)dash.dataset.page=profileTab;
 const ids=new Set(pals().map(p=>String(p.id)));
 for(const el of $$('[data-person117],[data-pal117]',dash)){
 const id=el.dataset.person117||el.dataset.pal117;
 if(el.dataset.person117)el.classList.toggle('hide117',ids.has(id));
 const n=remote?.mutual?.[id],old=$('.mut117',el);
 if(n&&!old)el.insertAdjacentHTML('beforeend','<small class="mut117">'+Number(n)+' mutual</small>');
 if(!n&&old)old.remove()
 }
}
const originalPerson=window.lajtOpenPersonCard;
if(originalPerson)window.lajtOpenPersonCard=function(ev,id,context){
 const result=originalPerson.apply(this,arguments);
 const m=remote?.mutual?.[String(id)],wrap=$('#lajtPersonSheetBody');if(wrap&&m&&!$('.mut117',wrap))wrap.insertAdjacentHTML('afterbegin','<p class="mut117">'+Number(m)+' visible mutual friends</p>');
 return result
};
const detail=box('div','detail117',$('#eventModalSheet'));
function footer(e){
 if(!e)return;
 inject(detail,'<div class="acts117">'+btn('going',icon(going(e)?'check':'add')+(going(e)?'Going':'I’m going'),e.id,going(e)?'confirmed':'primary')+btn('save',eventActionState(e.id).saved?'Saved':'Save',e.id)+btn('invite',icon('share')+'Invite',e.id)+'</div><small>LAJT plans only · Register separately with the organizer.</small>')
}
const oldOpen=openEventModal;window.openEventModal=openEventModal=function(id){const r=oldOpen.apply(this,arguments);footer(find(id));$('#eventModalSheet').scrollTop=0;return r};
function swipe(el,close){
 let start=null;
 el.addEventListener('touchstart',ev=>{const t=ev.touches[0];start=el.scrollTop<2&&ev.touches.length===1?[t.clientX,t.clientY]:null},{passive:true});
 el.addEventListener('touchend',ev=>{const t=ev.changedTouches[0];if(start&&t.clientY-start[1]>95&&Math.abs(t.clientX-start[0])<55&&el.scrollTop<2)close();start=null},{passive:true})
}
swipe(sheet,()=>sheet.close());swipe($('#eventModalSheet'),()=>closeEventModal());
const inflight=new Set();
async function action(a,id,b){
 const e=find(id);
 if(a==='close')return sheet.close();
 if(a==='signin'){sheet.close();return signInWithGoogleProfile()}
 if(a==='friendInvite')return window.addFriendViaWhatsapp();
 if(a==='network'){sheet.close();showFeedView();setFeedSubTab('agenda');$('#homeNetworkFriendSearchInput')?.focus();return}
 if(a==='browse'){sheet.close();showFeedView();setFeedSubTab('feed');return}
 if(a==='retry'){loaded=false;disc.render();try{await loadEvents()}finally{loaded=true;disc.render()}return}
 if(a==='quick'||a==='reset'){clearTimeout(searchDelay);mode=id==='All'?'':id;search.value='';disc.reset();const bar=top.querySelector('.quick117'),active=bar.querySelector('.primary');if(active)bar.scrollLeft=active.offsetLeft-bar.offsetLeft-(bar.clientWidth-active.offsetWidth)/2;return}
 if(a==='prev'||a==='next'){const rail=$('.rail117');rail.scrollBy({left:(a==='next'?1:-1)*(rail.firstElementChild.offsetWidth+14),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});return}
 if(a==='event'){sheet.close();return openEventModal(id)}
 if(a==='night'){night(!document.documentElement.classList.contains('night117'));return notify(document.documentElement.classList.contains('night117')?'Midnight mode':'Light mode')}
 if(a==='tab'){profileTab=id;profile();return}
 if(a==='edit'){openProfileEditor();profile();$('#profileFormWrap').scrollIntoView({block:'center'});return}
 if(a==='alerts')return handleNotificationBellClick({stopPropagation(){},preventDefault(){}});
 if(a==='agenda')return agenda();
 if(a==='agendaLink'||a==='agendaWA')return sharePlans(a==='agendaWA');
 if(a==='pal')return pal(id);
 if(a==='message'||a==='person'){sheet.close();return a==='message'?openChatWithProfile(id):window.lajtOpenPersonCard(null,id,'Friend')}
 if(a==='privacy'||a==='love')return privacy(a==='love');
 if(a==='pref'||a==='pick'||a==='post'){
 const op=a==='pref'?id:a==='post'?(remote.posts.some(x=>x.uid===me()&&x.eid===id)?'remove':'post'):remote.mine.includes(id)?'undo':'pick';
 if(working)return notify('Please wait for the current update.');
 b.disabled=true;
 try{if(await rpc(op,a==='pref'?'':id)){
 if(a==='post'&&$('#note117')){b.textContent=op==='post'?'Remove from friends’ feed':'Share to friends’ feed for 7 days';return notify(op==='post'?'Shared with friends':'Post removed')}
 if(sheet.open)await privacy(['pick','undo','join','leave'].includes(op))
 }}finally{b.disabled=false}return
 }
 if(!e)return notify('Event unavailable');
 if(a==='invite')return invite(e);
 if(a==='story')return story(e);
 if(a==='wa')return whatsapp(e,b);
 if(a==='internal'){sheet.close();closeEventModal();return me()?openSendToFriend(id):login()}
 if(a==='copy')return copy(createEventInviteLink(id));
 if(a==='save'||a==='going'){
 if(!me())return login();if(inflight.has(id))return;
 inflight.add(id);b.disabled=true;
 try{if(a==='save')await handleSaveEvent(id,b);else await handleGoing(id,b)}
 finally{b.disabled=false;inflight.delete(id);disc.render();profile();if(String(currentModalEventId)===id&&$('#eventModalOverlay').style.display==='flex'){const y=$('#eventModalSheet').scrollTop;openEventModal(id);$('#eventModalSheet').scrollTop=y}}
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-v]');
 if(!b||!b.closest('.p117'))return;
 ev.preventDefault();ev.stopPropagation();action(b.dataset.v,b.dataset.key||'',b).catch(err=>{console.warn(err);notify('Couldn’t complete that action. Please retry.')})
},true);
document.addEventListener('click',ev=>{
 const share=ev.target.closest('#eventModalContent a[aria-label*="WhatsApp"]');
 if(share){ev.preventDefault();ev.stopImmediatePropagation();const e=find(currentModalEventId);if(e)invite(e)}
},true);
window.v89Invite=id=>{const e=find(id);if(e)invite(e)};
window.lajt7233Share=e=>invite(e);
sheet.addEventListener('close',()=>{sequence++});
search.addEventListener('keydown',e=>{if(e.key==='Enter'&&$('#feedSection').classList.contains('active')){e.preventDefault();mode='';disc.reset();disc.search(search.value.trim());search.blur();$('.d26results').scrollIntoView({block:'center'})}});
window.addEventListener('lajt:events-loaded',()=>{loaded=true;disc.render();preview()});
setTimeout(()=>{loaded=true;disc.render();preview()},6500);
let signature='';
function sync(){
 if(owner!==me()){
 owner=me();remote=null;profileTab='overview';request++;if(sheet.open&&!pendingPlans.length&&$('#heading117')?.textContent!=='Plans shared with you')sheet.close();if(owner)void rpc()
 }
 const key=JSON.stringify([owner,pals().map(p=>[p.id,p.name,p.photo_url?.length]),allEvents.length,Array.from(userRsvpEventIds),Object.entries(countsByEvent).map(([k,x])=>[k,x?.rsvps,x?.profileIds])]);
 if(key!==signature){signature=key;disc.render();preview()}
 if(!$('#profileView').classList.contains('hidden'))profile()
}
new MutationObserver(()=>{if(!$('#profileView').classList.contains('hidden'))profile()}).observe(dash,{childList:true,attributes:true,attributeFilter:['class']});
sync();setInterval(()=>{if(!document.hidden)sync()},1000);
setInterval(()=>{if(me()&&!document.hidden)void rpc()},60000);
})();
;
(()=>{
const q=s=>document.querySelector(s),net=q('#agendaSection'),toggle=q('#feedSubAgenda'),feed=q('#feedSection'),root=q('#discovery26');
feed.before(net);
const header=q('#appTop'),home=q('#feedView');
const measureHeader=()=>home.style.setProperty('--lajt-v42-header-height',Math.round(header.getBoundingClientRect().height)+'px');
measureHeader();
if(typeof ResizeObserver==='function') new ResizeObserver(measureHeader).observe(header);
window.addEventListener('resize',measureHeader,{passive:true});
const arrow='<svg class="arrow122" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';
toggle.insertAdjacentHTML('beforeend','<span id="count122"></span>'+arrow);
toggle.insertAdjacentHTML('afterend','<button id="calendar122" type="button">'+q('#tabPlan .icon').innerHTML+'Calendar</button>');
q('#calendar122 svg').setAttribute('width','18');q('#calendar122 svg').setAttribute('height','18');
q('#calendar122 svg').setAttribute('fill','none');q('#calendar122 svg').setAttribute('stroke','currentColor');q('#calendar122 svg').setAttribute('stroke-width','1.7');
q('#calendar122').onclick=()=>q('.d26jump [data-jump=calendar]').click();
const stats=q('#n59Stats'),more=q('#v7308More');
stats.after(Object.assign(document.createElement('div'),{id:'friends122',className:'p117'}));
const check=()=>{
 const n=Number(stats.querySelector('div:last-child strong')?.textContent)||0;
 const t=n?n+' pending':'';
 if(q('#count122').textContent!==t)q('#count122').textContent=t;
 if(n&&net.classList.contains('active'))more.open=true;
};
new MutationObserver(check).observe(stats,{childList:true,subtree:true});check();
const sync=()=>{toggle.setAttribute('aria-expanded',String(net.classList.contains('active')));check()};
new MutationObserver(sync).observe(net,{attributes:true,attributeFilter:['class']});sync();
for(const el of [q('#searchInput'),q('#filterToggleBtn')])el.addEventListener('focus',()=>{if(net.classList.contains('active'))setFeedSubTab('feed')});

const heading=q('.d26cats').previousElementSibling;
heading.id='browse124';
heading.before(q('#v77Pulse'));
q('.d26cats').after(q('.d26tools'));
q('.d26clear').addEventListener('click',()=>{q('#searchInput').value=''});
window.v117Discovery.render();
})();