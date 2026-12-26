(()=>{
const U='https://cefoaftjqubxjeyhwnxm.supabase.co',K='sb_publishable_7OHpAu3Xtc2iAuWf-uggFw_7GsWX4rX';
let S=null,pub=null,at='ov';
try{S=JSON.parse(sessionStorage.getItem('sh_s')||'null')}catch(e){}
const out=()=>{S=null;try{sessionStorage.removeItem('sh_s')}catch(e){}};
async function api(p,o={},t){
 const h={apikey:K,'Content-Type':'application/json',...(o.headers||{})};
 const tk=t||(S&&S.t);if(tk)h.Authorization='Bearer '+tk;
 const r=await fetch(U+p,{...o,headers:h});const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch(e){}
 if(r.status===401&&S&&!t)out();
 if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description))||'خطأ في الاتصال');
 return j}
const rpc=(f,b)=>api('/rest/v1/rpc/'+f,{method:'POST',body:JSON.stringify(b)});
const ERR={'user not found':'لا يوجد حساب بهذا البريد. اطلب منه إنشاء حساب أولا.','not allowed':'غير مسموح.','cannot change own role':'لا يمكنك تغيير دور حسابك.','invalid role':'دور غير صحيح.'};

/* رموز الكتالوج: السعر يُحسب من الخادم وليس من المتصفح */
const LOC={'صفحة نشاط على المنصة':'l1','تجهيز كتالوج منتجات':'l2','تصوير منتجات':'l3'},STU={'كتاب تلوين مخصص':'s1','قصة أطفال باسم الطفل':'s2','قالب رقمي جاهز':'s3'};
const item=i=>{let code,note='';
 if(i.type==='store')code=(PRODUCTS.find(x=>x[1]===i.name)||[])[0];
 else if(i.type==='biz')code=(PKGS.find(x=>x[1]===i.name)||[])[0];
 else{const m=i.type==='local'?LOC:STU,sep=i.type==='local'?' - ':': ',k=i.name.indexOf(sep);code=m[k<0?i.name:i.name.slice(0,k)];note=k<0?'':i.name.slice(k+sep.length)}
 return{code,note,qty:i.q}};

/* الأسعار والعناصر الفعالة من الكتالوج */
function loadCatalog(){api('/rest/v1/sh_catalog?select=code,price&active=eq.true').then(c=>{
 const pm={};c.forEach(x=>pm[x.code]=+x.price);
 PRODUCTS.forEach(p=>{if(pm[p[0]]!=null)p[2]=pm[p[0]]});PKGS.forEach(p=>{if(pm[p[0]]!=null)p[3]=pm[p[0]]});
 $('#products').innerHTML=PRODUCTS.filter(p=>pm[p[0]]!=null).map(p=>`<div class="card"><div class="e">${p[3]}</div><div class="n">${p[1]}</div><div class="p">${fmt(p[2])}</div><button data-p="${p[0]}">أضف إلى السلة</button></div>`).join('');
 $('#pk').innerHTML=PKGS.filter(p=>pm[p[0]]!=null).map(p=>`<div class="card"><div class="n">${p[1]}</div><div style="color:var(--mut);font-size:14px">${p[2]}</div><div class="p">يبدأ من ${fmt(p[3])}</div><button data-b="${p[0]}">اطلب الخدمة</button></div>`).join('');
 [['#lSvc',['l1','l2','l3']],['#sKind',['s1','s2','s3']]].forEach(([s,cs])=>[...$(s).options].forEach((o,i)=>{const pr=pm[cs[i]];if(pr==null){o.remove();return}const n=o.value.split('|')[0];o.value=n+'|'+pr;o.textContent=n+'، '+pr+' ج.م'}))
}).catch(()=>{})}

