const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const api=(m,u,b)=>fetch(u,{method:m,headers:{'Content-Type':'application/json','X-Requested-With':'portfolio'},body:b?JSON.stringify(b):undefined}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Something went wrong');return j});
let D,me=null,edit=false,orig='';
const E=(p,v,t='span')=>`<${t} data-p="${p}"${edit?' contenteditable="true" class="ed"':''}>${esc(v)}</${t}>`;
const X=p=>edit?`<button class="x" data-rm="${p}">×</button>`:'';
const A=(p,l)=>edit?`<div><button class="add" data-add="${p}">+ Add ${l}</button></div>`:'';
const bg='<svg class="bg" aria-hidden="true"><defs><pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 30h20l10-10h30M30 20V0M30 40v20M30 40l10 10h20" fill="none" stroke="#2dd4bf" stroke-width="1" opacity=".5"/><circle cx="30" cy="30" r="2.5" fill="#60a5fa"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>';
const list=(p,a)=>`<ul>${a.map((v,i)=>`<li>${E(p+'.'+i,v)}${X(p+'.'+i)}</li>`).join('')}</ul>`;
function nav(){$('navbtns').innerHTML=me?`<span class="who">${esc(me.email)} (${me.role})</span><button id="b-edit">${edit?'Exit edit':'Edit page'}</button>${me.role==='admin'?'<button id="b-users">Staff</button>':''}<button id="b-out">Logout</button>`:'<button id="b-in">Staff login</button>'}
function R(){nav();$('app').innerHTML=`
${edit?'<div class="bar">Edit mode: click any text to change it. <button class="pri" id="save">Save changes</button><button id="cancel">Cancel</button></div>':''}
<header class="hero">${bg}<div class="wrap"><div class="row"><div class="avatar">${E('ini',D.ini)}</div><div><span class="tag">${E('role',D.role)}</span><h1>${E('name',D.name)}</h1><p>${E('intro',D.intro)}</p></div></div></div></header>
<div class="wrap" style="padding:0 20px"><div class="stats">${D.stats.map((s,i)=>`<div class="stat"><b>${E('stats.'+i+'.v',s.v)}</b><span>${E('stats.'+i+'.l',s.l)}</span></div>`).join('')}</div></div>
<section id="about"><h2>About</h2><div class="card"><p>${E('about',D.about)}</p></div></section>
<section id="expertise"><h2>Expertise &amp; tools</h2><div class="grid">${D.expertise.map((x,i)=>`<div class="card"><h3><svg class="ico" style="color:var(--acc)"><use href="#${esc(x.i)}"/></svg>${E('expertise.'+i+'.t',x.t)}</h3><p>${E('expertise.'+i+'.d',x.d)}</p></div>`).join('')}</div>
<div class="chips" style="margin-top:16px">${D.tools.map((t,i)=>`<span class="chip">${E('tools.'+i,t)}${X('tools.'+i)}</span>`).join('')}</div>${A('tools','tool')}</section>
<section id="experience"><h2>Experience &amp; education</h2><div class="card"><div class="tl">${D.exp.map((x,i)=>`<div class="item"><small>${E('exp.'+i+'.d',x.d)}</small>${X('exp.'+i)}<h3>${E('exp.'+i+'.t',x.t)}</h3><p>${E('exp.'+i+'.p',x.p)}</p></div>`).join('')}</div>${A('exp','entry')}</div></section>
<section id="research"><h2>Research &amp; achievements</h2><div class="grid"><div class="card"><h3>Publications &amp; projects</h3>${list('research',D.research)}${A('research','item')}</div><div class="card"><h3>Awards</h3>${list('awards',D.awards)}${A('awards','award')}<h3 style="margin-top:14px">Memberships</h3>${list('bodies',D.bodies)}${A('bodies','membership')}</div></div></section>
<section id="contact"><h2>Contact</h2><div class="card"><p>${E('contact',D.contact)}</p></div></section>
<footer><svg class="ico" style="width:30px;height:30px;color:var(--acc)"><use href="#chip"/></svg><div>© ${new Date().getFullYear()} ${esc(D.name)}</div></footer>`}
const ref=p=>{const k=p.split('.'),l=k.pop();let o=D;for(const x of k)o=o[x];return[o,l]};
const note=t=>{$('note').textContent=t};
const modal=h=>{$('modal').innerHTML=`<div class="box">${h}<p class="err" id="mm"></p></div>`;$('modal').style.display='flex'};
const closeM=()=>{$('modal').style.display='none'};const mm=t=>{$('mm').textContent=t};
async function users(){const L=await api('GET','/api/users');modal(`<h3>Staff accounts</h3>${L.map(u=>`<div class="u"><span>${esc(u.email)} · ${u.role}</span><span><button data-pw="${u.id}">Reset password</button>${u.email===me.email?'':`<button class="x" data-del="${u.id}">Delete</button>`}</span></div>`).join('')}<h3 style="margin-top:16px">Add staff</h3><input id="ne" type="email" placeholder="Email"><input id="np" type="password" placeholder="Temporary password (8+ characters)"><select id="nr"><option value="editor">Editor (can edit)</option><option value="admin">Admin (can edit and manage staff)</option></select><button class="pri" id="uadd">Add</button><button id="lx">Close</button>`)}
document.addEventListener('input',e=>{const p=e.target.dataset&&e.target.dataset.p;if(p){const[o,k]=ref(p);o[k]=e.target.textContent}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.p)e.preventDefault();if(e.key==='Enter'&&e.target.id==='lp')$('lgo').click()});
document.addEventListener('click',async e=>{const t=e.target,i=t.id,d=t.dataset;try{
if(d.rm){const[o,k]=ref(d.rm);o.splice(+k,1);R()}
else if(d.add){D[d.add].push(d.add==='exp'?{d:'[Year]',t:'New entry',p:'[Details]'}:'New item');R()}
else if(d.pw){const p=prompt('New password (8+ characters)');if(p){await api('PATCH','/api/users/'+d.pw,{password:p});mm('Password updated.')}}
else if(d.del){if(confirm('Delete this account?')){await api('DELETE','/api/users/'+d.del);users()}}
else if(i==='b-in')modal('<h3>Staff login</h3><input id="le" type="email" placeholder="Email" autocomplete="username"><input id="lp" type="password" placeholder="Password" autocomplete="current-password"><button class="pri" id="lgo">Log in</button><button id="lx">Cancel</button>');
else if(i==='lgo'){try{me=await api('POST','/api/login',{email:$('le').value,password:$('lp').value});closeM();R()}catch(x){mm(x.message)}}
else if(i==='lx')closeM();
else if(i==='b-out'){await api('POST','/api/logout');me=null;edit=false;D=JSON.parse(orig);R()}
else if(i==='b-edit'){edit=!edit;if(!edit)D=JSON.parse(orig);R()}
else if(i==='b-users')users();
else if(i==='uadd'){await api('POST','/api/users',{email:$('ne').value,password:$('np').value,role:$('nr').value});users()}
else if(i==='cancel'){D=JSON.parse(orig);edit=false;R()}
else if(i==='save'){await api('PUT','/api/content',D);orig=JSON.stringify(D);edit=false;R();note('Saved. Your changes are live.')}
}catch(x){if(i==='save'||d.add||d.rm)note(x.message);else if($('mm'))mm(x.message)}});
(async()=>{D=await api('GET','/api/content');orig=JSON.stringify(D);try{me=await api('GET','/api/me')}catch{}R()})();
