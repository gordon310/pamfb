'use strict';
const $=s=>document.querySelector(s), app=$('#app'),layer=$('#layer');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ic=(n,w=20,width=1.8)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
const mark=(w=110)=>`<img class="pam-logo" src="pamsharetree-logo.png" width="${w}" height="${Math.round(w*264/778)}" alt="PAMSHARE TREE">`;
const reportLogo=new Image();
reportLogo.src='pamsharetree-logo.png';
const button=(a,txt,cl='text',start='',end='',attrs='')=>`<button class="${cl}" data-a="${esc(a)}" ${attrs}>${start?ic(start,20):''}${txt}${end?ic(end,17):''}</button>`;
const ico=(a,i,label,cl='icon')=>button(a,ic(i,22),cl,'','',`aria-label="${label}"`);
const full=(a,t,i='',cl='',attrs='')=>button(a,t,'action '+cl,i,'',attrs);
const sym=(i,w=22)=>`<span class="symbol">${ic(i,w)}</span>`;
const line=(a,n,i,v='',sub='')=>button(a,`${i?sym(i,20):''}<span class="grow left"><b>${n}</b>${sub?'<small class="block">'+sub+'</small>':''}</span><small>${v}</small>`,'cell','','ChevronRight');
const row=(a,v,cl='')=>`<div class="spread stat ${cl}"><span>${a}</span><b>${v}</b></div>`;
const toggles=(act,ls,sel)=>`<div class="switch">${ls.map(([v,t])=>button(act+':'+v,t,sel===v?'on':'','','','aria-pressed="'+(sel===v)+'"')).join('')}</div>`;
const badge=s=>'<span class="badge">'+s+'</span>';
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>iso(new Date()),pretty=d=>d?d.replace('-',' 年 ').replace('-',' 月 ')+' 日':'',md=d=>+d.slice(5,7)+' 月 '+ +d.slice(8)+' 日';
const monthLabel=m=>m.slice(0,4)+' 年 '+Number(m.slice(5))+' 月';
const money=(v,n=0)=>v==null||v===''?'—':Number(v).toLocaleString('zh-CN',{minimumFractionDigits:n,maximumFractionDigits:n});
const cash=v=>money(v,Number(v)%1?2:0),rate=v=>v==null?'—':money(v*100,2)+'%';
const clone=v=>JSON.parse(JSON.stringify(v)),has=v=>v!==''&&v!=null,nu=v=>has(v)?Number(v):null;
const sum=xs=>xs.length&&xs.every(x=>x!=null)?Math.round(xs.reduce((x,y)=>x+y,0)*100)/100:null;
const ratio=(n,d)=>n!=null&&d>0?n/d:null;
const meals=['早餐','午餐','晚餐','夜宵'],types=['婚宴','会议会展','社交宴请','政府及其他'],venues=['全日餐厅','中餐厅','特色餐厅','酒吧 / 大堂吧','独立宴会厅','其他'];
const demoDate='2026-11-30',key='pamtaste.manager-v1',S=(s='r')=>({manager:'陈经理',role:'餐饮经理',hotel:'杭州澜屿酒店',group:'澜屿酒店管理',brand:'澜屿',unit:s==='r'?'云庭全日餐厅':'澜厅',city:'杭州',district:'钱江新城',kind:s==='r'?venues[0]:venues[4],tier:'高端',seats:s==='r'?'160':'300',area:s==='r'?'620':'960',rooms:s==='r'?'2':'0',prec:'实测或图纸',equip:s==='r'?['独立厨房','冷藏冷冻','炉灶','洗碗设备','自助餐台']:['共享厨房','宴会影音','移动隔断'],meals:meals.slice(0,3),scope:'本单元',invest:s==='r'?'680':'1080',basis:'财务决算',stage:'首次开业',exclude:'已剔除',year:'2023',opened:'2023',items:['装修硬装','厨房设备','家具软装','信息系统','开办费'],salesMode:'有明细',nMode:'有明细',cMode:'有明细',peak:'有记录',extra:'有业务',rent:'仅餐饮',consent:true});
function initial(){
 const units={};
 for(let s of ['r','b']){let days=clone(samples[s]);delete days[demoDate];units[s]={p:S(s),days,net:{},draft:{},fin:{}}}
 return {units,users:[],pending:null,sub:null,hotelNet:{},consent:false};
}
let db=initial(),badStorage=false;
try{db=JSON.parse(localStorage.getItem(key))||db}catch{badStorage=true}
function persist(){try{localStorage.setItem(key,JSON.stringify(db));badStorage=false;return true}catch{badStorage=true;toast('本机存储不可用，记录暂存本页，请先导出报告');return false}}
let page='login',role='share',unit='r',ds=demoDate,mo=ds.slice(0,7),origin='home',step=0,editId='',mode='day',scene='r',timer,entry=null,profile,fin,source='local',exampleReport=false,sourceType='r',rec,toastTimer,activeJob=0;
let beforeReport=null,returnTo='home',homeTab='day',lastScreen='login';
const U=()=>db.units[unit],profileNow=()=>U().p,isDemo=()=>['r','b'].includes(unit);
const isB=p=>p.kind===venues[4],kind=()=>isB(profileNow())?'b':'r';
const valid=()=>db.sub&&db.sub.start<=today()&&today()<db.sub.end;
const groups=[['login','登录与订阅','KeyRound'],['onboard','酒店建档','Building2','01'],['home','工作台','House'],['daily','每日经营简报','ClipboardPen','02'],['dayrep','经营日报','FileChartColumn'],['supp','月度补充','CalendarDays','03'],['monthrep','经营月报','ChartNoAxesColumn'],['subscription','订阅管理','WalletCards']];
function fit(){let scale=Math.min(1,(innerHeight-65)/852,(innerWidth-290)/402);$('#space').style.cssText='width:'+402*scale+'px;height:'+852*scale+'px;--scale:'+scale}
fit();addEventListener('resize',fit);
function toast(t){let el=$('#toast');el.innerText=t;el.classList.add('active');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('active'),2700)}
function hide(){
 if(layer.querySelector('#ocrImg')){URL.revokeObjectURL(photoUrl);photoUrl=''}
 window.dismissNumericPad?.();activeJob++;if(rec){rec.onend=rec.onerror=rec.onresult=null;rec.abort();rec=null}layer.innerHTML='';app.inert=false}