/* العميل: إرسال الطلب */
const cv=cartView;
window.cartView=function(msg){cv(msg);const g=$('#go');if(!g)return;
 g.onclick=async()=>{const n=$('#cN').value.trim(),ph=$('#cP').value.trim(),er=$('#err');
  if(!n||ph.replace(/\D/g,'').length<8){er.textContent='اكتب الاسم ورقم هاتف صحيحا.';return}
  g.disabled=true;er.textContent='';
  try{const id=await rpc('sh_place_order',{p_name:n,p_phone:ph,p_address:$('#cA').value.trim(),p_payment:$('#cPay').value,p_items:cart.map(item)});
   cart=[];upd();cartView('تم استلام طلبك رقم '+id)}catch(e){er.textContent='تعذر إرسال الطلب. حاول مرة أخرى.';g.disabled=false}}};

/* العميل: التتبع */
$('#tGo').onclick=async()=>{const id=$('#tId').value.trim(),b=$('#tOut');if(!id){b.textContent='اكتب رقم الطلب أولا.';$('#tId').focus();return}b.textContent='جارٍ البحث...';
 try{const st=await rpc('sh_track_order',{p_id:id});
  if(!st){b.textContent='لم نجد طلبا بهذا الرقم. تأكد من الرقم وحاول مرة أخرى.';return}
  const ks=Object.keys(ST),cur=ks.indexOf(st);
  b.innerHTML=ks.map((k,i)=>`<div class="it" style="${i<=cur?'':'opacity:.45'}"><span>${i<=cur?'✓':'○'} ${ST[k]}</span></div>`).join('')}
 catch(e){b.textContent='تعذر التتبع الآن. حاول مرة أخرى.'}};
$('#tId').addEventListener('keydown',e=>{if(e.key==='Enter')$('#tGo').click()});

/* المحلات المعتمدة */
window.shopsPub=function(){
 const draw=()=>{const l=pub||[];$('#shops').hidden=!l.length;
  $('#shopList').innerHTML=l.map(s=>`<div class="card"><div class="n">${esc(s.name)}</div><span class="tag" style="align-self:flex-start">${esc(s.category)}</span><small style="color:var(--mut)">${esc(s.address||'')}</small></div>`).join('')};
 draw();
 if(pub===null){pub=[];api('/rest/v1/sh_shops?select=name,category,address&status=eq.approved&order=created_at.desc&limit=24').then(r=>{pub=r||[];draw()}).catch(()=>{})}};

/* الموظفون */
const ROLES={merchant:['merchant','admin'],driver:['driver','admin'],collector:['collector','admin'],admin:['admin']};
const TT={merchant:'تطبيق المحلات',driver:'تطبيق المندوب',collector:'جمع بيانات المحلات',admin:'الإدارة'};
const RL={admin:'إدارة',merchant:'محل',driver:'مندوب',collector:'جامع بيانات'};
async function login(e,p){out();
 const j=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password:p})});
 const pr=await api('/rest/v1/sh_profiles?select=role&id=eq.'+j.user.id,{},j.access_token);
 if(!pr||!pr.length)throw new Error('حسابك غير مفعّل بعد. تواصل مع الإدارة لتفعيل دور حسابك.');
 S={t:j.access_token,r:pr[0].role,e,id:j.user.id};try{sessionStorage.setItem('sh_s',JSON.stringify(S))}catch(x){}}
