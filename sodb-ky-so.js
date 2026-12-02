function sodbUsbWeekBatch({mount,title,stage,max,selectedWeek,context,prepare,local,persist,restore}) {
  const panel=document.createElement('details');panel.className='border rounded p-2 mt-2';
  const summary=document.createElement('summary');summary.textContent=title;panel.append(summary);
  const choices=document.createElement('fieldset');panel.append(choices);
  const grid=document.createElement('div');grid.className='d-flex flex-wrap gap-2 my-2';
  const checks=[];
  for(let week=1;week<=max;week++){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.value=week;label.className='me-2';input.checked=false;
    label.append(input,' Tuần '+week);grid.append(label);checks.push(input);
  }
  const startWeek=document.createElement('input'),endWeek=document.createElement('input');
  for(const el of [startWeek,endWeek]){el.type='number';el.min=1;el.max=max;el.style.width='4em';el.value=selectedWeek()||1;}
  function button(text){const b=document.createElement('button');b.type='button';b.className='btn btn-outline-primary btn-sm m-1';b.textContent=text;return b;}
  const select=button('Chọn khoảng tuần'),reset=button('Bỏ chọn');
  select.onclick=()=>{
    const a=Number(startWeek.value),b=Number(endWeek.value);
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<a||b>max){status.textContent='Khoảng tuần không hợp lệ.';return;}
    checks.forEach((c,i)=>c.checked=i+1>=a&&i+1<=b);
  };
  startWeek.addEventListener('change',()=>select.click());
  endWeek.addEventListener('change',()=>select.click());
  reset.onclick=()=>checks.forEach(c=>c.checked=false);
  choices.append('Từ tuần ',startWeek,' đến tuần ',endWeek,select,reset,grid);
  const run=button(title),status=document.createElement('span'),log=document.createElement('ol');
  status.setAttribute('role','status');choices.append(run);panel.append(status,log);mount.append(panel);
  let busy=false;
  run.onclick=async()=>{
    if(busy)return;
    const weeks=checks.filter(x=>x.checked).map(x=>Number(x.value));
    if(!weeks.length){status.textContent='Chọn ít nhất một tuần.';return;}
    const ctx=context();
    if(!ctx.lop){status.textContent='Chọn lớp hoặc nhóm.';return;}
    busy=true;choices.disabled=true;
    const items=[];
    // Keep previous rows with unsaved PDFs available for download/retry.
    const heading=document.createElement('li');heading.textContent=ctx.lop+' · '+title;log.append(heading);
    const lines=document.createElement('ul');heading.append(lines);
    const line=w=>{const row=document.createElement('li');lines.append(row);row.textContent='Tuần '+w;return row;};
    let saved=0,skipped=0;
    const release=t=>local('release',{ticket:t}).catch(()=>{});
    try{
      for(const w of weeks){
        const row=line(w);status.textContent='Đang chuẩn bị tuần '+w+'…';
        try{
          const item=await prepare(ctx,w);
          if(item.skip){row.append(' · '+item.skip);skipped++;continue;}
          if(!item.ticket)throw Error('Bộ ký chưa trả mã PDF. Kiểm tra bản Windows V4.');
          items.push({...item,w,row});row.append(' · Chờ USB');
        }catch(e){row.append(' · '+e.message);}
      }
      if(!items.length)return;
      status.textContent='Xác nhận đợt ký trên máy Windows…';
      const r=await local('batch',{stage,tickets:items.map(i=>i.ticket)});
      const outcome=await r.json();
      for(const item of items){
        const {w,row,ticket}=item,entry=outcome.find(v=>v.ticket===ticket);
        if(!entry||entry.error){row.textContent='Tuần '+w+' · '+(entry?.error||'Chưa ký');await release(ticket);continue;}
        let blob;
        const store=async()=>{
          if(!blob)blob=await (await local('result',{ticket,stage})).blob();
          await persist(blob,item.meta);
          row.textContent='Tuần '+w+' · Đã lưu vào Supabase';saved++;blob=null;await release(ticket);
        };
        try{await store();}
        catch(e){
          row.textContent='Tuần '+w+' · Đã ký, chưa lưu: '+e.message;
          const again=button('Lưu lại tuần '+w);
          row.append(again);again.onclick=async()=>{again.disabled=true;try{await store();}catch(err){again.title=err.message;again.disabled=false;status.textContent=err.message;}};
          if(blob){const download=button('Tải PDF');row.append(download);download.onclick=()=>{
            const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=ctx.lop+'_Tuan_'+w+'_'+stage+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
          };}
        }
      }
    }catch(e){for(const i of items)i.row.textContent='Tuần '+i.w+' · Chưa nhận kết quả: '+e.message;}
    finally{
      try{await restore?.(ctx);}catch{}
      busy=false;choices.disabled=false;
      status.textContent='Đã lưu '+saved+' · Bỏ qua '+skipped+' · Cần kiểm tra '+(weeks.length-saved-skipped);
    }
  };
}

