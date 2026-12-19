// Numeric editor for forms and recognition review. The current field stays provisional
// until Done/Next/Previous. Never dispatch form submission or a default zero.
(() => {
  const device = $('#device'), pad = $('#numberPad');
  const unitFor = el => el.dataset.unit || ({
    sales:'元', extra:'元', peak:'人', open:'个', n:'人次', c:'场', val:'元'
  })[el.dataset.k.split('_').pop()] || '';
  let state = null;
  const key = (code, html, label='', cls='') =>
    `<button type="button" data-padkey="${code}" class="${cls}"${label?' aria-label="'+label+'"':''}>${html}</button>`;

  function fitPad(){
    if(!state)return;
    const h = pad.querySelector('.pad-sheet').offsetHeight;
    device.style.setProperty('--pad-height', h+'px');
    const holder = state.el.closest('.sheet,main');
    const rect = state.el.getBoundingClientRect(), box = holder.getBoundingClientRect();
    const scale = holder.offsetHeight ? box.height / holder.offsetHeight : 1;
    const scroll = (rect.top + rect.height/2 - box.top - box.height*.57) / (scale||1);
    if(rect.bottom>box.bottom-11 || rect.top<box.top+11)holder.scrollTop += scroll;
  }
  function displayValue(v) {
    if (!v) return '未填';
    const [whole,frac] = v.split('.');
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g,',') + (frac==null?'':'.'+frac);
  }
  function preview(el){
    if(!app.contains(el))return;
    const v=el.value.replace(/\.$/,'');
    if(page==='daily')running({...entry,[el.dataset.k]:v});
    if(page==='supp')previewNet(v)
  }
  function renderValue(){
    const {el,buf,fresh,original} = state;
    const amount = pad.querySelector('output');
    amount.textContent = displayValue(buf);
    amount.classList.toggle('untouched',!!buf && fresh);
    amount.classList.toggle('blank',!buf);
    amount.style.fontSize = buf.length>10?'23px':'';
    const clear = pad.querySelector('[data-padkey=clear]');
    clear.textContent = !buf && original ? '还原' : '清空';
    clear.disabled = !buf && !original;
    pad.querySelector('[data-padkey=back]').disabled = !buf;
    el.value=buf;
    preview(el);
    el.scrollLeft=el.scrollWidth;
  }
  function open(el) {
    if (!el || !el.isConnected || el.disabled) return;
    const scope = el.closest('#layer') || app;
    const fields = [...scope.querySelectorAll('input[data-n]')].filter(x=>
      x.getClientRects().length && !x.disabled && !x.closest('details:not([open])')
    );
    const idx=fields.indexOf(el);
    if(idx<0)return;
    const decimal = el.dataset.n==='decimal';
    const last = idx===fields.length-1;
    const label = el.getAttribute('aria-label') || '输入数值';
    const original = el.value;
    state = {el,scope,fields,idx,decimal,original,buf:original,fresh:true};
    const heightTag = unitFor(el);
    const head = `<div class="pad-head">
      <div class="pad-name" id="padName">${esc(label)}</div>
      <span class="pad-pos">${idx+1} / ${fields.length}</span>
      ${key('cancel','取消','取消当前修改','pad-link')}
      ${last?'':key('done','完成','完成输入','pad-link pad-done')}
    </div>
    <div class="pad-display">
      <output aria-live="polite"></output><span class="pad-unit">${esc(heightTag)}</span>
      ${key('clear','清空','','pad-link')}
    </div>`;
    pad.innerHTML = `<div class="pad-sheet" role="dialog" aria-modal="true" aria-labelledby="padName" tabindex="-1">${head}
      <div class="pad-grid">
        ${[1,2,3].map(n=>key(n,n)).join('')}
        ${key('back',ic('Delete',24),'退格','pad-side')}
        ${[4,5,6].map(n=>key(n,n)).join('')}
        ${key('prev',ic('ArrowUp',16)+'上一项','上一项','pad-side pad-prev')}
        ${[7,8,9].map(n=>key(n,n)).join('')}
        ${key(last?'done':'next',last?ic('Check',23)+'完成':ic('ArrowDown',21)+'下一项',last?'完成输入':'下一项','pad-next')}
        ${decimal?key('.','.', '小数点','pad-decimal'):''}${key('0','0','0',decimal?'':'pad-zero')}${key('00','00')}
      </div>
      <div class="pad-message" role="alert"></div>
    </div>`;
    pad.querySelector('[data-padkey=prev]').disabled = idx===0;
    el.classList.add('pad-current');
    device.dataset.edit = scope===layer?'review':'form';
    scope.inert=true;
    pad.querySelector('.pad-sheet').focus({preventScroll:true});
    renderValue();
    fitPad();
    requestAnimationFrame(fitPad);
  }
  function warn(s){
    const area = pad.querySelector('.pad-message');
    area.textContent=s;
    clearTimeout(state.timer);
    state.timer=setTimeout(()=>area.textContent='',1850);
  }
  function leave(commit,delta=0,restoreFocus=true){
    if(!state)return;
    const {el,scope,original,buf,fields,idx,decimal,timer}=state;
    const value=buf.replace(/\.$/,'');
    if(commit&&!validateNum(value,decimal?'decimal':'numeric')){
      warn(decimal?'最多 10 位整数和 2 位小数':'请填写 8 位以内的整数');
      return;
    }
    clearTimeout(timer);
    state=null;
    el.value=commit?value:original;
    preview(el);
    el.classList.remove('pad-current');
    delete device.dataset.edit;
    device.style.removeProperty('--pad-height');
    scope.inert=false;
    pad.replaceChildren();
    if(commit && original!==value) el.dispatchEvent(new Event('input',{bubbles:true}));
    if(delta && fields[idx+delta]) {
      open(fields[idx+delta]);
    } else if(restoreFocus&&el.isConnected) {
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  window.dismissNumericPad=()=>leave(false,0,false);
  function act(k){
    if(!state)return;
    if(k==='cancel')return leave(false);
    if(k==='done')return leave(true);
    if(k==='prev')return state.idx>0&&leave(true,-1);
    if(k==='next')return leave(true,1);
    const {original,buf,fresh,decimal}=state;
    let v=buf;
    if(k==='back')v=buf.slice(0,-1);
    else if(k==='clear')v=buf?'':original;
    else if(k==='.'){
      if(!decimal)return warn('此项只填整数');
      if(!fresh&&v.includes('.'))return;
      v=(fresh||!v?'0':v)+'.';
    }else if(/^\d{1,2}$/.test(k)) {
      v=((fresh?'':v)+k).replace(/^0+(?=\d)/,'');
      if(v.split('.')[0].length>(decimal?10:8))return warn('已达到此项的位数上限');
      if(v.split('.')[1]?.length>2)return warn('小数最多保留两位');
    }else return;
    state.fresh=false;state.buf=v;
    pad.querySelector('.pad-message').textContent='';
    renderValue()
  }
  device.addEventListener('click', e=>{
    const el=e.target.closest('input[data-n]');
    if(el&&!state){
      e.preventDefault();open(el);
    }
  });
  pad.addEventListener('click', e=>{
    e.stopPropagation();
    if(e.target===pad){
      // An outside tap saves this field but cannot activate any underlying submit button.
      const scope=state.scope;
      scope.inert=false;
      const target=document.elementsFromPoint(e.clientX,e.clientY)
        .find(x=>scope.contains(x)&&x.matches('input[data-n],label.inputline'));
      scope.inert=true;
      const next=target?.closest('label')?.querySelector('input[data-n]')||target?.closest('input[data-n]');
      leave(true,0,!next);
      if(next&&!state)open(next);
      return
    }
    const k=e.target.closest('button[data-padkey]');
    if(k&&!k.disabled)act(k.dataset.padkey);
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
    if(!state){
      const el=e.target.closest('input[data-n]');
      if(!el||!(/^[0-9.]$/.test(e.key)||[' ','Enter','Backspace','Delete'].includes(e.key)))return;
      e.preventDefault();e.stopImmediatePropagation();open(el);
      if(e.key===' '||e.key==='Enter')return;
    }
    if(!state)return;
    if(e.key==='Tab'){
      const actions=[...pad.querySelectorAll('button:not(:disabled)')];
      let index=actions.indexOf(document.activeElement);
      if(index<0&&e.shiftKey)index=0;
      actions[(index+(e.shiftKey?-1:1)+actions.length)%actions.length]?.focus();
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(e.target.closest('[data-padkey]')&&[' ','Enter'].includes(e.key))return;
    const action=({Escape:'cancel',Enter:'next',ArrowDown:'next',ArrowUp:'prev',Delete:'clear',Backspace:'back',Decimal:'.'})[e.key]||e.key;
    if(!/^[0-9.]$/.test(action)&&!['cancel','next','prev','clear','back'].includes(action))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat||action==='back')act(action)
  },true);
  document.addEventListener('paste',e=>{
    if(!state)return;
    e.preventDefault();
    const v=e.clipboardData.getData('text').normalize('NFKC').trim().replace(/(?<=\d),(?=\d{3}(?:\D|$))/g,'');
    if(!v||!validateNum(v,state.decimal?'decimal':'numeric'))return warn('请粘贴符合此项格式的数字');
    state.buf=v;state.fresh=false;renderValue()
  });
  window.addEventListener('resize',fitPad);
})();