function modal(title,body){$('#toast').classList.remove('active');hide();layer.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grip"></div><div class="spread mb"><h2>${title}</h2>${ico('hide','X','关闭')}</div>${body}</div>`;app.inert=true}
function header(title='',back=''){return `<header>${title?`<div class="row gap0">${back?ico(back,'ChevronLeft','返回','icon back'):''}<span class="title">${title}</span></div>`:`<div class="word row">${mark(108)}螃蟹树聚</div>`}<div class="cap center">${ico('menu','Ellipsis','更多操作','')}<i></i>${button('exit','<em></em>','','','','aria-label="退出当前体验"')}</div></header>`}
function bottom(active=page){
 const links=role==='paid'?[['market','行业报告','ChartNoAxesColumn'],['subscription','订阅','CreditCard']]:[['home','工作台','House'],['reports','报告','FileChartColumn'],['mine','我的','UserRound']];
 return `<nav>${links.map(([n,t,i])=>button(n,ic(i,23)+t,n===active?'on':'')).join('')}</nav>`
}
function foot(s){return '<div class="foot">'+s+'</div>'}
const guide={
 login:['两种订阅方式','共享数据可免费订阅。选择不共享时，登录后按月检查订阅有效期。'],onboard:['首次建档','酒店资料只填一次。勾选日结表已有的项目，之后按档案显示对应输入项。'],home:['收市后填报','用 11 月 30 日的模拟日结演示。前 29 天已填，可试填最后一天并查看报告。'],daily:['照抄日结数字','点数字框弹出输入盘，按“下一项”连续填写。金额可填两位小数，人次和场次只填整数。'],dayrep:['日报预览','预览日结结果，选择导出 PDF。修改当日简报后可以重新生成。'],supp:['月结后补一项','填写财务确认的经营净收益，可记录亏损。范围不同的投资和收益不混算。'],monthrep:['月度经营报告','按已有数据计算月报。缺报天数和未提供的数字会单独标明。'],subscription:['按月订阅','切换订阅状态查看不同路径。按自然月续订，不会发起真实支付。'],market:['行业对标','仅显示匿名同行汇总。按月订阅的账号不需要填报本店数据。'],reports:['历史报告','选择营业日或月份，查看已提交的简报和补充表。'],mine:['档案管理','切换经营单元或维护酒店档案。所有试填内容只保存在当前浏览器。']};
function controls(){
 return (role==='paid'?`<div><div class="brow">订阅状态</div>${toggles('subtest',[['none','未订阅'],['active','有效期内'],['past','已到期']],valid()?'active':db.sub?'past':'none')}</div>`:`<div><div class="brow">示例经营单元</div>${toggles('exampleUnit',[['r','全日餐厅'],['b','宴会厅']],scene)}</div>`)+button('quick',role==='paid'?'查看订阅状态':'体验已建档账号','action alt','CirclePlay')
}
function desk(){
 $('#rail').innerHTML=`<div class="word row">${mark(174)}螃蟹树聚</div><div class="product">酒店餐饮经理端</div><div class="brow">页面预览</div>${groups.map(([n,t,i,idx])=>button('jump:'+n,ic(i,19)+t+(idx?'<small>'+idx+'</small>':''),'nav '+(page===n?'on':''))).join('')}<div class="navline"></div>${button('login','返回登录页','subtle','ArrowLeft')}`;
 let [title,desc]=guide[page]||guide.home;if(page==='home'&&!isDemo())desc='选择营业日后填写简报，或在月结后录入经营净收益。';
 $('#extras').innerHTML=`<div class="aux"><div>${badge('交互原型')}</div><h2>${title}</h2><p class="well">${desc}</p></div><div class="navline"></div><div class="aux">${controls()}</div><div class="navline"></div><small class="subtle">仅供试用，使用模拟账号。<br>试填记录仅存于当前浏览器。</small>`
}
function paint(html,keep=false){let pos=keep?$('main')?.scrollTop:0;hide();app.innerHTML=html;desk();if(pos&&$('main'))$('main').scrollTop=pos}
function sign(){
 let cards=[['share','共享数据','免费订阅','匿名参与同行对标，查看经营报告','Handshake'],['paid','不共享数据','按月订阅','无需填报，订阅期内查看行业报告','WalletCards']];
 paint(header()+`<main class="fluid"><div class="login"><div class="art"><img src="dining.svg" alt="湖畔酒店餐厅"></div><div class="form"><h1>餐饮经理工作台</h1><div class="intro">选择订阅方式，登录后即可使用</div><div>${cards.map(([v,n,t,d,i])=>button('choose:'+v,sym(i,24)+`<div class="grow"><h3>${n}<span>${t}</span></h3><small>${d}</small></div><span class="radio">${role===v?ic('Check',15,3):''}</span>`,'choice '+(role===v?'on':''),'','','aria-pressed="'+(role===v)+'"')).join('')}</div><div class="actions">${full('signin','登录并继续')}<div class="spread">${button('rules','数据使用说明','subtle')}${button('quick',role==='share'?'体验已建档账号':'体验有效订阅','text','','ChevronRight')}</div><small class="center">演示登录 · 不获取微信信息，不产生费用</small></div></div></div></main>`)
}
function selectUnit(id){
 unit=id;ds=isDemo()?demoDate:today();mo=ds.slice(0,7);if(isDemo())scene=id;exampleReport=false;homeTab='day'
}
function go(to,keep=false){
 hide();if(role==='paid'&&['market','peerView'].includes(to)&&!valid())to='subscription';
 if(!keep)lastScreen=page;page=to;
 if(to==='login')return sign();
 const views={home,dayrep:()=>reportView(false),monthrep:()=>reportView(true),onboard:()=>onboard(keep),daily:()=>daily(keep),supp:()=>supp(keep),mine,reports,subscription,market,peerView:marketReport};
 views[to]();
}
function jump(n){
 beforeReport=null;exampleReport=false;
 if(n==='login'){role='share';return go('login')}
 if(n==='subscription'){role='paid';return go('subscription')}
 role='share';selectUnit(scene);
 if(n==='onboard')return startSetup('demo');
 if(n==='daily')return startDaily();
 if(n==='supp')return startSupp();
 if(n==='dayrep'||n==='monthrep'){exampleReport=true;returnTo='home'}
 go(n)
}
const panel=(s,cls='')=>'<div class="panel '+cls+'">'+s+'</div>';
const note=(s,amber=false)=>'<div class="note '+(amber?'amber':'')+'">'+s+'</div>';
const title=(s,right='')=>'<div class="sectionTitle"><h2>'+s+'</h2>'+right+'</div>';
const inp=(k,label,v='',cfg='text',suffix='',ph='选填',extra='')=>`<label class="inputline"><span>${label}</span><input type="text" data-k="${k}" inputmode="${cfg==='text'?'text':'none'}" enterkeyhint="next" autocomplete="off" ${cfg==='text'?'maxlength="60"':'data-n="'+cfg+'" readonly aria-haspopup="dialog" aria-label="'+esc(label)+'" data-unit="'+esc(suffix)+'" maxlength="13"'} value="${esc(v)}" placeholder="${ph}" ${extra}>${suffix?'<small>'+suffix+'</small>':''}</label>`;
const chk=(act,t,on)=>button(act,`<span class="radio">${on?ic('Check',15,3):''}</span><span>${t}</span>`,'yesno '+(on?'on':''),'','','aria-pressed="'+!!on+'"');
const chip=(k,t,ls,data=profile,multi=false)=>`<div class="question"><b>${t}</b><div class="chips">${ls.map(n=>{let on=multi?(data[k]||[]).includes(n):data[k]===n;return button((multi?'many:':'pick:')+k+':'+n,esc(n),on?'on':'','','','aria-pressed="'+on+'"')}).join('')}</div></div>`;
function setType(o,k,v,multi){
 if(multi){let ls=o[k]||[];o[k]=ls.includes(v)?ls.filter(x=>x!==v):ls.concat(v)}
 else o[k]=v
}
function validateNum(v,kind='decimal'){return !has(v)||(kind==='numeric'?/^\d{1,8}$/:/^\d{1,10}(\.\d{1,2})?$/).test(String(v))}
function showError(s,el){if(el){if(el.dataset.n)el.click();else {el.focus();el.scrollIntoView({block:'center'})}}toast(s);return false}
function checkNums(){
 for(let el of app.querySelectorAll('[data-n]'))if(!validateNum(el.value,el.dataset.n))return showError(el.dataset.n==='numeric'?'请填写非负整数':'请填写金额，最多保留两位小数',el)
 return true
}
function startSetup(id=''){
 editId=id;step=0;profile=id==='demo'?clone(db.units[scene].p):id&&id!=='new'?clone(db.units[id].p):id==='new'?{...Object.fromEntries(['hotel','city','district','manager','brand','role','tier','group','consent'].map(k=>[k,profileNow()[k]])),meals:[],scope:'暂缺'}:clone(db.pending||{role:'餐饮经理',meals:[],prec:'实测或图纸',scope:'暂缺',extra:'有业务',salesMode:'只有全天数',nMode:'只有全天数',cMode:'只有全天数',rent:'仅餐饮',peak:'无记录'});
 go('onboard')
}
function saveProfileDraft(){if(!editId){db.pending=clone(profile);persist()}}
function onboard(keep){
 let p=profile,b=isB(p),f=(k,t,c='text',u='',ph)=>inp(k,t,p[k],c,u,ph),req=(k,t)=>f(k,t,'text','','请填写');
 let body='',modeLs=['有明细','只有全天数','无记录'];
 if(step===0)body=panel(req('hotel','酒店名称')+req('city','所在城市')+f('district','商圈 / 区县')+f('group','管理集团')+f('brand','品牌')+chip('tier','酒店档次',['奢华','高端','中高端','中端','经济型','未分级']), 'pad0')+title('负责人')+panel(req('manager','工作称呼')+req('role','岗位'),'pad0');
 if(step===1)body=panel(req('unit','经营单元名称')+chip('kind','主要业态',venues)+(b?note('独立宴会厅按宴会类型填报。'):chip('meals','常规餐段 · 可多选',meals,p,true)),'pad0')+title('室内容量与设备')+panel(f('seats',b?'常用摆台容量':'常设餐位（含包间）','numeric','个')+f('rooms','包间','numeric','间')+f('area','营业面积（含厨房）','decimal','㎡')+chip('prec','面积依据',['实测或图纸','估算','暂缺'])+chip('equip','可使用的设备 · 多选',['独立厨房','共享厨房','冷藏冷冻','炉灶','洗碗设备','自助餐台','宴会影音','移动隔断'],p,true)+f('limits','其他设备或限制'),'pad0');
 if(step===2)body=panel(chip('scope','投资登记范围',['本单元','酒店餐饮整体','暂缺'])+(p.scope!=='暂缺'?f('invest','投资总额','decimal','万元','请填写')+f('year','金额所属年份','numeric','年')+chip('basis','金额依据',['财务决算','经理估算','筹建预算'])+chip('stage','投资阶段',['首次开业','最近改造','累计至今'])+chip('exclude','租金、土地及公区分摊',['已剔除','无法拆分','不确定'])+chip('items','已包含的投资 · 多选',['装修硬装','厨房设备','家具软装','信息系统','开办费'],p,true):note('投资资料可后补，不影响日常填报。'))+f('opened','开业年份','numeric','年')+f('renov','最近改造年份','numeric','年'),'pad0')+'<p class="small mt">酒店餐饮整体只登记一次。改造投资、预算和无法拆分的金额不计入月投资回报。</p>';
 if(step===3)body=note(b?'明细按宴会类型填写。未发生的类型不用逐项填零。':'明细指分餐段数据。只有全天数的指标无需拆分。')+'<div class="mt"></div>'+panel(chip('salesMode','营业收入',modeLs)+chip('nMode','接待人次',modeLs)+(b?chip('cMode','开席场次',modeLs)+chip('rent','宴会收入',['仅餐饮','含场租','不确定']):chip('extra','外卖及送餐',['有业务','无此业务'])+chip('peak','餐段高峰实坐',['有记录','无记录']))+f('nominate','指定竞对'),'pad0')+title('匿名共享')+panel(chk('agree','我有权代表酒店同意将经营数据用于匿名汇总',p.consent)+button('rules','查看数据使用说明','text'),'pad0');
 paint(header('酒店建档','prevStep')+`<main><div class="spread"><h1 class="heading">${['酒店与负责人','餐厅与设施','投资信息','设置日结填报'][step]}</h1><small>第 ${step+1} / 4 步</small></div><div class="progress">${[0,1,2,3].map(i=>'<div class="'+(step>=i?'on':'')+'"></div>').join('')}</div>${!editId&&step===0?'<div class="spread mb"><small>首次填写，预计 10 分钟内</small>'+button('prefill','填入示例','text','Sparkles')+'</div>':''}${body}</main>`+foot((step?full('prevStep','上一步','','pale'):'')+full('nextStep',step===3?'保存档案，进入工作台':'下一步')),keep)
}
function commitSetup(){
 if(!checkNums())return;
 let p=profile,needed=[['hotel','city','tier','manager','role'],['unit','kind'],p.scope==='暂缺'?[]:['invest','basis','stage','exclude'],['salesMode','nMode',...(isB(p)?['cMode','rent']:['extra','peak'])]][step];
 let missing=needed.find(k=>!String(p[k]||'').trim());
 if(missing)return showError('请补齐本步资料，选填项可留空',app.querySelector('[data-k="'+missing+'"]')||app.querySelector('[data-a^="pick:'+missing+':"]'));
 if(step===1&&!isB(p)&&!p.meals.length&&[p.salesMode,p.nMode].includes('有明细'))return toast('请勾选实际营业的餐段');
 if(step===1&&['seats','area'].some(k=>has(p[k])&&+p[k]===0))return toast('餐位与面积应大于零，未知可留空');
 if(step===2&&p.scope!=='暂缺'&&!(+p.invest>0))return toast('请输入有效投资额，未知可选暂缺');
 if(step<3){step++;saveProfileDraft();return onboard(false)}
 if(!isB(p)&&!p.meals.length&&[p.salesMode,p.nMode].includes('有明细')){step=1;onboard(false);return toast('请勾选参与填报的常规餐段')}
 if(p.salesMode==='无记录'&&p.nMode==='无记录'&&(isB(p)?p.cMode==='无记录':p.extra==='无此业务'))return toast('请至少选择一项可从日结表取得的数字');
 if(!p.consent)return toast('共享订阅需要授权，也可返回选择按月订阅');
 if(editId==='demo'){if(isB(p)!==(scene==='b'))return toast('示例已包含日结数据，请在演示设置切换业态');selectUnit(scene);U().p=clone(p);persist();go('home');return toast('示例档案已保存')}
 let id=editId&&editId!=='new'?editId:'u'+Date.now();
 if(db.units[id]&&Object.keys(db.units[id].days).length&&isB(p)!==isB(db.units[id].p))return toast('已有历史记录，请另建经营单元');
 if(db.users.some(i=>i!==id&&db.units[i].p.hotel===p.hotel&&db.units[i].p.unit===p.unit))return toast('已有同名经营单元，请在我的页面中切换');
 if(!db.units[id]){db.users.push(id);db.units[id]={days:{},net:{},draft:{},fin:{}}}
 db.units[id].p=clone(p);db.pending=null;let ok=persist();selectUnit(id);go('home');if(ok)toast('档案已保存到本机')
}
function daysIn(m){let [y,m1]=m.split('-').map(Number);return new Date(y,m1,0).getDate()}
const capDate=()=>isDemo()?demoDate:today();
const pickDate=(m=false)=>button(m?'monthPicker':'datePicker',m?monthLabel(mo):md(ds),'switchDate','CalendarDays','ChevronDown');
const when=(date,month=false)=>`<div class="inputline"><span>${month?'所属月份':'营业日'}</span><input type="${month?'month':'date'}" value="${date}" id="period" min="2020-01${month?'':'-01'}" max="${month?capDate().slice(0,7):capDate()}"></div>`;
const daysFor=m=>Object.keys(U().days).filter(k=>k.startsWith(m)).sort();
const summary=(r,p)=>{
 if(!r)return {};
 let b=isB(p),ls=b?types:meals,indices=ls.map((_,i)=>i).filter(i=>['sales','c','n','peak','open'].some(k=>has(r[i+'_'+k])));
 let posted=b?indices:meals.map((_,i)=>i).filter(i=>p.meals.includes(meals[i])||indices.includes(i));
 let v=k=>has(r['_'+k])?+r['_'+k]:sum(posted.map(i=>nu(r[i+'_'+k])));
 if(r.status==='closed')return {closed:true,rows:[]};
 if(r.status==='empty'&&b)return {total:0,n:0,rev:0,c:0,rows:[],extra:0,price:null};
 let rev=v('sales'),n=r.status==='empty'?0:v('n'),c=b?v('c'):null,extra=b||p.extra==='无此业务'?0:nu(r._extra);
 let rows=indices.map(i=>({i,name:ls[i],rev:nu(r[i+'_sales']),n:nu(r[i+'_n']),c:nu(r[i+'_c']),peak:nu(r[i+'_peak']),cap:nu(r[i+'_open'])??nu(p.seats)}));
 return {rev,n,c,extra,total:sum([rev,extra]),price:ratio(rev,n),rows}
};
const sDay=(d)=>summary(U().days[d],U().days[d]?.config||profileNow());
function spark(points){
 if(points.length<2)return '';
 let hi=Math.max(...points),lo=Math.min(...points);
 let path=points.map((n,i)=>[i*98/(points.length-1),47-(n-lo)/(hi-lo||1)*40]);
 return `<svg class="trend" width="104" height="59" viewBox="-2 -3 107 63"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#ffc15b" stop-opacity=".38"/><stop offset="1" stop-color="#ffc15b" stop-opacity="0"/></linearGradient></defs><path d="M${path.join(' L')}V56H0Z" fill="url(#shade)"/><polyline points="${path.join(' ')}" fill="none" stroke="#ffb946" stroke-width="2.2" stroke-linejoin="round"/><circle cx="98" cy="${path.at(-1)[1]}" r="3.5" fill="#ffb946"/></svg>`
}
function home(){
 let p=profileNow(),r=U().days[ds],list=daysFor(mo),last=list.filter(d=>d<=ds&&!sDay(d).closed).at(-1),s=last?sDay(last):{},tot=daysIn(mo),last7=list.filter(d=>d<=ds).slice(-7).map(d=>sDay(d).total).filter(has);
 let card=last?`<div class="dark"><div class="spread"><small>${md(last)} · ${ds===last?'当日':'最近'}营业收入</small>${button('openDay:'+last,'查看日报','text','','ChevronRight')}</div><div class="number"><span>¥</span>${cash(s.total)}</div>${spark(last7)}<div class="pair"><div><small>${isB(p)?'接待':'堂食'}人次</small><b class="num">${money(s.n)}</b></div><div><small>人均消费（元）</small><b class="num">${money(s.price,2)}</b></div>${isB(p)?'<div><small>开席场次</small><b>'+money(s.c)+'</b></div>':''}</div></div>`:`<div class="dark"><small>${md(ds)} · 收市填报</small><h2 class="mt">等待首份经营简报</h2><div class="small mt8">提交日结数据后即可预览、导出日报。</div></div>`;
 paint(header()+`<main class="work"><div class="spread home-title"><div class="grow"><small>${esc(p.hotel)}${isDemo()?' · 示例':''}</small><div>${button('units',esc(p.unit),'','','ChevronDown')}</div></div>${ico('mine','UserRound','我的')}</div>${card}
 <div class="headline mt8">${pickDate()}<small>${r?'已提交':U().draft[ds]?'草稿已保存':'待填报'}</small></div><div class="stack" style="gap:10px">${full(r?'seeDay':'startDaily',r?'预览当日日报':U().draft[ds]?'继续填写简报':'填写每日简报',r?'FileChartColumn':'PenLine')}${r?button('startDaily','修改当日简报','text','SquarePen'):'<div class="quick">'+button('voice','语音填报','','Mic')+button('photo','拍照识别','','Camera')+'</div>'}</div>
 ${title('本月经营',pickDate(true))}${panel(`<div class="spread"><b>简报进度</b><small><b class="fg">${list.length}</b> / ${tot} 天</small></div><div class="progressbar"><div style="width:${list.length/tot*100}%"></div></div><div class="mt"></div>`+line('startSupp','月度补充','CalendarDays',(U().net[mo]||db.hotelNet[hotelNetKey()])?'已补充':'月结后填写')+line('seeMonth','经营月报','FileChartColumn',list.length===tot?'查看报告':'查看进度'),'')}${isDemo()?'<div class="center tiny mt">模拟营业日 · '+pretty(ds)+'</div>':''}</main>`+bottom())
}
function unitList(){
 modal('切换经营单元',Object.keys(db.units).filter(x=>isDemo()?['r','b'].includes(x):db.users.includes(x)).map(x=>line('unit:'+x,esc(db.units[x].p.unit),'Utensils',unit===x?'使用中':'',esc(db.units[x].p.hotel))).join('')+(isDemo()?'':full('newUnit','添加经营单元','Plus','alt')))
}
function mine(){
 let p=profileNow();paint(header('我的')+`<main><div class="row py">${sym('UserRound',25)}<div><h2>${esc(p.manager)}</h2><small>${esc(p.role)} · ${esc(p.hotel)}</small></div></div>${title('共享数据',badge('免费订阅'))}${panel(line('units',esc(p.unit),'Store','切换')+line('editProfile','酒店与餐厅档案','NotebookPen',isDemo()?'示例':'维护')+line('rules','数据使用说明','ShieldCheck'),'pad0')}${title('体验设置')}${panel(line('sceneMenu','切换示例场景','Settings2')+line('exit','退出登录','LogOut'),'pad0')}<p class="small mt">仅作本机演示，未连接真实酒店账号或云端报送服务。请勿录入敏感资料。</p></main>`+bottom())
}
function reports(){
 let list=daysFor(mo).reverse();
 paint(header('经营报告')+`<main><div class="spread mb">${pickDate(true)}${button('units',esc(profileNow().unit),'text','','ChevronDown')}</div>${toggles('typeTab',[['day','日报'],['month','月报']],homeTab)}<div class="mt"></div>
 ${homeTab==='month'?panel(line('seeMonth',monthLabel(mo)+'经营月报','FileChartColumn','',list.length+' 天已报 · '+((U().net[mo]||db.hotelNet[hotelNetKey()])?'已补充净收益':'未补充净收益'))+line('startSupp','月度补充','CalendarDays',(U().net[mo]||db.hotelNet[hotelNetKey()])?'修改':'填写'),'pad0'):list.length?panel(list.map(d=>line('openDay:'+d,md(d),'FileText',sDay(d).closed?'未营业':sDay(d).total==null?'数据不完整':'¥ '+cash(sDay(d).total))).join(''),'pad0'):note('该月还没有已提交的简报，可在工作台选择营业日后填报。')}</main>`+bottom())
}
function startDaily(){
 beforeReport=null; let p=profileNow(),b=isB(p),r=U().draft[ds]||U().days[ds],keys=['sales','n',...(b?['c']:[])];
 let detail=keys.filter(k=>p[k+'Mode']==='有明细');
 entry=clone(r||{status:'open',mode:detail.length===0?'day':detail.length===keys.length?'detail':'mix',parts:detail});
 if(!entry.parts)entry.parts=detail;
 go('daily')
}
function saveDraft(){U().draft[ds]=clone(entry);persist()}
function labels(b){return b?{sales:'宴会收入',c:'开席场次',n:'接待人次'}:{sales:'堂食收入',n:'堂食人次'}}
function available(){
 let p=profileNow(),keys=labels(isB(p));
 for(let k of Object.keys(keys))if(p[k+'Mode']==='无记录'&&!entry.showAll&&!Object.keys(entry).some(n=>n.endsWith('_'+k)&&has(entry[n])))delete keys[k];
 return keys
}
function partsNow(){return entry.mode==='detail'?Object.keys(available()):entry.mode==='mix'?entry.parts.filter(k=>k in available()):[]}
function detailInput(k,t,v,num){return `<input aria-label="${esc(t)}" data-k="${k}" value="${esc(v)}" inputmode="none" readonly aria-haspopup="dialog" data-n="${num?'numeric':'decimal'}" ${num?'':'data-money'} enterkeyhint="next" maxlength="12" placeholder="—">`}
function daily(keep){
 let p=profileNow(),b=isB(p),r=entry,parts=partsNow(),ls=b?types:meals,all=available(),isOpen=r.status==='open';
 let inputs=Object.entries(all).filter(([k])=>!parts.includes(k)).map(([k,t])=>inp('_'+k,t,r['_'+k],k==='sales'?'decimal':'numeric',k==='sales'?'元':k==='c'?'场':'人次','未填')).join('');
 const ids=ls.map((_,i)=>i).filter(i=>b||p.meals.includes(ls[i])||!p.meals.length||has(r[i+'_sales'])||has(r[i+'_n']));
 function grid(cols){return `<div class="detailGrid" style="--cols:${cols.length}"><small>${b?'类型':'餐段'}</small>${cols.map(k=>'<small>'+({sales:'收入 · 元',n:'人次',c:'场次',peak:'高峰实坐',open:'开放餐位'})[k]+'</small>').join('')}${ids.map(i=>'<span>'+ls[i]+'</span>'+cols.map(k=>detailInput(i+'_'+k,ls[i]+' · '+(all[k]||({peak:'高峰实坐',open:'开放餐位'})[k]),r[i+'_'+k],k!=='sales')).join('')).join('')}</div>`}
 let extra=!b&&p.extra!=='无此业务'?inp('_extra','外卖及送餐',r._extra,'decimal','元','未填'):'';
 let content=isOpen?`
 ${title('日结数据',button('simpleRules','填报口径','text','CircleHelp'))}
 ${Object.keys(all).length< Object.keys(labels(b)).length?button('showAll','补录建档时无记录的项目','minor','Plus'):''}
 ${toggles('dailyMode',[['day','全天数'],['detail',b?'按类型':'分餐段'],['mix','混合填']],r.mode)}
 ${r.mode==='mix'?chip('parts',b?'按类型填的项目':'分餐段填的项目',Object.values(all),{parts:r.parts.map(k=>all[k])},true):''}
 <div class="mt8"></div>${panel(inputs+(parts.length?grid(parts):'')+extra+'<div class="cashbar"><b>营业收入合计</b><span id="running" class="num"></span></div>','pad0')}
 ${b?'<div class="tagline">只填当天发生的类型。缺项请在备注中说明。</div>':''}`:
 r.status==='empty'&&!b?panel('<small>堂食人次记为 0，收入仍按日结表填写。</small>'+inp('_sales','堂食收入',r._sales,'decimal','元','未填')+extra):note(r.status==='closed'?'标记为未营业，收入与人次不计入营业日。':'确认全天无宴会、无宴会收入，场次和人次记为 0。');
 let opt=b?'<div class="spread"><small>场租口径</small>'+button('rent',(r.rent||p.rent||'不确定'),'text','','ChevronDown')+'</div>':isOpen?'<details '+(r.expanded?'open':'')+' id="peaks"><summary>高峰实坐与餐位变动（选填）</summary><small>只抄已有记录，开放餐位沿用建档数。</small>'+grid(['peak','open'])+'</details>':'';
 paint(header('每日经营简报','leaveDay')+`<main><div class="spread"><b>${esc(p.unit)}</b>${pickDate()}</div>${toggles('dayState',[['open','正常营业'],['empty',b?'无宴会':'营业无客'],['closed','未营业']],r.status)}<div class="mt8"></div>${content}<div class="mt8"></div>${panel(opt+'<details '+(r.comment?'open':'')+'><summary>特殊情况（选填）</summary><textarea class="fieldText mb" maxlength="150" rows="2" data-k="comment" placeholder="如临时停业、部分数据缺失">${esc(r.comment)}</textarea></details>','pad0')}<p class="tiny mt8">收市后照抄日结。确认零值填 0，没有记录留空。</p></main>`+foot((isOpen?button('voice','语音','miniBtn','Mic')+button('photo','拍照','miniBtn','Camera'):'')+button('saveDay','存草稿','miniBtn','Save')+full('reviewDay',U().days[ds]?'核对修改':'核对并提交','ClipboardCheck')),keep);
 running()
}
function cleanEntry(r=entry){
 let b=kind()==='b',parts=partsNow();
 let out={status:r.status,mode:r.mode,parts,comment:r.comment||'',rent:b?r.rent||profileNow().rent:undefined};
 if(r.status==='closed'||(r.status==='empty'&&b))return out;
 for(let [k,v] of Object.entries(r)){
  if(!/^\d?_(sales|n|c|extra|peak|open)$/.test(k)||!has(v))continue;
  let [i,t]=k.split('_');
  if(t==='extra'){if(!b&&profileNow().extra!=='无此业务')out[k]=Number(v);continue}
  if(r.status==='empty'){if(k==='_sales')out[k]=+v;continue}
  if(t==='open'||t==='peak'){if(!b)out[k]=+v;continue}
  if(parts.includes(t)===!!i)out[k]=+v
 }
 return out
}
function running(draft=entry){let x=$('#running');if(x){let s=summary(cleanEntry(draft),profileNow());x.innerText=s.total==null?'待补全':'¥ '+cash(s.total)}}
function reviewDay(){
 if(!checkNums())return;
 let r=cleanEntry(),p=profileNow(),b=isB(p),s=summary(r,p);
 if(r.status==='open'&&!Object.keys(r).some(k=>/_((sales)|n|c|extra)$/.test(k)))return toast('至少填写一项日结数据');
 for(let x of s.rows)if(!b&&((x.cap===0)||(x.peak!=null&&((x.cap!=null&&x.peak>x.cap)||(x.n!=null&&x.peak>x.n)))))return toast(x.name+'的实坐人数或餐位有误，请核对');
 if(b&&s.c===0&&(s.rev>0||s.n>0))return toast('有宴会收入或接待人次，请核对开席场次');
 let missing=!s.closed&&(s.total==null||s.n==null||(b&&s.c==null));
 modal('核对每日简报',`<p>${esc(p.unit)} · ${pretty(ds)}</p>${row('营业状态',s.closed?'未营业':r.status==='empty'?(b?'无宴会':'营业无客'):'正常营业')}${s.closed?'':row('营业收入（元）',cash(s.total))+row('接待人次',money(s.n))+(b?row('开席场次',money(s.c))+row('场租口径',esc(r.rent)):row('人均消费（元）',money(s.price,2)))}${missing?note('部分数字缺失，日报对应指标会留空。',true):''}${U().days[ds]?note('已存在该日记录，确认后将替换并更新报告。',true):''}${full('submitDay','确认提交，预览日报','Check')}${button('hide','返回修改','text full')}`)
}
function submitDay(){
 let r=cleanEntry();r.config=clone(profileNow());U().days[ds]=r;delete U().draft[ds];persist();exampleReport=false;returnTo='home';go('dayrep')
}
function previewNet(v){
 const label=app.querySelector('.stat b');
 if(label) label.textContent=has(v)&&validateNum(v)?(fin.minus?'−':'')+'¥ '+cash(+v):'—'
}
function storeFin(){U().fin[mo]=clone(fin);persist()}
function startSupp(){
 beforeReport=null; const o=U().fin[mo]||U().net[mo]||db.hotelNet[hotelNetKey()];
 fin=o?clone(o):{scope:'本单元',val:'',minus:false};
 go('supp')
}
function supp(keep){
 let p=profileNow();
 paint(header('月度经营成果补充','home')+`<main><div class="spread mb"><b>${esc(p.hotel)}</b>${pickDate(true)}</div>${panel('<small>核算范围</small><div class="mt8">'+toggles('netScope',[['本单元',esc(p.unit)],['酒店餐饮整体','酒店餐饮整体']],fin.scope)+'</div><p class="tagline">'+(fin.scope==='本单元'?'仅填本经营单元，不含其他餐厅。':'只报一次整体数，不与分店数据相加。')+'</p>')}
 ${title('本月经营净收益',badge('不计折旧'))}${panel(toggles('sign',[['plus','盈利或持平'],['minus','亏损']],fin.minus?'minus':'plus')+'<div class="mt8"></div>'+inp('val',fin.minus?'亏损金额':'净收益',fin.val,'decimal','元','输入金额')+row('确认金额',has(fin.val)&&validateNum(fin.val)?(fin.minus?'−':'')+'¥ '+cash(+fin.val):'—')+'<p class="tiny">按财务确认的金额填写，收支相抵填 0。</p>')}
 <div class="quick mt8">${button('voice','语音输入','','Mic')}${button('photo','拍照识别','','Camera')}</div><div class="mt8"></div>
 ${isDemo()&&fin.scope==='本单元'?button('exampleNet','使用 11 月示例净收益','text full','Sparkles'):''}
 ${note('按同一核算范围，用不含增值税的营业收入扣减经营成本与费用。尚未结账可先查看收入月报。')}
 ${button('seeMonth','暂不补充，预览月报','text full','','ChevronRight')}</main>`+foot(full('reviewNet','核对并预览月报','FileChartColumn')),keep)
}
function hotelNetKey(){return profileNow().hotel+'|'+mo+(isDemo()?'|demo':'')}
function reviewNet(){
 if(!checkNums())return;
 if(!has(fin.val))return toast('请填入净收益，或选择暂不补充');
 modal('确认经营净收益',row('核算月份',monthLabel(mo))+row('核算范围',fin.scope==='本单元'?esc(profileNow().unit):'酒店餐饮整体')+row('净收益（元）',(fin.minus?'−':'')+cash(+fin.val))+((fin.scope==='本单元'?U().net[mo]:db.hotelNet[hotelNetKey()])?note('已有该月记录，确认后将替换。',true):'')+full('submitNet','确认保存，预览月报')+button('hide','返回修改','text full'))
}
function submitNet(){if(fin.scope==='本单元')U().net[mo]=clone(fin);else db.hotelNet[hotelNetKey()]=clone(fin);delete U().fin[mo];persist();exampleReport=false;returnTo='home';go('monthrep')}
function amt(o){return o&&has(o.val)?(o.minus?-1:1)*Number(o.val):null}
const colors=['#285aa9','#f29600','#6594d5','#405b87','#b5641c'];
function result(month){
 const p=exampleReport?S(kind()):profileNow(),b=isB(p),u=U(),data=exampleReport?samples[kind()]:u.days;
 let dates=month?Object.keys(data).filter(d=>d.startsWith(mo)).sort():data[ds]?[ds]:[],ls=b?types:meals;
 let stats=dates.map(d=>summary(data[d],data[d].config||p)),open=stats.filter(s=>!s.closed),nDays=month?daysIn(mo):1,all=dates.length===nDays;
 let amount=k=>sum(open.map(r=>r[k])),total=amount('total'),rev=amount('rev'),n=amount('n'),c=amount('c'),extra=amount('extra'),price=ratio(rev,n),net=month?(exampleReport?(b?251454:194615):amt(u.net[mo])):null;
 const quality=total!=null&&(month?all:true);
 let blocks=[],title=month?'月度经营报告':'每日经营报告',period=month?monthLabel(mo):pretty(ds);
 let add=(heading,headers,rows,info='')=>blocks.push({heading,headers,rows,info});
 let metric=(heading,rows,info='')=>add(heading,null,rows,info);
 let noteText=month?'已报 '+dates.length+' / '+nDays+' 天，营业 '+open.length+' 天'+(all?'':'，仅汇总已报日'):!dates.length?'尚未填报':!open.length?'未营业':data[ds].status==='empty'?(b?'无宴会':'营业无客'):'收市日结';
 if(open.length){
  metric(b?'宴会经营':'收入构成',b?[['开席场次',money(c)],['场均收入（元）',money(ratio(rev,c),2)],['场租口径',Array.from(new Set(dates.filter(d=>data[d].status!=='closed').map(d=>data[d].rent||p.rent||'不确定'))).join('、')]]:[['堂食收入（元）',cash(rev)],['外卖及送餐（元）',cash(extra)],['人均消费（元）',money(price,2)]]);
  let rr=[],dist=[];
  for(let i=0;i<4;i++){
   let sub=open.map(x=>x.rows.find(r=>r.i===i)).filter(Boolean);
   if(!sub.length||!sub.some(z=>has(z.rev)||has(z.n)||has(z.c)))continue;
   let t=k=>sum(sub.map(r=>r[k])),v=t('rev'),nb=t('n');
   rr.push([ls[i],cash(v),money(nb),b?money(t('c')):money(ratio(v,nb),2)]);
   if(v>0)dist.push([ls[i],v])
  }
  let hasFull=dist.length&&total>0&&sum(dist.map(z=>z[1]))===rev;
  if(hasFull&&extra>0)dist.push(['非堂食',extra]);
  if(rr.length){
   add(b?'宴会类型':'分餐段表现',[b?'类型':'餐段','收入（元）','人次',b?'场次':'人均（元）'],rr,!hasFull&&month?'仅统计有明细的日期。':'');
   if(hasFull)blocks.at(-1).dist=dist;
  }
  let seat=nu(p.seats),area=p.prec==='暂缺'?null:nu(p.area);
  let allRows=open.flatMap(v=>v.rows),observed=allRows.filter(x=>x.peak!=null&&x.cap>0),turn=allRows.filter(x=>x.n!=null&&x.cap>0);
  let cap=[];
  if(!b&&observed.length)cap.push(['高峰上座率 · '+observed.length+' 个餐段',rate(ratio(sum(observed.map(x=>x.peak)),sum(observed.map(x=>x.cap))))]);
  if(!b&&turn.length)cap.push(['餐位周转（次 / 餐段）',money(ratio(sum(turn.map(x=>x.n)),sum(turn.map(x=>x.cap))),2)]);
  if(quality&&seat&&!b)cap.push(['单座收入（元）',money(total/seat,2)]);
  if(quality&&area)cap.push(['坪效（元/㎡）'+(p.prec==='估算'?' · 估算':''),money(total/area,2)]);
  if(cap.length)metric('经营效率',cap,observed.length?'仅使用有高峰实坐记录的餐段。':'');
  if(month){
   let parts=[['周一至周五',false],['周六及周日',true]].map(([name,w])=>{let ss=stats.filter((v,i)=>!v.closed&&[0,6].includes(new Date(dates[i]+'T12:00').getDay())===w);return [name,ss.length,cash(sum(ss.map(x=>x.total))),money(sum(ss.map(x=>x.n)))]});
   add('月内趋势',['时段','营业日','收入（元）','人次'],parts);
   blocks.at(-1).bars=Array.from({length:nDays},(_,i)=>stats[dates.indexOf(mo+'-'+String(i+1).padStart(2,'0'))]?.total??null)
  }
  if(isDemo()&&quality&&p.tier==='高端'&&p.city==='杭州'&&[venues[0],venues[4]].includes(p.kind)&&open.length===nDays){
   let peer=citySample[kind()][month&&mo==='2026-11'?'month':ds];
   if(peer&&(!month||mo==='2026-11')&&(!b||dates.every(d=>(data[d].rent||p.rent)==='仅餐饮'))){
    let compare=[['营业收入',cash(total),money(peer[0]),peer[0]>0?((total/peer[0]-1)>0?'+':'')+rate(total/peer[0]-1):'—'],['接待人次',money(n),money(peer[1]),n!=null&&peer[1]>0?rate(n/peer[1]-1):'—'],['人均消费',money(price,2),money(peer[2],2),price!=null&&peer[2]>0?rate(price/peer[2]-1):'—']];
    add('同城对标',['指标','本店','同城均值','差幅'],compare,'杭州同档同业态 8 家模拟样本，金额单位为元。')
   }
  }
 }
 if(month){
  let hotel=exampleReport?null:amt(db.hotelNet[hotelNetKey()]),eligible=p.scope==='本单元'&&p.basis==='财务决算'&&p.stage!=='最近改造'&&p.exclude==='已剔除'&&+p.invest>0;
  let vals=[['本单元净收益（元）',cash(net)],['经营净收益率',quality?rate(ratio(net,total)):'—']];
  if(eligible)vals.push(['单元投资（万元）',cash(+p.invest)],['月投资回报率',rate(ratio(net,p.invest*10000))]);
  if(hotel!=null)vals.push(['酒店餐饮整体净收益（元）',cash(hotel)]);
  metric('月度经营成果',vals,hotel!=null?'整体金额单列，不分摊或重复相加。':net==null?'未补充本单元净收益。':!eligible?'无同范围有效决算，暂不计算回报率。':'净收益不计折旧，回报率未年化。')
 }else if(data[ds]?.comment)metric('特殊情况',[],data[ds].comment);
 return {title,period,subtitle:p.hotel+' · '+p.unit,headline:month&&!all?'已报日营业收入':'营业收入',total,n,price,customer:b?'接待人次':'堂食人次',noteText,blocks,empty:!dates.length,demo:isDemo(),net}
}
function reportMarkup(x){
 return `<div class="spread"><small>${esc(x.period)}</small>${x.demo?badge('模拟数据'):badge('本机试填')}</div><h1 class="heading mt8">${esc(x.title)}</h1><div class="small mt8 mb">${esc(x.subtitle)}</div><div class="dark"><div class="spread"><small>${x.headline}（元）</small><small>${x.noteText}</small></div><div class="number">${cash(x.total)}</div><div class="pair"><div><small>${x.customer}</small><b>${money(x.n,x.peer?1:0)}</b></div><div><small>人均消费（元）</small><b>${money(x.price,2)}</b></div></div></div>`+
 x.blocks.map(z=>title(z.heading)+panel((z.dist?'<div class="chartbar">'+z.dist.map(([n,v],i)=>'<span style="flex:'+v+';background:'+colors[i]+'"></span>').join('')+'</div><div class="row" style="flex-wrap:wrap">'+z.dist.map(([n,v],i)=>'<small><i class="legend" style="background:'+colors[i]+'"></i>'+n+' '+Math.round(v/x.total*100)+'%</small>').join('')+'</div>':'')+(z.bars?'<div class="columns">'+z.bars.map((v,i)=>'<i class="'+(v==null?'nodata':[0,6].includes(new Date(mo+'-'+String(i+1).padStart(2,'0')+'T12:00').getDay())?'we':'')+'" style="height:'+(v==null?3:v/Math.max(...z.bars,1)*100)+'%" title="'+(i+1)+' 日 '+cash(v)+'"></i>').join('')+'</div><div class="spread tiny"><span>1 日</span><span>深色为周末</span><span>'+z.bars.length+' 日</span></div>':'')+(z.headers?'<table class="tbl"><thead><tr>'+z.headers.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+z.rows.map(r=>'<tr>'+r.map(q=>'<td>'+esc(q)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':z.rows.map(([k,v])=>row(esc(k),esc(v))).join(''))+(z.info?'<p class="tiny mt8">'+esc(z.info)+'</p>':''))).join('')+(x.demo&&exampleReport&&page==='monthrep'&&location.protocol!=='file:'?'<a class="paperFull mt" href="标准月报示例.pdf" target="_blank" rel="noopener">'+ic('BookOpen',19)+'打开 16 页标准月报示例'+ic('ExternalLink',16)+'</a>':'')+'<p class="tiny mt">缺失值以“—”显示，不按零计算。人均不含外卖和送餐。</p>'
}
let currentReport;
function reportView(month){
 let x=currentReport=result(month);
 let label=month?'经营月报':'经营日报';
 paint(header(label,'reportBack')+`<main class="report">${exampleReport?'<div class="mb">'+note('完整示例 · 采用 11 月模拟答卷，未覆盖你的试填记录。')+'</div>':''}${reportMarkup(x)}${month&&!exampleReport&&x.net==null?button('startSupp','填写月度补充','text full','','ChevronRight'):''}</main>`+foot(full(month?'startSupp':'startDaily',month?'月度补充':exampleReport?'试填简报':'修改简报','','alt')+full('pdf','导出 PDF','Download','',x.empty&&x.net==null?'disabled':'')))
}
function dayShift(d,delta){let x=new Date(d+'T12:00');x.setDate(x.getDate()+delta);return iso(x)}
function nextMonth(d){let x=new Date(d+'T12:00'),n=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+1);x.setDate(Math.min(n,daysIn(iso(x).slice(0,7))));return iso(x)}
function scenario(v){
 role='paid';
 if(v==='active')db.sub={start:today(),end:nextMonth(today())};
 else if(v==='past')db.sub={start:dayShift(today(),-35),end:dayShift(today(),-4)};
 else db.sub=null;
 persist();go('subscription')
}
function subscription(){
 let active=valid(),o=db.sub,ending=o?dayShift(o.end,-1):'',name=active?'订阅有效':!o?'尚未订阅':o.start>today()?'尚未生效':'订阅已到期';
 paint(header('订阅管理','login')+`<main><div class="dark"><div class="spread"><small>非共享账号</small>${badge('按月订阅')}</div><h1 style="margin:22px 0 9px">${name}</h1><div class="small">${o?'有效期 '+o.start+' 至 '+ending:'订阅后可查看匿名行业报告'}</div></div>
 ${title('行业报告订阅')}${panel(row('订阅周期','1 个月')+row('订阅费用','演示不扣款')+row('本店经营数据','无需上传')+row('查看范围','匿名行业日报和月报')+row('续订方式','手动续订'))}
 <p class="small mt mb">价格以正式订阅页为准。有效期截至到期日 23:59，过期后须续订才能查看和导出报告。</p>
 ${active?full('market','查看行业报告','ChartNoAxesColumn')+button('buy','续订一个月（演示）','text full'):full('buy',o?'续订一个月（演示）':'订阅一个月（演示）','CreditCard')}
 ${button('sceneMenu','切换演示状态','text full','Settings2')}</main>`+bottom('subscription'))
}
function buy(){
 let start=valid()?db.sub.end:today(),end=nextMonth(start);
 modal('确认模拟订阅',row('周期','1 个月')+row('开始日期',start)+row('有效至',dayShift(end,-1))+note('仅在此设备模拟有效期，不发起付款或自动续费。')+full('pay','确认体验，查看行业报告')+button('hide','取消','text full'))
}
function market(){
 paint(header('行业报告')+`<main><div class="spread mb">${badge('匿名行业样本')}<small>有效至 ${dayShift(db.sub.end,-1)}</small></div><h1>杭州 · 高端酒店</h1><div class="tagline">8 家同业态样本 · 2026 年 11 月模拟数据</div>${toggles('sector',[['r','全日餐厅'],['b','宴会厅']],sourceType)}${title('月度报告')}${panel(line('industry:month','11 月行业月报','FileChartColumn','预览','同城均值 · 收入结构'),'pad0')}${title('每日报告')}${panel(Object.keys(samples[sourceType]).reverse().map(d=>line('industry:'+d,md(d)+' 行业日报','FileText','预览')).join(''),'pad0')}</main>`+bottom('market'))
}
let peerDate='month';
function marketReport(){
 if(!valid())return go('subscription');
 let b=sourceType==='b',z=citySample[sourceType][peerDate],names=b?types:meals,mm=peerDate==='month';
 let rr=names.map((n,i)=>[n,z[5+i]]).filter(x=>x[1]>0);
 if(z[4]>0)rr.push(['非堂食',z[4]]);
 let x=currentReport={title:'行业经营'+(mm?'月报':'日报'),period:mm?'2026 年 11 月':pretty(peerDate),subtitle:'杭州 · 高端酒店 · '+(b?'宴会厅':'全日餐厅'),headline:'店均营业收入',noteText:'8 家同城样本',total:z[0],n:z[1],price:z[2],customer:'店均接待人次',demo:true,peer:true,blocks:[{heading:'店均收入构成',dist:rr,headers:['项目','收入（元）','占比'],rows:rr.map(([n,v])=>[n,money(v,2),rate(ratio(v,z[0]))]),info:'仅展示同档同业态汇总。单日无活动的宴会厅按确认零值统计。'},{heading:'样本说明',rows:[['参与酒店','8 家'],['统计期间',mm?'30 天':'1 天'],...(b?[['平均场次',money(z[3],1)]]:[])],info:'人均为有效样本的单店算术平均。有效酒店不足 5 家时不显示该指标。'}]};
 paint(header('行业报告','market')+'<main class="report">'+reportMarkup(x)+'</main>'+foot(full('pdf','导出 PDF','Download')))
}
function datePicker(month=false){
 let v=month?mo:ds;
 modal(month?'选择月份':'选择营业日',when(v,month)+(month?'':'<p>按日结营业日填报，跨午夜可改选前一天。</p><div class="quick">'+button('pickDate:'+dayShift(capDate(),-1),'前一天','action alt')+button('pickDate:'+capDate(),isDemo()?'示例当日':'今天','action alt')+'</div>')+full(month?'setMonth':'setDate','确认选择'))
}
function setPeriod(v,m){
 if(!v||v>(m?capDate().slice(0,7):capDate())||v<'2020-01'||!$('#period')?.checkValidity())return toast('请选择有效期间，不能晚于当前营业日');
 if(page==='daily')saveDraft();
 if(page==='supp'){U().fin[mo]=clone(fin);persist()}
 hide();
 mo=v.slice(0,7);
 if(!m)ds=v;
 else if(ds.slice(0,7)!==mo)ds=mo===capDate().slice(0,7)?capDate():mo+'-'+daysIn(mo);
 if(page==='daily')return startDaily();if(page==='supp')return startSupp();go(page)
}
function moneyText(n){return Number(n).toFixed(2).replace(/\.00$/,'')}
let proposed,photoUrl='',listening=false;
function readSheet(photo=false,text='',msg=''){
 modal(photo?'核对报表文字':'语音输入',`<p>${page==='supp'?'例如，经营净收益 194615 元。':kind()==='b'?'例如，宴会收入 18720 元，开席 1 场，接待 90 人。':'例如，堂食收入 39405 元，堂食 324 人，外卖 1643 元。'}</p>${photo&&photoUrl?'<img id="ocrImg" alt="待核对的报表" src="'+photoUrl+'">':''}${!photo?'<div id="voiceCtl">'+full('listen','开始说话','Mic','alt')+'</div>':''}<div id="asrTip" class="tagline">${msg||(!photo?'可用手机键盘听写。浏览器语音服务可能联网，请勿口述敏感信息。':'先核对文字，金额和人次均可修改。')}</div><textarea aria-label="待识别文字" id="words" class="fieldText" rows="4" placeholder="也可以直接粘贴文字">${esc(text)}</textarea><div class="spread">${button('sampleWords','填入示例文字','text','Sparkles')}${photo?button('photo','重新选择','text','Camera'):''}</div>${full('parse','提取数字并核对','ScanText')}`)
}
function speech(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const tip=$('#asrTip');if(!Speech){tip.innerText='当前浏览器不支持直接听写，请点下方输入框使用手机键盘麦克风。';return}
 if(rec){rec.stop();return}
 let r=rec=new Speech(),dest=$('#words'),start=dest.value;
 r.lang='zh-CN';r.interimResults=true;r.continuous=false;
 r.onstart=()=>{$('#voiceCtl').innerHTML='<div class="pulse">'+[1,2,3,4,5,6,7,8,9].map(i=>'<i style="animation-delay:-'+(i*.3)+'s"></i>').join('')+'</div>'+full('listen','结束听写','StopCircle','alt');tip.innerText='正在听写，请说项目和数字。'};
 r.onresult=e=>{dest.value=start+Array.from(e.results).map(v=>v[0].transcript).join('')};
 r.onerror=()=>{tip.innerText='听写不可用，请检查麦克风权限，或使用手机键盘的听写功能。'};
 r.onend=()=>{if(rec!==r)return;rec=null;$('#voiceCtl').innerHTML=full('listen','继续听写','Mic','alt');if(tip.innerText.startsWith('正在'))tip.innerText=dest.value?'请核对文字后提取数字。':'未听清，请重试或使用手机键盘听写。'};
 try{r.start()}catch{rec=null;tip.innerText='无法启动听写，请使用系统输入法。'}
}
function sampleText(){return page==='supp'?'经营净收益 '+(kind()==='b'?251454:194615)+' 元':kind()==='b'?'会议会展收入 18720 元，开席 1 场，接待 90 人次':'堂食收入 39405 元，堂食人次 324，外卖及送餐 1643 元'}
function photo(){
 modal(page==='supp'?'识别月结报表':'识别日结报表','<p>拍摄正面、清晰的报表，保留项目名称和数字。请遮挡姓名、账号等敏感信息。</p>'+line('camera','打开相机','Camera')+line('album','从相册选择','ImagePlus')+(page==='daily'&&kind()==='r'?line('samplePhoto','识别示例报表','ScanLine','','使用本机文字识别'):'')+'<div class="tiny mt">图片在当前浏览器识别，不会上传。仅用模拟数据试填，识别后请核对。</div>')
}
async function recognize(file){
 if(!file)return;
 if(file.size>24e6||!file.type.startsWith('image/'))return toast('请选择 24 MB 以内的报表图片');
 modal('正在识别报表','<p>正在本机读取文字，首次需下载识别文件，请稍候。</p>'+button('hide','取消','text full'));
 const job=activeJob;
 let worker,timer;
 try{
  const bit=await createImageBitmap(file),can=document.createElement('canvas');
  const sc=Math.min(1,2300/Math.max(bit.width,bit.height));
  can.width=bit.width*sc;can.height=bit.height*sc;
  const ctx=can.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,can.width,can.height);
  ctx.drawImage(bit,0,0,can.width,can.height);bit.close();
  const blob=await new Promise(ok=>can.toBlob(ok,'image/png'));
  if(job!==activeJob)return;

  // Pages has no Mac Vision service. Load the bundled Chinese model on demand.
  const base=new URL('ocr/',document.baseURI).href;
  const {default:ocr}=await import('./ocr/tesseract.esm.min.js');
  if(job!==activeJob)return;
  const text=await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(new Error('OCR timeout')),75000);
   ocr.createWorker('chi_sim',1,{
    workerPath:base+'worker.min.js',workerBlobURL:false,
    corePath:base+'tesseract-core-lstm.wasm.js',langPath:base,
    cacheMethod:'none',errorHandler:reject
   }).then(async w=>{
    if(job!==activeJob){await w.terminate();return resolve('')}
    worker=w;
    const {data}=await w.recognize(blob);
    resolve(data.text)
   }).catch(reject)
  });
  if(job!==activeJob)return;
  if(!text.trim())throw new Error('No text');
  photoUrl=URL.createObjectURL(blob);
  // Remove OCR spaces between Chinese characters only. Keep separate numeric columns.
  readSheet(true,text.replace(/([一-龥])[ \t]+(?=[一-龥])/g,'$1').replace(/[“”]/g,'').trim())
 }catch{
  if(job===activeJob)modal('未能识别报表','<p>请检查网络，换一张清晰照片重试，也可以手工填报。原数字已保留。</p>'+full('photo','重新选择图片','Camera')+button('hide','返回手填','text full'))
 }finally{
  clearTimeout(timer);
  if(worker)await worker.terminate()
 }
}
function cnNum(s){
 let digits='零一二三四五六七八九',n=0,x=0,t=0;
 s=s.replaceAll('两','二').replaceAll('〇','零');
 if(!/[十百千万]/.test(s))return [...s].map(c=>digits.indexOf(c)).join('');
 for(let k of s){if(k==='万'){t+=(n+x)*10000;n=x=0}else if('十百千'.includes(k)){n+=(x||1)*({十:10,百:100,千:1000})[k];x=0}else{x=digits.indexOf(k)}}
 return t+n+x
}
function parseInput(text,monthly,b){
 let cleaned=text.normalize('NFKC').replace(/(\d+(?:\.\d+)?)\s*万/g,(_,n)=>String(Math.round(Number(n)*1000000)/100)).replace(/[零〇一二两三四五六七八九十百千万]+/g,s=>cnNum(s)).replace(/(?<=\d),(?=\d{3}(?!\d))/g,'').replace(/(\d)点(\d)/g,'$1.$2').replace(/[\s:：¥￥元]/g,' ').replace(/ +/g,' ');
 let data={},scope='',ls=b?types:meals;
 if(monthly){let mt=cleaned.match(/(净收益|净利润|亏损|盈利)[为额约 ]*([-−]?\s*[\d.]+)/);if(mt)data.val=[/亏损|[-−]/.test(mt[0])?'亏损金额':'经营净收益',mt[2].replace(/[-−\s]/g,''),/亏损|[-−]/.test(mt[0])];return data}
 cleaned=cleaned.replace(/(早餐|午餐|晚餐|夜宵)\s+(\d+(?:\.\d+)?)\s+(\d+)(?=\s|$)/g,'$1收入$2人次$3').replace(/(婚宴|会议会展|社交宴请|政府及其他)\s+(\d+(?:\.\d+)?)\s+(\d+)\s+(\d+)(?=\s|$)/g,'$1收入$2场次$3人次$4');
 let re=/(早餐|午餐|晚餐|夜宵|婚宴|会议(?:会展)?|会展|社交(?:宴请)?|政府(?:及其他)?|其他|全天|外卖(?:及送餐)?|非堂食|送餐|堂食|宴会|开席|接待|就餐|人数|人次|场次|收入|高峰实坐|高峰|开放餐位|[-−]?\d+(?:\.\d+)?|人|场)/g;
 let tokens=cleaned.match(re)||[],metric='',totals=false;
 for(let [idx,k] of tokens.entries()){
  if(/^[\d−-]/.test(k)){
   let next=tokens[idx+1];
   if((!metric||metric==='sales'&&tokens[idx-1]!=='收入')&&'人次 人数 场次 人 场'.split(' ').includes(next)&&!/^\d/.test(tokens[idx+2]||''))metric=next.startsWith('场')?'c':'n';
   if(!metric&&scope!==''&&ls.some(z=>z.includes(tokens[idx-1])))metric='sales';
   if(!metric||(!b&&metric==='c')||(b&&['peak','open','extra'].includes(metric)))continue;
   let a=metric==='extra'?'_extra':scope+'_'+metric;
   let txt=({sales:b?'宴会收入':'堂食收入',n:'人次',extra:'外卖及送餐',c:'场次',peak:'高峰实坐',open:'开放餐位'})[metric];
   if(data[a]){metric='';continue}
   data[a]=[(scope!==''&&metric!=='extra'?ls[+scope]+' · ':'')+txt,k];metric='';
   if((next==='人'||next==='场'||next==='人次'||next==='场次')&&!/^\d/.test(tokens[idx+2]||''))tokens[idx+1]='';
   continue
  }
  if(!k)continue;
  let i=ls.findIndex(t=>t.includes(k));
  if(i>=0){scope=String(i);metric='';continue}
  if(k==='全天'){scope='';metric='';continue}
  if(['外卖','送餐','外卖及送餐','非堂食'].includes(k)){if(!b)metric='extra';continue}
  if(['人数','人次','人','接待','就餐'].includes(k))metric='n';
  else if(['开席','场次','场'].includes(k))metric='c';
  else if(k.startsWith('高峰'))metric='peak';
  else if(k==='开放餐位')metric='open';
  else if(metric!=='extra')metric='sales'
 }
 return data
}
function parseReview(){
 const words=$('#words').value;
 proposed=parseInput(words,page==='supp',kind()==='b');
 for(let k in proposed)if((k==='_extra'&&profileNow().extra==='无此业务')||/^_(peak|open)$/.test(k))delete proposed[k];
 if(!Object.keys(proposed).length){$('#asrTip').innerText='未找到对应项目，请按“项目名 + 数字”重新输入。原数据保留。';return}
 modal('核对识别结果','<p>只填入下列项目。核对后可改数字，清空即跳过。已有同名项目将被替换。</p>'+Object.entries(proposed).map(([k,[name,v]])=>inp(k,name,v,/_(n|c|peak|open)$/.test(k)?'numeric':'decimal','','跳过')).join('')+full('useParsed','确认填入','Check')+button('hide','取消','text full'))
}
function useParsed(){
 let newValues={};
 for(let el of layer.querySelectorAll('[data-k]')){
  if(!has(el.value))continue;
  if(!validateNum(el.value,el.dataset.n))return showError('请核对数字格式，金额最多两位小数',el);
  newValues[el.dataset.k]=el.value
 }
 if(!Object.keys(newValues).length)return toast('没有可以填入的数字');
 if(page==='supp'){fin.minus=proposed.val[2];fin.val=newValues.val;storeFin();go('supp');return}
 let keys=Object.keys(newValues),options=Object.keys(labels(kind()==='b')),parts=new Set(partsNow());
 for(let k of options){
  let detail=keys.some(x=>/^\d/.test(x)&&x.endsWith('_'+k));
  if(detail)parts.add(k);
  else if(has(newValues['_'+k]))parts.delete(k)
 }
 Object.assign(entry,newValues,{status:'open',parts:[...parts],mode:parts.size===options.length?'detail':parts.size?'mix':'day'});
 entry.expanded=keys.some(k=>/_(peak|open)$/.test(k));
 saveDraft();go('daily');toast('已填入草稿，请核对后提交')
}
function pdfBytes(jpegs){
 const enc=new TextEncoder(),file=[],offsets=[0];let length=0;
 function put(x){const bytes=typeof x==='string'?enc.encode(x):x;file.push(bytes);length+=bytes.length}
 function obj(n,s){offsets[n]=length;put(n+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n%äöü\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+jpegs.length+' /Kids ['+jpegs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 jpegs.forEach((bytes,i)=>{
  let j=3+i*3;
  obj(j,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img '+(j+1)+' 0 R >> >> /Contents '+(j+2)+' 0 R >>');
  offsets[j+1]=length;
  put((j+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1428 /Height 2021 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');put(bytes);put('\nendstream\nendobj\n');
  const stream='q 595 0 0 842 0 0 cm /Img Do Q\n';
  obj(j+2,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
 });
 let pos=length;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');offsets.slice(1).forEach(x=>put(String(x).padStart(10,'0')+' 00000 n \n'));
 put('trailer << /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF');
 return new Blob(file,{type:'application/pdf'})
}
function makePDF(x){
 let canv=document.createElement('canvas');canv.width=1428;canv.height=2021;
 const ctx=canv.getContext('2d');ctx.scale(2.4,2.4);
 const ink='#1e3049',gr='#285aa9',mut='#63748a',grey='#eaf1fd',white='#ffffff';
 let y=0,pages=[];
 function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 function t(s,x,y,size=11,col=ink,bold=0,right=false,max=510){
  ctx.font=(bold?'600 ':'400 ')+size+'px -apple-system, "PingFang SC", sans-serif';ctx.fillStyle=col;ctx.textAlign=right?'right':'left';ctx.fillText(String(s),x,y,max)
 }
 function head(){box(0,0,595,842,white);box(0,0,595,5,gr);box(0,0,81,5,'#f29600');if(reportLogo.complete&&reportLogo.naturalWidth)ctx.drawImage(reportLogo,39,14,94,94*264/778);t('螃蟹树聚   /   酒店餐饮',144,36,11,ink,1);t(x.period,555,39,11,gr,0,true);box(40,53,515,1,grey);t(x.title+(pages.length?'（续）':''),40,91,23,ink,1);t(x.subtitle,40,115,11,mut);y=134}
 function end(){
  box(40,789,515,1,grey);t((x.demo?'模拟数据':'本机试填')+'    /    无记录以横线表示    /    金额单位为人民币元',40,812,9,mut);t('0'+(pages.length+1),555,812,11,gr,1,true);
  let bin=atob(canv.toDataURL('image/jpeg',.945).split(',')[1]);pages.push(Uint8Array.from(bin,k=>k.charCodeAt(0)))
 }
 head();box(40,y,515,92,gr);
 [[x.headline,cash(x.total)],[x.customer,money(x.n,x.peer?1:0)],['人均消费',money(x.price,2)]].forEach(([k,v],i)=>{t(k,55+i*172,y+28,10,white);t(v,55+i*172,y+60,21,white,1,false,152)});
 y+=113;t(x.noteText,40,y,11,mut);y+=15;
 for(let z of x.blocks){
  const lines=(z.info||'').match(/.{1,47}/gu)||[];
  let h=38+(z.headers?24:0)+z.rows.length*24+(z.dist?43:0)+(z.bars?75:0)+lines.length*15+8;
  if(y+h>778){end();head()}
  y+=23;t(z.heading,40,y,14,gr,1);y+=10;
  if(z.dist){let xx=40;z.dist.forEach(([n,v],i)=>{box(xx,y,515*v/x.total,10,colors[i]);xx+=515*v/x.total;let dx=40+i*103;box(dx,y+21,7,7,colors[i]);t(n+' '+Math.round(v/x.total*100)+'%',dx+11,y+29,9)});y+=39}
  if(z.bars){let s=515/z.bars.length;z.bars.forEach((v,i)=>{let hh=50*(v||0)/Math.max(...z.bars,1);box(40+s*i,y+51-hh,s-3,hh,gr);if(i%5===0)t(i+1,40+s*i,y+66,8,mut)});y+=74}
  for(let [i,r] of (z.headers?[z.headers,...z.rows]:z.rows).entries()){
   let hd=z.headers&&i===0;box(40,y,515,23,hd?gr:i%2?'#f4f7fb':grey);
   r.forEach((v,j)=>t(v,j?546-(r.length-1-j)*118:49,y+16,10.8,hd?white:ink,hd||(!z.headers&&j),j>0,j===0?165:z.headers?112:300));y+=24
  }
  lines.forEach(s=>{y+=15;t(s,40,y,9.4,mut)});y+=5
 }
 end();return pdfBytes(pages)
}
function exportPdf(){
 if(role==='paid'&&!valid())return go('subscription');
 if(!currentReport||!['dayrep','monthrep','peerView'].includes(page))return;
 try{
  let url=URL.createObjectURL(makePDF(currentReport)),n=currentReport.title+'_'+(page==='peerView'?peerDate==='month'?'2026-11':peerDate:page==='monthrep'?mo:ds)+'.pdf';
  let a=document.createElement('a');a.href=url;a.download=n;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),180000);modal('报告已生成','<p>'+esc(n)+'</p><p>已请求保存 PDF。若浏览器未开始下载，可打开文件后使用系统分享菜单保存。</p><a class="action" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="'+url+'" target="_blank" rel="noopener">打开 PDF</a>'+button('hide','返回报告','text full'))
 }catch{toast('PDF 生成失败，请返回报告后重试')}
}
function promptScene(){
 modal('切换体验场景',controls()+'<div class="hair mt"></div>'+line('jump:login','登录与订阅','KeyRound')+line('jump:dayrep','查看完整示例日报','FileText')+line('jump:monthrep','查看完整示例月报','FileChartColumn')+line('jump:subscription','非共享用户订阅管理','WalletCards'))
}
function rules(){modal('数据使用说明','<p>共享用户免费订阅。完成建档并确认授权后，按实际提供的经营指标参与匿名对标。</p><p>同组至少 5 家其他授权酒店且无法识别单店时才展示汇总。不向同行展示个人信息和单店明细。</p><p>非共享用户无需提交经营数据，订阅有效期内查看匿名行业报告。</p>'+note('此原型不向其他酒店分享数据。试填记录保存在本机，报表图片在浏览器内识别，不上传，语音听写可能由浏览器联网处理。')+full('hide','知道了'))}
function notifyLeave(){
 if(page==='login')return promptScene();
 modal('退出当前账号','<p>本机已保存的草稿和试填记录会保留。</p>'+full('login','退出并返回登录页')+button('hide','取消','text full'))
}
function changeMode(act,v){
 let target=act==='dailyMode'?'mode':'status';
 if(entry[target]===v)return;
 let values=Object.keys(entry).some(k=>/_((sales)|n|extra|c|peak|open)$/.test(k)&&has(entry[k]));
 if(values)return modal('切换填报方式','<p>输入数字会暂留在草稿中。提交时只使用当前方式显示的项目，隐藏数字不会重复计算。</p>'+full('confirmMode:'+target+':'+v,'确认切换')+button('hide','取消','text full'));
 entry[target]=v;saveDraft();daily(true)
}
document.addEventListener('click',async e=>{
 if(e.target===layer){hide();return}
 let el=e.target.closest('[data-a]');if(!el||el.disabled)return;
 let [a,v,w]=el.dataset.a.split(':');
 switch(a){
 case 'hide':return hide();
 case 'menu':return modal('更多操作',line('sceneMenu','演示设置','Settings2')+line('rules','数据使用说明','ShieldCheck')+(page==='login'?'':line('exit','切换账号','LogOut'))+'<p class="tiny">本机交互原型 · 无真实扣费或数据报送</p>');
 case 'sceneMenu':return promptScene();
 case 'exit':return notifyLeave();
 case 'login':case 'home':case 'reports':case 'mine':case 'market':case 'subscription':return go(a);
 case 'jump':return jump(v);
 case 'choose':role=v;return sign();
 case 'rules':return rules();
 case 'signin':
  if(role==='paid')return go(valid()?'market':'subscription');
  if(!db.users.length)return startSetup();selectUnit(db.users[0]);return go('home');
 case 'quick':
  if(role==='paid'){
   if(page==='login'&&el.closest('#device')){scenario('active');return go('market')}
   return go('subscription')
  }
  return jump('home');
 case 'exampleUnit':
  scene=v;
  if(page==='login'){desk();if(el.closest('#layer'))promptScene();return}
  if(page==='onboard'&&editId!=='demo')return toast('当前正在建档，请返回登录页后切换示例');
  return jump(['reports','mine'].includes(page)?'home':page);
 case 'subtest':return scenario(v);
 case 'prevStep':if(step){step--;return onboard(false)}return go(editId&&editId!=='demo'?'mine':'login');
 case 'prefill':profile=S(scene);profile.consent=false;saveProfileDraft();return onboard();
 case 'nextStep':return commitSetup();
 case 'agree':profile.consent=!profile.consent;saveProfileDraft();return onboard(true);
 case 'many':case 'pick':
  if(page==='daily'&&v==='parts'){let k=Object.entries(labels(kind()==='b')).find(([,n])=>n===w)[0];setType(entry,v,k,true);saveDraft();return daily(true)}
  setType(profile,v,w,a==='many');if(v==='kind'&&!profile.meals.length)profile.meals=w==='全日餐厅'?meals.slice(0,3):meals.slice(1,3);
  if(v==='prec'&&w==='暂缺')profile.area='';saveProfileDraft();return onboard(true);
 case 'units':return unitList();
 case 'unit':selectUnit(v);return go('home');
 case 'editProfile':return startSetup(isDemo()?'demo':unit);
 case 'newUnit':return startSetup('new');
 case 'typeTab':homeTab=v;return reports();
 case 'datePicker':case 'monthPicker':return datePicker(a==='monthPicker');
 case 'pickDate':$('#period').value=v;return setPeriod(v,false);
 case 'setMonth':case 'setDate':return setPeriod($('#period').value,a==='setMonth');
 case 'startDaily':exampleReport=false;return startDaily();
 case 'startSupp':exampleReport=false;return startSupp();
 case 'showAll':entry.showAll=true;daily(true);return;
 case 'dailyMode':case 'dayState':return changeMode(a,v);
 case 'confirmMode':entry[v]=w;saveDraft();return daily(true);
 case 'rent':return modal('当日场租口径',['仅餐饮','含场租','不确定'].map(x=>line('setRent:'+x,x)).join(''));
 case 'setRent':entry.rent=v;saveDraft();return daily(true);
 case 'simpleRules':return modal('填报口径','<p>只填当天已确认、不含增值税的收入，扣除退款及折让。未确认的订金不计入。</p><p>混合填报可分别指定哪些指标按明细录入。同一项仅计一次，合计自动计算。缺数留空，确认为零再填 0。</p><p>高峰实坐只抄日结表已有记录，不要求营业时观察。多厅联办由主责厅报一次。</p>'+full('hide','返回填报'));
 case 'saveDay':case 'leaveDay':saveDraft();go('home');return toast(badStorage?'草稿暂存本页':'草稿已保存');
 case 'reviewDay':return reviewDay();
 case 'submitDay':return submitDay();
 case 'openDay':beforeReport=[ds,mo];ds=v;mo=ds.slice(0,7);
 case 'seeDay':exampleReport=false;returnTo=page==='reports'?'reports':'home';return go('dayrep');
 case 'seeMonth':exampleReport=false;returnTo=page==='reports'?'reports':'home';return go('monthrep');
 case 'reportBack':exampleReport=false;if(beforeReport){[ds,mo]=beforeReport;beforeReport=null}return go(returnTo);
 case 'netScope':if(fin.scope!==v){fin.scope=v;let prev=v==='本单元'?U().net[mo]:db.hotelNet[hotelNetKey()];fin.val=prev?.val??'';fin.minus=!!prev?.minus;storeFin()}return supp(true);
 case 'sign':fin.minus=v==='minus';storeFin();return supp(true);
 case 'exampleNet':fin.minus=false;fin.val=kind()==='b'?'251454':'194615';return supp(true);
 case 'reviewNet':return reviewNet();
 case 'submitNet':return submitNet();
 case 'buy':return buy();
 case 'pay':{let start=valid()?db.sub.end:today();db.sub={start:valid()?db.sub.start:start,end:nextMonth(start)};persist();go('market');return toast('演示订阅已生效，未实际扣费')}
 case 'sector':sourceType=v;return market();
 case 'industry':peerDate=v;return go('peerView');
 case 'pdf':return exportPdf();
 case 'voice':case 'photo':if(page==='home')startDaily();return a==='voice'?readSheet():photo();
 case 'listen':return speech();
 case 'camera':case 'album':$('#'+a).value='';$('#'+a).click();return;
 case 'samplePhoto':try{let resp=await fetch('日结示例.png');if(!resp.ok)throw Error();return recognize(await resp.blob())}catch{return toast('示例图片加载失败，请检查网络后重试')}
 case 'sampleWords':$('#words').value=sampleText();return;
 case 'parse':return parseReview();
 case 'useParsed':return useParsed()
 }
});
document.addEventListener('input',e=>{
 let t=e.target;if(!t.dataset.k||!app.contains(t)||e.isComposing)return;
 if(t.dataset.n){
  let s=t.value.normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'').replace(/。/g,'.').trim();if(s!==t.value)t.value=s;
  t.classList.toggle('invalid',!validateNum(t.value,t.dataset.n))
 }
 if(page==='onboard'){profile[t.dataset.k]=t.value;saveProfileDraft()}
 else if(page==='daily'){entry[t.dataset.k]=t.value;saveDraft();running()}
 else if(page==='supp'){fin.val=t.value;U().fin[mo]=clone(fin);persist();previewNet(t.value)}
});
document.addEventListener('compositionend',e=>e.target.dispatchEvent(new Event('input',{bubbles:true})));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&layer.innerHTML){hide();return}
 if(e.key!=='Enter'||e.isComposing||!e.target.matches('input[data-k]'))return;
 let els=[...(layer.innerHTML?layer:app).querySelectorAll('input[data-k]')].filter(x=>x.offsetHeight),i=els.indexOf(e.target);
 e.preventDefault();if(els[i+1]?.dataset.n)els[i+1].click();else if(els[i+1])els[i+1].focus();else e.target.blur()
});
document.addEventListener('change',e=>{if(['camera','album'].includes(e.target.id))recognize(e.target.files[0])});
document.addEventListener('focusin',e=>{
 if(e.target.matches('input[data-k]:not([data-n]),textarea'))setTimeout(()=>{if(e.target===document.activeElement)e.target.scrollIntoView({block:'nearest',behavior:'instant'})},250)
});
document.addEventListener('toggle',e=>{if(e.target.id==='peaks'&&entry)entry.expanded=e.target.open},true);
function recheck(){
 if(role==='paid'&&['market','peerView'].includes(page)&&!valid()){go('subscription');toast('订阅已到期，请先续订')}
}
addEventListener('focus',recheck);document.addEventListener('visibilitychange',recheck);setInterval(recheck,15000);
go('login');
function keyboardFit(){
 const h=window.visualViewport?.height||innerHeight;
 if(innerWidth<=700 && h<innerHeight-90){
  document.documentElement.style.setProperty('--usable',h+'px');
  if(document.activeElement?.matches('input,textarea'))requestAnimationFrame(()=>document.activeElement?.scrollIntoView({block:'center'}))
 }else document.documentElement.style.removeProperty('--usable')
}
window.visualViewport?.addEventListener('resize',keyboardFit);