/* Ký bản PDF của sổ tuần đã được BGH duyệt. */
(() => {
  const el = id => document.getElementById(id);
  const panel = el('bghWeekApprovalV684');
  if (!panel || el('sodbTokenSign')) return;
  const box = document.createElement('section');
  box.id = 'sodbTokenSign';
  box.className = 'border-top mt-3 pt-2';
  box.innerHTML = '<button type="button" class="btn btn-primary btn-sm">Ký số USB & tải PDF</button> <span role="status" class="small"></span><div></div>';
  panel.append(box);
  const start = box.querySelector('button'), status = box.querySelector('span'), results = box.lastElementChild;
  const value = id => el(id)?.value || '';
  const scope = () => [value('viewLop'), value('viewTuan'), value('viewBookMode')].join('|');
  const api = async (route, data) => {
    let res;
    try {
      res = await fetch('http://127.0.0.1:18741/' + route, {
        method:'POST', headers:{'Content-Type':'application/json','X-SODB-Client':'1'},
        body:JSON.stringify(data), credentials:'omit', cache:'no-store', redirect:'error'
      });
    } catch { wake.hidden=false; throw Error('Chưa kết nối máy ký. Bấm Mở bộ ký Windows, cho phép mở ứng dụng rồi bấm ký lại.'); }
    if (!res.ok) throw Error((await res.text()).slice(0,400));
    return res;
  };
  async function current(key) {
    if (!getBghSessionV684()?.sessionToken || key !== scope()) throw Error('Hãy mở lại sổ bằng tài khoản BGH.');
    const p = await traCuuSoDauBaiTuanGop(true);
    if (scope() !== key || !p?.bghDuyet?.success || p.bghDuyet.dataChanged || !(p.sodb || p).success)
      throw Error('Hãy tải đúng tuần và hoàn tất duyệt BGH cho phiên bản hiện tại trước khi ký.');
    return JSON.stringify([key, p.bghDuyet.namHoc, p.bghDuyet.maDuyet, p.review?.revision, p.bghDuyet.time, el('printPageSingle').textContent.replace(/\s+/g,' ').trim()]);
  }
  async function snapshot() {
    const copy = el('printPageSingle').cloneNode(true);
    copy.querySelector('#printBGHSigSpace').textContent = 'SODB_SIGNATURE_POSITION';
    copy.querySelectorAll('button,script,.no-print').forEach(n => n.remove());
    const cache = new Map();
    async function embed(src) {
      if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(src)) return src;
      const res = await fetch(src);
      if (!res.ok) throw Error('Không tải được ảnh chữ ký. Hãy tải lại sổ rồi thử lại.');
      const blob = await res.blob();
      return new Promise((resolve,reject) => {
        const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(blob);
      });
    }
    await Promise.all([...copy.querySelectorAll('img')].map(async img => {
      const src = img.src;
      if (!cache.has(src)) cache.set(src, embed(src));
      const data = await cache.get(src);
      if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(data)) throw Error('Ảnh trên sổ chưa tải đúng định dạng.');
      img.src = data;
    }));
    return copy.outerHTML;
  }
  let urls = [];
  function clear() { results.replaceChildren(); urls.forEach(URL.revokeObjectURL); urls = []; }
  function link(blob, label, filename) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); urls.push(a.href);
    a.textContent = label; a.className='btn btn-outline-primary btn-sm me-2 mt-2';
    if (filename) a.download=filename; else { a.target='_blank'; a.rel='noopener'; }
    results.append(a); return a;
  }
  function action(label, fn) {
    const button = document.createElement('button'); button.type='button'; button.textContent=label;
    button.className='btn btn-success btn-sm me-2 mt-2'; results.append(button);
    button.onclick = async () => {
      button.disabled=true; start.disabled=true;
      try { await fn(); button.remove(); }
      catch(e) { status.textContent=e.message; button.disabled=false; }
      finally { start.disabled=false; }
    };
  }
  const wake=document.createElement('a');
  wake.href='sodb-ky-usb://open'; wake.textContent='Mở bộ ký Windows'; wake.hidden=true;
  wake.className='btn btn-outline-secondary btn-sm ms-2'; box.insertBefore(wake,status);
  const history=document.createElement('button');
  history.type='button'; history.className='btn btn-outline-primary btn-sm ms-2';
  history.textContent='PDF đã lưu'; box.insertBefore(history,status);
  async function archive(payload) {
    const token=getBghSessionV684()?.sessionToken;
    if (!token) throw Error('Cần đăng nhập BGH.');
    const r=await callSodbEdgeRpcV67('khoPdfKyUsbV2',[payload,{token}],90000);
    if(!r?.success) throw Error(r?.message || 'Chưa truy cập được kho PDF.');
    return r;
  }
  async function save(blob, meta, stage) {
    if(blob.size>12*1024*1024) throw Error('PDF vượt 12 MiB.');
    const data=await new Promise((resolve,reject)=>{
      const r=new FileReader(); r.onload=()=>resolve(r.result.split(',')[1]);
      r.onerror=reject; r.readAsDataURL(blob);
    });
    const saved=await callSodbEdgeRpcV67('banGiaoPdfKyV3',[{...meta,op:'bgh',pdf:data},{token:getBghSessionV684()?.sessionToken}],90000);
    if(!saved?.success) throw Error(saved?.message||'Chưa lưu bản BGH.');
    status.textContent=stage==='bgh'?'PDF BGH đã lưu vào Supabase.':'PDF đủ hai chữ ký đã lưu vào Supabase.';
  }
  async function autoSave(blob, meta, stage) {
    try { await save(blob,meta,stage); }
    catch(e) {
      status.textContent='Đã ký. Chưa lưu vào Supabase: '+e.message;
      action('Lưu lại bản '+(stage==='bgh'?'BGH':'đóng dấu'),()=>save(blob,meta,stage));
    }
  }
  const archiveList=document.createElement('div'); box.append(archiveList);
  history.onclick=async()=>{
    history.disabled=true; archiveList.replaceChildren();
    const selected=scope();
    try {
      const meta={lop:value('viewLop'),tuan:Number(value('viewTuan')),mode:value('viewBookMode')};
      const r=await archive({...meta,op:'list'});
      if(scope()!==selected) return;
      const recent=await callSodbEdgeRpcV67('banGiaoPdfKyV3',[{...meta,op:'history'},{token:getBghSessionV684()?.sessionToken}],90000);
      if(scope()!==selected) return;
      for(const [key,title] of [['bgh','Bản BGH hiện hành'],['dau','Bản đã đóng dấu']]){
        if(recent?.[key]){
          const btn=document.createElement('button');btn.type='button';btn.className='btn btn-link btn-sm';btn.textContent=title;
          btn.onclick=async()=>{try{const d=await callSodbEdgeRpcV67('banGiaoPdfKyV3',[{...meta,op:'history'},{token:getBghSessionV684()?.sessionToken}]);
            const file=await fetch(d[key]);if(!file.ok)throw Error('Không tải được PDF.');
            if(scope()===selected)link(await file.blob(),title,'So_'+meta.lop+'_Tuan_'+meta.tuan+'_'+key+'.pdf').click();
          }catch(e){status.textContent=e.message;}};archiveList.append(btn);
        }
      }
      if(!recent?.bgh&&!r.files.length) archiveList.textContent='Tuần này chưa có PDF trong kho.';
      for(const f of r.files){
        const button=document.createElement('button'); button.type='button';
        button.className='btn btn-link btn-sm'; const sealed=f.name.startsWith('dau-');
        button.textContent=(sealed?'Bản đóng dấu':'Bản BGH')+' · '+new Date(f.at).toLocaleString('vi-VN');
        button.onclick=async()=>{try {
          const d=await archive({...meta,op:'download',name:f.name});
          const res=await fetch(d.url,{cache:'no-store'}); if(!res.ok) throw Error('Tải tệp thất bại.');
          if(scope()!==selected) return;
          link(await res.blob(),'Tải bản từ Supabase','So_'+meta.lop+'_Tuan_'+meta.tuan+(sealed?'_DongDau':'_BGH')+'.pdf').click();
        } catch(e){status.textContent=e.message;}};
        archiveList.append(button);
      }
    }catch(e){status.textContent=e.message;}finally{history.disabled=false;}
  };
  start.onclick = async () => {
    start.disabled=true; clear();
    try {
      const key=scope(), cls=value('viewLop'), wk=value('viewTuan');
      const revision=await current(key);
      const [,year,approval]=JSON.parse(revision);
      const meta={lop:cls,tuan:Number(wk),mode:value('viewBookMode'),year,approval};
      const name='So_'+cls.replace(/[^\p{L}\d_-]/gu,'_')+'_Tuan_'+wk;
      status.textContent='Đang tạo PDF A3 của sổ đã duyệt…';
      const response=await api('prepare',{html:await snapshot(),label:cls+' · Tuần '+wk});
      const ticket=response.headers.get('X-SODB-Job');
      link(await response.blob(),'Xem PDF trước khi ký');
      status.textContent='Kiểm tra bản PDF, sau đó bấm ký.';
      action('BGH ký bằng USB',async () => {
        if (await current(key)!==revision) throw Error('Sổ đã thay đổi. Hãy tạo lại PDF.');
        const signed=await api('sign',{ticket}); const blob=await signed.blob();
        link(blob,'Tải PDF BGH đã ký',name+'_BGH.pdf').click();
        await autoSave(blob,meta,'bgh');

      });
    } catch(e) {status.textContent=e.message;}
    finally {start.disabled=false;}
  };
  sodbUsbWeekBatch({mount:box,title:'Ký số BGH theo tuần',stage:'sign',max:Number(el('viewTuan').max)||52,
    selectedWeek:()=>value('viewTuan'),context:()=>({lop:value('viewLop'),mode:value('viewBookMode'),old:value('viewTuan')}),
    local:api,async prepare(ctx,w){
      if(ctx.lop!==value('viewLop')||ctx.mode!==value('viewBookMode'))throw Error('Lớp đang xem đã thay đổi.');
      const h=await callSodbEdgeRpcV67('banGiaoPdfKyV3',[{op:'history',lop:ctx.lop,tuan:w},{token:getBghSessionV684()?.sessionToken}]);
      if(!h?.success)throw Error(h?.message||'Tuần chưa được duyệt.');
      if(h.bgh)return {skip:'Đã có bản BGH'};
      const weekControl=el('viewTuan');weekControl.value=w;
      const key=scope(),revision=JSON.parse(await current(key));
      if(h.approval!==revision[2]||h.year!==revision[1])throw Error('Lần duyệt vừa thay đổi.');
      const html=await snapshot();
      if(key!==scope()||ctx.lop!==value('viewLop'))throw Error('Lựa chọn đã thay đổi.');
      const r=await api('prepare',{html,label:ctx.lop+' · Tuần '+w});
      const ticket=r.headers.get('X-SODB-Job');await r.arrayBuffer();
      return {ticket,meta:{lop:ctx.lop,tuan:w,mode:ctx.mode,year:h.year,approval:h.approval}};
    },restore:async ctx=>{if(ctx.lop===value('viewLop')&&ctx.mode===value('viewBookMode')){el('viewTuan').value=ctx.old;await traCuuSoDauBaiTuanGop(true);}},
    persist:(blob,meta)=>save(blob,meta,'bgh')});
  for(const id of ['viewLop','viewTuan','viewBookMode','viewKhoi']) el(id)?.addEventListener('change',()=>{clear();archiveList.replaceChildren();status.textContent='';});
})();