async function userId(){
 if(S.id)return S.id;
 const u=await api('/auth/v1/user');
 S.id=u.id;try{sessionStorage.setItem('sh_s',JSON.stringify(S))}catch(e){}
 return S.id;
}
function loginView(t,msg){
 shell(t,'سجّل الدخول للمتابعة. للحساب الجديد اضغط إنشاء حساب ثم اطلب من الإدارة تفعيل دوره.',`<div class="panel"><div class="row two"><div><label for="uE">البريد الإلكتروني</label><input id="uE" type="email" autocomplete="username"></div><div><label for="uP">كلمة المرور</label><input id="uP" type="password" autocomplete="current-password"></div></div><p id="uErr" style="color:#c0392b;margin:8px 0 0" role="alert">${esc(msg||'')}</p><p><button id="uGo">دخول</button> <button class="ghost" id="uSu">إنشاء حساب</button></p></div>`);
 $('#uGo').onclick=async()=>{try{await login($('#uE').value.trim(),$('#uP').value);route()}catch(e){$('#uErr').textContent=e.message==='Invalid login credentials'?'البريد أو كلمة المرور غير صحيحة.':e.message}};
 $('#uSu').onclick=async()=>{const e=$('#uE').value.trim(),p=$('#uP').value;
  if(!e||p.length<6){$('#uErr').textContent='اكتب البريد وكلمة مرور من 6 أحرف على الأقل.';return}
  try{await api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})});$('#uErr').textContent='تم إنشاء الحساب. إن وصلتك رسالة تأكيد على بريدك فاضغط رابطها، ثم اطلب من الإدارة تفعيل دور حسابك.'}catch(x){$('#uErr').textContent=x.message}}}
const wa=p=>{let d=String(p).replace(/\D/g,'');if(d.startsWith('0'))d='20'+d.slice(1);return 'https://wa.me/'+d};
const oc=(o,b)=>`<article class="card order-card" data-order-card><div><b>${esc(o.id)}</b> <span class="tag">${esc(ST[o.status]||o.status)}</span></div><div>${esc(o.customer_name)} - <a href="tel:${esc(o.phone)}" style="color:var(--teal)">${esc(o.phone)}</a></div><div style="color:var(--mut);font-size:14px">${esc(o.address||'بدون عنوان')} | ${esc(o.payment)}</div>${(o.sh_order_items||[]).map(i=>`<div>• ${esc(i.name)} × ${i.qty}</div>`).join('')}<div class="p">${fmt(o.total)}</div><div class="status-actions"><a href="${wa(o.phone)}" target="_blank" rel="noopener" style="color:var(--teal)">راسل العميل على واتساب</a>${b||''}</div></article>`;
const ob=(id,s,t)=>`<button data-st="${id}|${s}">${t}</button>`;
const ords=(f,l=50)=>api('/rest/v1/sh_orders?select=*,sh_order_items(*)&order=created_at.desc&limit='+l+f);
const none=t=>`<p class="sub">${t}</p>`;
const orderList=(l,render,emptyText)=>l.length
 ? `<div class="app-tools"><label>ابحث في الطلبات<input data-order-filter type="search" autocomplete="off" placeholder="رقم الطلب أو اسم العميل أو الهاتف"></label><span class="tag" data-order-count aria-live="polite">${l.length} طلب</span></div><div class="order-list">${l.map(render).join('')}</div>`
 : none(emptyText);
const nextStatus={new:['accepted','قبول الطلب'],accepted:['ready','تجهيز الطلب'],ready:['picked','تسليمه للمندوب'],picked:['delivered','تأكيد التسليم']};
async function staff(h){
 const k=h.slice(1),T=TT[k];
 if(!S){loginView(T);return}
 if(!ROLES[k].includes(S.r)){loginView(T,'هذا الحساب لا يملك صلاحية هذا القسم.');return}
 const lo='<p><button class="ghost" data-rf="1">تحديث</button> <button class="ghost" data-lo="1">تسجيل الخروج</button></p>';
 try{
  if(k==='merchant'){const l=await ords('&status=in.(new,accepted)');
   shell(T,`الطلبات الواردة (${l.length}). اقبل الطلب ثم جهّزه للمندوب.`,lo+orderList(l,o=>oc(o,o.status==='new'?ob(o.id,'accepted','قبول الطلب'):ob(o.id,'ready','جاهز للتسليم للمندوب')),'لا توجد طلبات واردة الآن.'))}
  else if(k==='driver'){const l=await ords('&status=in.(ready,picked)');
   shell(T,`مهام التوصيل الجاهزة (${l.length}).`,lo+orderList(l,o=>oc(o,o.status==='ready'?ob(o.id,'picked','استلمت الطلب'):ob(o.id,'delivered','تأكيد التسليم للعميل')),'لا توجد مهام توصيل الآن.'))}
  else if(k==='collector'){const uid=await userId(),sl=await api('/rest/v1/sh_shops?select=name,category,status&created_by=eq.'+encodeURIComponent(uid)+'&order=created_at.desc&limit=20');
   const waiting=sl.filter(s=>s.status==='pending').length;
   shell(T,'أرسل بيانات المحل مرة واحدة؛ تظهر للإدارة للمراجعة والاعتماد.',lo+`<div class="grid"><div class="card metric-card"><div class="n">محلات سجلتها</div><div class="p">${sl.length}</div></div><div class="card metric-card"><div class="n">بانتظار المراجعة</div><div class="p">${waiting}</div></div></div><div class="panel"><h3 style="margin-top:0">تسجيل محل جديد</h3><div class="row two"><div><label for="kN">اسم المحل</label><input id="kN" maxlength="120" autocomplete="organization"></div><div><label for="kC">النشاط</label><select id="kC"><option>مطعم</option><option>بقالة</option><option>صيدلية</option><option>ملابس</option><option>خدمات</option><option>أخرى</option></select></div><div><label for="kT">هاتف المحل</label><input id="kT" inputmode="tel" maxlength="30" autocomplete="tel"></div><div><label for="kD">العنوان</label><input id="kD" maxlength="300" autocomplete="street-address"></div></div><div style="margin-top:10px"><label for="kO">ملاحظات (أوقات العمل، التوصيل، المنتجات)</label><textarea id="kO" rows="2" maxlength="1000"></textarea></div><p id="kE" style="color:#c0392b;margin:8px 0 0" role="alert"></p><p><button id="kS">حفظ بيانات المحل</button></p></div><h3>آخر محلات سجلتها</h3>`+(sl.length?sl.map(s=>`<div class="it"><div>${esc(s.name)} <span class="tag">${esc(s.category)}</span></div><span class="tag">${s.status==='pending'?'بانتظار الاعتماد':'معتمد'}</span></div>`).join(''):none('لم تسجل محلات بعد.')));
   $('#kS').onclick=async()=>{const n=$('#kN').value.trim(),t=$('#kT').value.trim(),button=$('#kS');
    if(n.length<2||t.replace(/\D/g,'').length<8){$('#kE').textContent='اكتب اسم محل من حرفين على الأقل ورقم هاتف صحيحا.';return}
    button.disabled=true;$('#kE').textContent='';
    try{await api('/rest/v1/sh_shops',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:n,category:$('#kC').value,phone:t,address:$('#kD').value.trim(),notes:$('#kO').value.trim()})});route()}
    catch(e){$('#kE').textContent='تعذر الحفظ: '+e.message;button.disabled=false}}}
  else{
   const AT=[['ov','نظرة عامة'],['od','الطلبات'],['sh','المحلات'],['ct','الكتالوج'],['tm','الفريق']];
   const tb='<div class="tabs">'+AT.map(([a,v])=>`<button class="${a===at?'on':''}" data-at="${a}">${v}</button>`).join('')+'</div>';
   let body='';
   if(at==='ov'){const l=await ords('',200),by=s=>l.filter(o=>o.status===s).length,rev=l.reduce((a,o)=>a+Number(o.total),0);
    body=`<div class="grid"><div class="card metric-card"><div class="n">كل الطلبات</div><div class="p">${l.length}</div><button class="ghost" data-at="od">فتح الطلبات</button></div><div class="card metric-card"><div class="n">طلبات جديدة</div><div class="p">${by('new')}</div><button class="ghost" data-at="od">مراجعة الطلبات</button></div><div class="card metric-card"><div class="n">إجمالي المبيعات</div><div class="p">${fmt(rev)}</div></div>`+Object.keys(ST).map(s=>`<div class="card metric-card"><div class="n">${ST[s]}</div><div class="p">${by(s)}</div></div>`).join('')+'</div>'}
   else if(at==='od'){const l=await ords('',100);body=orderList(l,o=>oc(o,nextStatus[o.status]?ob(o.id,nextStatus[o.status][0],nextStatus[o.status][1]):''),'لا توجد طلبات بعد.')}
   else if(at==='sh'){const sl=await api('/rest/v1/sh_shops?select=*&order=created_at.desc&limit=50');
    body=sl.length?sl.map(s=>`<div class="it"><div>${esc(s.name)} <span class="tag">${esc(s.category)}</span> <span class="tag">${s.status==='pending'?'بانتظار الاعتماد':'معتمد'}</span><br><small style="color:var(--mut)">${esc(s.phone)} | ${esc(s.address||'')}</small></div>${s.status==='pending'?`<button data-ap="${s.id}">اعتماد</button>`:''}</div>`).join(''):none('لا توجد محلات.')}
   else if(at==='ct'){const c=await api('/rest/v1/sh_catalog?select=*&order=code');
    body=c.map(x=>`<div class="it"><div>${esc(x.name)} <span class="tag">${TYPES[x.type]}</span></div><span style="display:flex;gap:6px;align-items:center"><input id="cp_${x.code}" type="number" min="0" value="${x.price}" style="width:90px" aria-label="السعر"><label style="display:flex;gap:4px;margin:0"><input id="ca_${x.code}" type="checkbox" ${x.active?'checked':''} style="width:auto">فعّال</label><button data-cs="${x.code}">حفظ</button></span></div>`).join('')+none('السعر الجديد يظهر في الصفحة الرئيسية ويُحاسَب به العميل مباشرة. إيقاف عنصر يخفيه ويمنع طلبه.')}
   else{const t=await rpc('sh_team',{});
    body=`<div class="panel"><div class="row two"><div><label for="tE">بريد الحساب</label><input id="tE" type="email"></div><div><label for="tR">الدور</label><select id="tR"><option value="merchant">محل</option><option value="driver">مندوب</option><option value="collector">جامع بيانات</option><option value="admin">إدارة</option><option value="none">بدون دور</option></select></div></div><p><button data-tr="1">حفظ الدور</button></p></div><h3>الحسابات</h3>`+t.map(u=>`<div class="it"><div>${esc(u.email)}</div><span class="tag">${RL[u.role]||'بدون دور'}</span></div>`).join('')}
   shell(T,'لوحة التحكم الكاملة.',lo+tb+body)}
 }catch(e){if(!S){loginView(T,'انتهت الجلسة. سجّل الدخول من جديد.');return}shell(T,'',lo+none('تعذر تحميل البيانات: '+esc(e.message)))}}