// Mục quản trị «Đóng dấu sau khi BGH duyệt», dùng phiên đăng nhập ADMIN.
(() => {
  const cls=document.getElementById('stampClassV493'), week=document.getElementById('stampWeekV493');
  const old=document.querySelector('[onclick^="stampLoadApprovalV493"]');
  if(!cls||!week||!old||document.getElementById('usbStampV3'))return;
  const section=document.createElement('section');section.id='usbStampV3';section.className='border rounded p-2 mb-2';
  old.closest('.row').after(section);
  const load=document.createElement('button');load.type='button';load.className='btn btn-primary btn-sm';
  load.textContent='Mở PDF BGH đã ký để đóng dấu số';
  const msg=document.createElement('span');msg.className='small ms-2';msg.setAttribute('role','status');
  const actions=document.createElement('div');
  section.append(load,msg,actions);
  let seq=0,urls=[],busy=false;
  const key=()=>JSON.stringify([cls.value,week.value]);
  function clear(){seq++;actions.replaceChildren();msg.textContent='';urls.forEach(URL.revokeObjectURL);urls=[];}
  function addLink(blob,label,filename){
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);urls.push(link.href);
    link.textContent=label;link.className='btn btn-outline-primary btn-sm me-2 mt-2';
    if(filename)link.download=filename;else{link.target='_blank';link.rel='noopener';}actions.append(link);return link;
  }
  async function rpc(q){
    const r=await callSodbEdgeRpcV67('banGiaoPdfKyV3',[q,getAdminAuthV700()],90000);
    if(!r?.success)throw Error(r?.message||'Không truy cập được bản ký trong kho.');return r;
  }
  async function bytes(url){const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('Không tải được PDF từ kho.');return r.blob();}
  async function encode(blob){
    return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});
  }
  async function local(op,p){
    let r;try{r=await fetch('http://127.0.0.1:18741/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-SODB-Client':'1'},body:JSON.stringify(p)});}
    catch{const a=document.createElement('a');a.href='sodb-ky-usb://open';a.textContent='Mở bộ ký Windows';actions.append(a);throw Error('Hãy mở bộ ký Windows trên máy đóng dấu rồi thử lại.');}
    if(!r.ok)throw Error((await r.text()).slice(0,350)||'Cần cập nhật bộ ký Windows V3.');return r;
  }
  async function show(){
    if(busy)return;
    clear();const n=seq,k=key(),target={lop:cls.value,tuan:Number(week.value)};
    if(!target.lop||!target.tuan)return;
    const active=()=>seq===n&&key()===k;
    msg.textContent='Đang tìm PDF trong kho…';
    async function display(record,legacy){
      const src=await bytes(record.bgh);if(!active())return;
      actions.replaceChildren();addLink(src,'Xem PDF có chữ ký BGH');
      const filename='So_'+target.lop+'_Tuan_'+target.tuan+'_DongDau.pdf';
      if(record.dau){
        const final=await bytes(record.dau);if(!active())return;
        addLink(final,'Tải PDF đã đóng dấu',filename);msg.textContent='Sổ đã có bản đóng dấu số.';return;
      }
      const sign=document.createElement('button');sign.type='button';sign.className='btn btn-success btn-sm mt-2';sign.textContent='Đóng dấu số bằng USB trường';actions.append(sign);
      const meta={...target,approval:record.approval,year:record.year,legacy};
      let signed=null;
      msg.textContent=legacy?'Hãy kiểm tra bản V2 đã chọn trước khi đóng dấu.':'Đã tải PDF BGH ký. Có thể xem trước và đóng dấu.';
      sign.onclick=async()=>{
        if(busy||!active())return;busy=true;sign.disabled=true;load.disabled=true;
        const previous=[cls.disabled,week.disabled];cls.disabled=week.disabled=true;
        try{
          if(!signed){
            const r=await local('open-signed',{pdf:await encode(src),label:target.lop+' · Tuần '+target.tuan});
            const ticket=r.headers.get('X-SODB-Job');await r.arrayBuffer();
            signed=await (await local('seal',{ticket})).blob();
            addLink(signed,'Tải bản vừa đóng dấu',filename);
          }
          await rpc({...meta,op:'seal',pdf:await encode(signed)});
          sign.remove();msg.textContent='Đã lưu PDF đủ hai chữ ký vào Supabase.';
        }catch(e){msg.textContent=e.message;if(signed)sign.textContent='Lưu lại PDF đã đóng dấu';}
        finally{busy=false;sign.disabled=load.disabled=false;[cls.disabled,week.disabled]=previous;}
      };
    }
    try{
      const record=await rpc({...target,op:'open'});if(!active())return;
      if(record.candidates){
        msg.textContent='Chọn bản BGH lưu từ V2 rồi kiểm tra nội dung PDF.';
        for(const f of record.candidates){
          const b=document.createElement('button');b.type='button';b.textContent='Bản V2 · '+new Date(f.at).toLocaleString('vi-VN');b.className='btn btn-link btn-sm';
          b.onclick=async()=>{try{await display(await rpc({...target,op:'legacy',year:record.year,approval:record.approval,path:f.path}),f.path);}catch(e){if(active())msg.textContent=e.message;}};actions.append(b);
        }
      }else await display(record,null);
    }catch(e){if(active())msg.textContent=e.message;}
  }
  sodbUsbWeekBatch({mount:section,title:'Đóng dấu số theo tuần',stage:'seal',max:53,selectedWeek:()=>week.value,
    context:()=>({lop:cls.value}),local,
    async prepare(ctx,w){
      const target={lop:ctx.lop,tuan:w};const rec=await rpc({...target,op:'open'});
      if(rec.dau)return {skip:'Đã có bản đóng dấu'};
      if(!rec.bgh)throw Error('Bản V2 cần chọn và đối chiếu riêng trong mục đóng dấu từng tuần.');
      const blob=await bytes(rec.bgh);
      const r=await local('open-signed',{pdf:await encode(blob),label:ctx.lop+' · Tuần '+w});
      const ticket=r.headers.get('X-SODB-Job');await r.arrayBuffer();
      return {ticket,meta:{...target,year:rec.year,approval:rec.approval}};
    },persist:async(blob,meta)=>rpc({...meta,op:'seal',pdf:await encode(blob)})});
  load.onclick=show;cls.addEventListener('change',show);week.addEventListener('change',show);
  old.addEventListener('click',show);
})();