document.addEventListener('click',async e=>{const d=e.target.dataset;
 try{
  if(d.st){const[id,s]=d.st.split('|');await rpc('sh_set_status',{p_id:id,p_status:s});route()}
  if(d.ap){await api('/rest/v1/sh_shops?id=eq.'+encodeURIComponent(d.ap),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status:'approved'})});pub=null;route()}
  if(d.at){at=d.at;route()}
  if(d.rf)route();
  if(d.cs){const c=d.cs;await api('/rest/v1/sh_catalog?code=eq.'+encodeURIComponent(c),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({price:+$('#cp_'+c).value,active:$('#ca_'+c).checked})});alert('تم الحفظ')}
  if(d.tr){await rpc('sh_set_role',{p_email:$('#tE').value.trim(),p_role:$('#tR').value});route()}
  if(d.lo){out();route()}
 }catch(x){alert('تعذر تنفيذ الإجراء: '+(ERR[x.message]||x.message))}});
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-order-filter]'))return;
 const q=e.target.value.trim().toLocaleLowerCase('ar'),cards=[...document.querySelectorAll('[data-order-card]')];
 let visible=0;
 cards.forEach(card=>{const match=card.textContent.toLocaleLowerCase('ar').includes(q);card.hidden=!match;if(match)visible++});
 const count=document.querySelector('[data-order-count]');
 if(count)count.textContent=visible+' من '+cards.length+' طلب';
});

/* إبطال منطق التخزين المحلي القديم */
window.renderApp=()=>{};window.adminView=()=>{};window.shopsAdm=()=>{};
window.route=function(){const h=location.hash,st=['#merchant','#driver','#collector','#admin'].includes(h);
 $('#admin').hidden=true;$('#apps').hidden=!st;$('#main').hidden=st;$('#bottom').hidden=st;
 if(st)staff(h);else window.shopsPub()};
addEventListener('hashchange',window.route);window.route();loadCatalog();

/* مظهر محسّن وأقسام إضافية للصفحة الرئيسية */
(()=>{const s=document.createElement('style');s.textContent=`
header.top{background:linear-gradient(135deg,#0f2a43 0%,#14566a 60%,#1f8a83 100%)}
h1{font-size:clamp(28px,7vw,46px)}
.tile{transition:transform .15s,background .15s}.tile:hover{transform:translateY(-2px)}
section h2::before{content:"";display:inline-block;width:6px;height:22px;background:var(--acc);border-radius:3px;margin-inline-end:10px;vertical-align:-3px}
.card{transition:transform .15s,box-shadow .15s}.card:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(15,42,67,.12)}
button,select,textarea,input:not([type=checkbox]){min-height:44px}
.trust{display:flex;flex-wrap:wrap;gap:8px 18px;margin:18px 0 0;font-size:14px;opacity:.9}
.steps{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));counter-reset:s;padding:0;list-style:none;margin:0}
.steps li{background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:14px;counter-increment:s}
.steps li::before{content:counter(s);display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--acc);color:var(--accink);font-weight:700;margin-inline-end:8px}
details{background:var(--surf);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px}summary{cursor:pointer;font-weight:500}
details p{margin:8px 0 0}
footer.ft{margin-top:40px;padding:24px 16px;text-align:center;color:var(--mut);font-size:14px;border-top:1px solid var(--line)}
@media(prefers-reduced-motion:reduce){.tile,.card{transition:none}.tile:hover,.card:hover{transform:none}}`;
document.head.append(s);
const mk=(t,h,c)=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};
$('.tiles').after(mk('div','<span>✓ دفع عند الاستلام</span><span>✓ تتبع الطلب برقمه</span><span>✓ توصيل محلي</span>','trust'));
const how=mk('section','<h2>كيف تعمل المنصة</h2><ol class="steps"><li>اختر منتجا أو خدمة من أي قسم.</li><li>أضفه للسلة وأكّد الطلب ببياناتك.</li><li>تابع حالة طلبك برقمه.</li><li>استلم طلبك وادفع عند الاستلام.</li></ol>');how.id='how';
$('#track').before(how);
const faq=mk('section','<h2>أسئلة شائعة</h2><details><summary>كيف أدفع؟</summary><p class="sub">الدفع الآن عند الاستلام. الدفع الإلكتروني سيُفعَّل لاحقا.</p></details><details><summary>كيف أتتبع طلبي؟</summary><p class="sub">اكتب رقم الطلب في قسم تتبع طلبك.</p></details><details><summary>كيف أضيف محلي على المنصة؟</summary><p class="sub">اطلب خدمة «صفحة نشاط على المنصة» من قسم خدمات المحلات وسنتواصل معك.</p></details>');faq.id='faq';
$('#track').after(faq);
$('#main').append(mk('footer','Smarthub · متجر وخدمات محلات ومنتجات مخصصة وحلول برمجية','ft'));
})();
})();
