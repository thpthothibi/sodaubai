  /* ======================== GIAO DIỆN V4 ======================== */
  async function guiYeuCauSuaBanGhiV4(){
    if(!lastSavedRecordV4||!gvbmDangNhapInfo)return;
    const lyDo=await promptV13('Vui lòng nêu lý do cần chỉnh sửa bản ghi vừa lưu.',{
      title:'Yêu cầu chỉnh sửa',
      label:'Lý do chỉnh sửa',
      placeholder:'Ví dụ: nhập nhầm nội dung bài dạy...'
    });
    if(!lyDo||!lyDo.trim())return;
    let payload=Object.assign({},lastSavedRecordV4,{lyDo:lyDo.trim()});
    google.script.run.withSuccessHandler(function(res){
      alertV13((res&&res.success?'✅ ':'❌ ')+(res?res.message:'Không gửi được yêu cầu'));
    }).guiYeuCauChinhSuaV4(payload,{token:gvbmDangNhapInfo.sessionToken});
  }


  function taiYeuCauChinhSuaAdminV4(){
    if(!adminDangNhapInfo)return;
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success)return;
      document.getElementById('editRequestsBodyV4').innerHTML=(res.data||[]).map(x=>`<tr><td>${escapeHtml(x.time)}</td><td>${escapeHtml(x.nguoi)}<br><small>${escapeHtml(x.sdt)}</small></td><td>${escapeHtml(x.lop)} / W${escapeHtml(x.tuan)} / ${escapeHtml(x.buoi)} T${escapeHtml(x.tiet)}</td><td>${escapeHtml(x.lyDo)}</td><td>${escapeHtml(x.trangThai)}</td><td>${x.trangThai==='CHỜ DUYỆT'?`<button class="btn btn-success btn-sm me-1" onclick="xuLyYeuCauAdminV4(decodeURIComponent('${encodeURIComponent(String(x.id||''))}'),'DUYỆT')">Duyệt</button><button class="btn btn-danger btn-sm" onclick="xuLyYeuCauAdminV4(decodeURIComponent('${encodeURIComponent(String(x.id||''))}'),'TỪ CHỐI')">Từ chối</button>`:''}</td></tr>`).join('');
    }).layYeuCauChinhSuaV4({token:adminDangNhapInfo.sessionToken});
  }
  async function xuLyYeuCauAdminV4(id,decision){
    const note=await promptV13('Có thể ghi chú lý do xử lý yêu cầu này. Nếu không cần, để trống và tiếp tục.',{
      title:decision==='DUYỆT'?'Duyệt yêu cầu chỉnh sửa':'Từ chối yêu cầu chỉnh sửa',
      label:'Ghi chú xử lý',
      placeholder:'Ghi chú (không bắt buộc)',
      confirmText:decision==='DUYỆT'?'Duyệt yêu cầu':'Xác nhận từ chối',
      danger:decision!=='DUYỆT'
    });
    if(note===null)return;
    google.script.run.withSuccessHandler(function(res){
      alertV13((res&&res.success?'✅ ':'❌ ')+(res?res.message:''));
      taiYeuCauChinhSuaAdminV4();
    }).xuLyYeuCauChinhSuaV4(id,decision,note||'',{token:adminDangNhapInfo.sessionToken});
  }
  function getAdminAuthV69(){
    const token=(adminDangNhapInfo&&adminDangNhapInfo.sessionToken)||(currentUnifiedLoginV4&&currentUnifiedLoginV4.sessions&&currentUnifiedLoginV4.sessions.ADMIN&&currentUnifiedLoginV4.sessions.ADMIN.sessionToken)||'';
    return {token};
  }
  function taiQuyenDacBietV69(){
    const body=document.getElementById('specialPermissionBodyV69');
    if(!body||!hasRoleV4('ADMIN'))return;
    body.innerHTML='<tr><td colspan="6" class="text-center text-muted">Đang tải...</td></tr>';
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){body.innerHTML='<tr><td colspan="6" class="text-center text-danger">'+escapeHtml(res&&res.message||'Không tải được dữ liệu')+'</td></tr>';return;}
      const rows=res.data||[];
      body.innerHTML=rows.length?rows.map(r=>{
        const active=r.kich_hoat!==false;
        const range=escapeHtml(String(r.tu_ngay||''))+' → '+escapeHtml(String(r.den_ngay||'Không giới hạn'));
        return `<tr><td class="fw-semibold">${escapeHtml(r.tai_khoan||'')}</td><td>${escapeHtml(r.quyen||'')}</td><td>${range}</td><td>${escapeHtml(r.ly_do||'')}</td><td>${active?'<span class="badge text-bg-success">Đang hiệu lực</span>':'<span class="badge text-bg-secondary">Đã thu hồi</span>'}</td><td>${active?`<button type="button" class="btn btn-sm btn-outline-danger" onclick="thuHoiQuyenDacBietUiV69(decodeURIComponent('${encodeURIComponent(String(r.id||''))}'))">Thu hồi</button>`:''}</td></tr>`;
      }).join(''):'<tr><td colspan="6" class="text-center text-muted">Chưa cấp quyền đặc biệt nào.</td></tr>';
    }).withFailureHandler(function(err){body.innerHTML='<tr><td colspan="6" class="text-center text-danger">'+escapeHtml((err&&err.message)||String(err||'Lỗi'))+'</td></tr>';}).layQuyenDacBietV69(getAdminAuthV69());
  }
  function luuQuyenDacBietUiV69(){
    const account=String(document.getElementById('specialPermissionAccountV69')?.value||'').trim();
    const quyen=String(document.getElementById('specialPermissionCodeV69')?.value||'PROXY_SIGN').trim();
    const tuNgay=String(document.getElementById('specialPermissionFromV69')?.value||'').trim();
    const denNgay=String(document.getElementById('specialPermissionToV69')?.value||'').trim();
    const lyDo=String(document.getElementById('specialPermissionReasonV69')?.value||'').trim();
    if(!account){showToastV9('Vui lòng nhập tài khoản cần cấp quyền.','danger');return;}
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){showToastV9(res&&res.message||'Không cấp được quyền.','danger');return;}
      showToastV9('Đã cấp quyền đặc biệt V69.','success');
      taiQuyenDacBietV69();
    }).withFailureHandler(function(err){showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).luuQuyenDacBietV69({taiKhoan:account,quyen,tuNgay,denNgay,lyDo,kichHoat:true},getAdminAuthV69());
  }
  function thuHoiQuyenDacBietUiV69(id){
    const reason=prompt('Lý do thu hồi quyền:','Thu hồi phân quyền V69');
    if(reason===null)return;
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){showToastV9(res&&res.message||'Không thu hồi được quyền.','danger');return;}
      showToastV9('Đã thu hồi quyền.','success');taiQuyenDacBietV69();
    }).withFailureHandler(function(err){showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).thuHoiQuyenDacBietV69(String(id||''),String(reason||''),getAdminAuthV69());
  }

  function taiNhatKyAdminV4(){
    if(!adminDangNhapInfo)return;
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success)return;
      document.getElementById('auditBodyV4').innerHTML=(res.data||[]).map(x=>`<tr><td>${escapeHtml(x.time)}</td><td>${escapeHtml(x.role)}</td><td>${escapeHtml(x.ten||x.sdt)}</td><td>${escapeHtml(x.action)}</td><td>${escapeHtml(x.target)}</td><td>${escapeHtml(x.reason)}</td></tr>`).join('');
    }).layNhatKyV4(150,{token:adminDangNhapInfo.sessionToken});
  }
  function saoLuuNgayV4(){
    google.script.run.withSuccessHandler(function(res){document.getElementById('systemStatusV4').innerText=(res&&res.success?'✅ Đã sao lưu: '+res.name:'❌ '+(res?res.message:'Lỗi'));})
      .saoLuuDuLieuV4({token:adminDangNhapInfo.sessionToken});
  }
  function kiemTraToanVenV4(){
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){document.getElementById('systemStatusV4').innerText='❌ '+(res?res.message:'Lỗi');return;}
      document.getElementById('systemStatusV4').innerText=`🔏 Đã kiểm ${res.checked} bản ghi V4; lỗi toàn vẹn: ${res.invalidCount}; bản ghi cũ/chưa ký: ${res.legacyCount}.`;
    }).kiemTraToanVenDuLieuV4({token:adminDangNhapInfo.sessionToken});
  }

  function kiemTraSupabaseKHBDV61Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken){
      alertV13('⚠️ Phiên Admin không hợp lệ.');return;
    }
    setBusyV13(true,'Đang kiểm tra Supabase...');
    const status=document.getElementById('systemStatusV4');
    google.script.run
      .withSuccessHandler(function(res){
        setBusyV13(false);
        if(!res||!res.success){
          if(status)status.textContent='❌ Supabase: '+(res&&res.message?res.message:'Không kiểm tra được kết nối.');
          return;
        }
        const count=(res.khbdCount===null||res.khbdCount===undefined)?'?':res.khbdCount;
        if(status)status.textContent=`✅ Supabase KHBD hoạt động bình thường · ${count} dòng KHBD · ${res.latencyMs||0} ms · chế độ ${res.mode||'PRIMARY'}.`;
        showToastV9('Supabase KHBD đang hoạt động.','success');
      })
      .withFailureHandler(function(err){
        setBusyV13(false);
        if(status)status.textContent='❌ '+(err&&err.message?err.message:'Không kết nối được máy chủ.');
      })
      .kiemTraSupabaseKHBDV61({token:adminDangNhapInfo.sessionToken});
  }


  function kiemTraSupabaseSoDauBaiV62Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken){alertV13('⚠️ Phiên Admin không hợp lệ.');return;}
    const status=document.getElementById('systemStatusV4');setBusyV13(true,'Đang kiểm tra Supabase Sổ đầu bài...');
    google.script.run.withSuccessHandler(function(res){
      setBusyV13(false);if(!res||!res.success){if(status)status.textContent='❌ Supabase SĐB: '+(res&&res.message?res.message:'Không kiểm tra được.');return;}
      const count=(res.count===null||res.count===undefined)?'?':res.count;
      if(status)status.textContent=`✅ Supabase SĐB hoạt động · ${count} bản ghi · ${res.latencyMs||0} ms · chế độ ${res.mode||'MIRROR'}.`;
      showToastV9('Supabase Sổ đầu bài đang hoạt động.','success');
    }).withFailureHandler(function(err){setBusyV13(false);if(status)status.textContent='❌ '+(err&&err.message?err.message:'Không kết nối được máy chủ.');})
      .kiemTraSupabaseSoDauBaiV62({token:adminDangNhapInfo.sessionToken});
  }
  async function dongBoSoDauBaiSupabaseV62Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken){alertV13('⚠️ Phiên Admin không hợp lệ.');return;}
    const ok=await confirmV13('Đồng bộ toàn bộ bản ghi Sổ đầu bài hiện có Record ID từ Google Sheet sang Supabase? Sau khi thành công hệ thống sẽ tự chuyển SĐB sang chế độ PRIMARY. Google Sheet không bị xóa.',{title:'Đồng bộ Sổ đầu bài',confirmText:'Đồng bộ và bật PRIMARY'});if(!ok)return;
    const status=document.getElementById('systemStatusV4');setBusyV13(true,'Đang đồng bộ Sổ đầu bài sang Supabase...');
    google.script.run.withSuccessHandler(function(res){
      setBusyV13(false);if(!res||!res.success){if(status)status.textContent='❌ '+(res&&res.message?res.message:'Đồng bộ thất bại.');return;}
      if(status)status.textContent=`✅ ${res.message} Đã quét ${res.scanned||0} dòng, bỏ qua ${res.skipped||0} dòng cũ chưa có Record ID.`;
      showToastV9('Đã bật Supabase PRIMARY cho Sổ đầu bài.','success');
    }).withFailureHandler(function(err){setBusyV13(false);if(status)status.textContent='❌ '+(err&&err.message?err.message:'Không đồng bộ được.');})
      .dongBoSoDauBaiSupabaseV62({token:adminDangNhapInfo.sessionToken});
  }
  function lamNongCacheV62Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken){alertV13('⚠️ Phiên Admin không hợp lệ.');return;}
    const status=document.getElementById('systemStatusV4');setBusyV13(true,'Đang làm nóng cache đăng nhập...');
    google.script.run.withSuccessHandler(function(res){setBusyV13(false);if(status)status.textContent=(res&&res.success?'⚡ '+res.message+' '+(res.elapsedMs||0)+' ms.':'❌ '+(res&&res.message||'Không làm nóng được cache.'));})
      .withFailureHandler(function(err){setBusyV13(false);if(status)status.textContent='❌ '+(err&&err.message?err.message:'Không kết nối được máy chủ.');})
      .lamNongCacheV62({token:adminDangNhapInfo.sessionToken});
  }


  let classGroupRowsV7031=[];
  function classGroupEscV7031(v){return typeof escapeHtml==='function'?escapeHtml(String(v??'')):String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function classGroupAuthV7031(){return typeof getAdminAuthV69==='function'?getAdminAuthV69():{token:(adminDangNhapInfo&&adminDangNhapInfo.sessionToken)||''};}
  function renderQuanHeLopNhomV7031(){
    const body=document.getElementById('classGroupBodyV7031'),sel=document.getElementById('classGroupClassV7031'),sum=document.getElementById('classGroupSummaryV7031');
    if(body)body.innerHTML=classGroupRowsV7031.length?classGroupRowsV7031.map(r=>`<tr><td class="fw-semibold">${classGroupEscV7031(r.tenLop)}</td><td class="text-center">${Number(r.khoi||0)||''}</td><td>${classGroupEscV7031(r.loaiLop||'')}</td><td>${(r.nhomLienQuan||[]).length?(r.nhomLienQuan||[]).map(x=>`<span class="badge text-bg-light border me-1">${classGroupEscV7031(x)}</span>`).join(''):'<span class="text-muted">—</span>'}</td><td><button type="button" class="btn btn-sm btn-outline-primary" onclick="suaQuanHeLopNhomV7031(decodeURIComponent('${encodeURIComponent(String(r.tenLop||''))}'))">Sửa</button></td></tr>`).join(''):'<tr><td colspan="5" class="text-center text-muted py-3">Chưa có lớp.</td></tr>';
    if(sel){const old=sel.value;sel.innerHTML='<option value="">-- Chọn lớp --</option>'+classGroupRowsV7031.map(r=>`<option value="${classGroupEscV7031(r.tenLop)}">${classGroupEscV7031(r.tenLop)} · ${classGroupEscV7031(r.loaiLop)}</option>`).join('');if(classGroupRowsV7031.some(r=>r.tenLop===old))sel.value=old;}
    if(sum){const linked=classGroupRowsV7031.filter(r=>(r.nhomLienQuan||[]).length).length;sum.textContent=`Năm học ${window.classGroupYearV7031||''} · ${classGroupRowsV7031.length} lớp · ${linked} lớp có nhóm học liên quan.`;}
    if(sel?.value)chonLopQuanHeV7031(sel.value);
  }
  async function taiQuanHeLopNhomV7031(force=false){
    if(!hasRoleV4('ADMIN'))return;
    const body=document.getElementById('classGroupBodyV7031');if(body&&(!classGroupRowsV7031.length||force))body.innerHTML='<tr><td colspan="5" class="text-center text-muted py-3">Đang tải...</td></tr>';
    try{
      const r=await callSodbEdgeRpcV67('layQuanHeLopNhomV7031',['',classGroupAuthV7031()]);
      if(!r?.success)throw new Error(r?.message||'Không tải được quan hệ lớp/nhóm.');
      window.classGroupYearV7031=r.namHoc||'';classGroupRowsV7031=r.rows||[];renderQuanHeLopNhomV7031();
    }catch(e){if(body)body.innerHTML=`<tr><td colspan="5" class="text-center text-danger py-3">${classGroupEscV7031(e.message||e)}</td></tr>`;showToastV9(e.message||String(e),'danger');}
  }
  function chonLopQuanHeV7031(lop){
    const r=classGroupRowsV7031.find(x=>x.tenLop===String(lop||'')),base=document.getElementById('classGroupBaseTypeV7031'),btn=document.getElementById('classGroupSaveV7031'),help=document.getElementById('classGroupHelpV7031');
    if(base)base.value=r?.loaiLop||'';
    document.querySelectorAll('.class-related-v7031').forEach(cb=>{cb.checked=!!r&&(r.nhomLienQuan||[]).includes(cb.value);cb.disabled=!r||!r.isMain;});
    if(btn)btn.disabled=!r||!r.isMain;
    if(help)help.innerHTML=r&&!r.isMain?`<span class="text-warning-emphasis"><b>${classGroupEscV7031(r.tenLop)}</b> đã là <b>${classGroupEscV7031(r.loaiLop)}</b>; không gắn thêm nhóm liên quan vào lớp nhóm độc lập.</span>`:'Nếu đây chỉ là lớp chủ nhiệm có học sinh tham gia GDTC, hãy khai báo thành viên thực tế ở mục <b>Học sinh &amp; phân nhóm</b>; quan hệ này không thay thế danh sách thành viên nhóm.';
  }
  function suaQuanHeLopNhomV7031(lop){
    const sel=document.getElementById('classGroupClassV7031');if(sel)sel.value=lop;chonLopQuanHeV7031(lop);document.getElementById('classGroupEditorV7031')?.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  async function luuQuanHeLopNhomV7031(){
    const lop=String(document.getElementById('classGroupClassV7031')?.value||'').trim();if(!lop){showToastV9('Chọn lớp cần khai báo quan hệ.','warning');return;}
    const row=classGroupRowsV7031.find(x=>x.tenLop===lop);if(!row?.isMain){showToastV9('Chỉ Lớp chính mới dùng mục Nhóm học liên quan.','warning');return;}
    const related=[...document.querySelectorAll('.class-related-v7031:checked')].map(x=>x.value);
    try{
      setBusyV13(true,'Đang lưu quan hệ lớp/nhóm...');
      const r=await callSodbEdgeRpcV67('luuQuanHeLopNhomV7031',[{tenLop:lop,nhomLienQuan:related},classGroupAuthV7031()]);
      if(!r?.success)throw new Error(r?.message||'Không lưu được quan hệ.');
      showToastV9(r.message||'Đã lưu quan hệ lớp/nhóm.','success');await taiQuanHeLopNhomV7031(true);
      const sel=document.getElementById('classGroupClassV7031');if(sel)sel.value=lop;chonLopQuanHeV7031(lop);
    }catch(e){alertV13('❌ '+(e.message||e));}finally{setBusyV13(false);}
  }

  async function taiFileMauLopV23(){
    if (retryWithXlsxV7(() => taiFileMauLopV23())) return;
    try{
      setBusyV13(true,'Đang lấy danh mục lớp mới nhất từ Supabase...');
      const res=await callSodbEdgeRpcV67('getDanhSachLopMoiV29',[]);
      if(!res?.success)throw new Error(res?.message||'Không tải được danh mục lớp Supabase.');
      const rows=[["Khối","Tên lớp","Nhóm sổ","Môn/KHBD","Trạng thái","Thứ tự"]];
      let order=1;
      ['10','11','12'].forEach(k=>{
        const names=res.classes?.[k]||[];
        names.forEach(lop=>{
          const meta=(res.classMeta&&res.classMeta[lop])||{};
          let nhom=String(meta.nhomSo||'').trim();
          if(!nhom){nhom=meta.type==='CHUYEN_DE'?'Chuyên đề':meta.type==='GDTC'?'GDTC':'Lớp chính';}
          rows.push([Number(meta.khoi||k),lop,nhom,String(meta.monKhbd||meta.subject||''),String(meta.trangThai||'Đang dùng'),order++]);
        });
      });
      const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(rows);
      ws['!cols']=[{wch:8},{wch:26},{wch:18},{wch:22},{wch:14},{wch:10}];
      XLSX.utils.book_append_sheet(wb,ws,"Lớp");
      XLSX.writeFile(wb,"FileMau_DanhSachLop_Tu_Supabase.xlsx");
      showToastV9(`Đã tạo file mẫu từ ${Math.max(0,rows.length-1)} lớp hiện có trên Supabase.`,'success');
    }catch(err){alertV13('❌ Không tạo được file mẫu lớp: '+(err?.message||err));}
    finally{setBusyV13(false);}
  }



  /* V70.4.6.6 - Admin class editor + Môn/KHBD guard */
  function classTypeNeedsKhbdV70466(type,status){
    const k=normalizeTextKey(type||''), st=normalizeTextKey(status||'dang dung');
    if(st.includes('ngung'))return false;
    return k.includes('chuyen de')||k.includes('cau long')||k.includes('bong chuyen')||k==='gdtc'||k.includes('giao duc the chat');
  }
  function validateClassRowKhbdV70466(r,rowNo){
    const lop=String(r?.[1]||'').trim(),type=String(r?.[2]||'').trim(),subject=String(r?.[3]||'').trim(),status=String(r?.[4]||'Đang dùng').trim()||'Đang dùng';
    if(!lop)return '';
    if(classTypeNeedsKhbdV70466(type,status)&&!subject)return `Dòng ${rowNo}: ${lop} (${type||'nhóm đặc thù'}) chưa khai báo Môn/KHBD.`;
    if(normalizeTextKey(type).includes('chuyen de')&&normalizeTextKey(subject)==='chuyen de')return `Dòng ${rowNo}: ${lop} phải khai báo môn thực của Chuyên đề, không dùng “Chuyên đề” làm Môn/KHBD.`;
    return '';
  }
  function classRowsForDirectEditorV70466(){
    const out=[];Object.values(classMetaV26||{}).forEach(m=>{if(!m||!m.lop)return;out.push(m);});
    return out.sort((a,b)=>Number(a.khoi||0)-Number(b.khoi||0)||String(a.lop).localeCompare(String(b.lop),'vi'));
  }
  function refreshClassDirectEditorV70466(){
    const sel=document.getElementById('classDirectExistingV70466');
    if(sel){const current=sel.value,rows=classRowsForDirectEditorV70466();sel.innerHTML='<option value="">-- Tạo mới / chọn lớp để sửa --</option>'+rows.map(m=>`<option value="${escapeHtml(String(m.lop||''))}">${escapeHtml(String(m.lop||''))} · K${escapeHtml(String(m.khoi||''))} · ${escapeHtml(String(m.nhomSo||m.type||'Lớp chính'))}</option>`).join('');if(rows.some(m=>String(m.lop)===current))sel.value=current;}
    const missing=classRowsForDirectEditorV70466().filter(m=>classTypeNeedsKhbdV70466(m.nhomSo||m.type,m.trangThai||'Đang dùng')&&!String(m.monKhbd||m.subject||'').trim());
    const warn=document.getElementById('classKhbdGuardWarningV70466');
    if(warn){warn.classList.toggle('d-none',!missing.length);warn.innerHTML=missing.length?`<b>Cần bổ sung Môn/KHBD cho ${missing.length} lớp đang dùng:</b> ${missing.slice(0,16).map(m=>escapeHtml(String(m.lop))).join(', ')}${missing.length>16?'…':''}`:'';}
    syncClassDirectKhbdV70466();
  }
  function clearClassDirectEditorV70466(){
    const ids={classDirectExistingV70466:'',classDirectGradeV70466:'10',classDirectNameV70466:'',classDirectTypeV70466:'Lớp chính',classDirectSubjectV70466:'',classDirectStatusV70466:'Đang dùng',classDirectOrderV70466:'999'};
    Object.entries(ids).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.value=v;});
    const st=document.getElementById('classDirectStatusTextV70466');if(st)st.textContent='Đang tạo lớp mới.';syncClassDirectKhbdV70466();
  }
  function loadClassDirectEditorV70466(lop){
    const m=classRowsForDirectEditorV70466().find(x=>String(x.lop||'')===String(lop||''));if(!m){clearClassDirectEditorV70466();return;}
    const type=String(m.nhomSo||'').trim()||(m.type==='CHUYEN_DE'?'Chuyên đề':m.type==='GDTC'?'GDTC':'Lớp chính');
    [['classDirectGradeV70466',String(m.khoi||'10')],['classDirectNameV70466',String(m.lop||'')],['classDirectTypeV70466',type],['classDirectSubjectV70466',String(m.monKhbd||m.subject||'')],['classDirectStatusV70466',String(m.trangThai||'Đang dùng')],['classDirectOrderV70466',String(m.thuTu||m.order||999)]].forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.value=v;});
    const st=document.getElementById('classDirectStatusTextV70466');if(st)st.textContent=`Đang sửa ${m.lop}. Tên lớp là khóa nhận diện; muốn đổi tên nên tạo lớp mới rồi ngừng lớp cũ.`;syncClassDirectKhbdV70466();
  }
  function syncClassDirectKhbdV70466(){
    const type=String(document.getElementById('classDirectTypeV70466')?.value||''),status=String(document.getElementById('classDirectStatusV70466')?.value||'Đang dùng'),input=document.getElementById('classDirectSubjectV70466'),req=document.getElementById('classDirectSubjectRequiredV70466'),needed=classTypeNeedsKhbdV70466(type,status);
    if(req)req.classList.toggle('d-none',!needed);if(input){input.required=needed;if((type==='Cầu lông'||type==='Bóng chuyền')&&!String(input.value||'').trim())input.value=type;}
  }
  async function saveClassDirectV70466(){
    if(!adminDangNhapInfo?.sessionToken)return;
    const khoi=Number(document.getElementById('classDirectGradeV70466')?.value||0),lop=String(document.getElementById('classDirectNameV70466')?.value||'').trim(),type=String(document.getElementById('classDirectTypeV70466')?.value||'').trim(),subject=canonicalSubjectV6955(document.getElementById('classDirectSubjectV70466')?.value||''),status=String(document.getElementById('classDirectStatusV70466')?.value||'Đang dùng').trim(),order=Number(document.getElementById('classDirectOrderV70466')?.value||999)||999;
    if(![10,11,12].includes(khoi)){alertV13('⚠️ Chọn đúng khối 10, 11 hoặc 12.');return;}if(!lop){alertV13('⚠️ Vui lòng nhập tên lớp.');return;}
    const existing=document.getElementById('classDirectExistingV70466').value;
    if(existing && existing!==lop){alertV13('Tên lớp là khóa nhận diện. Để đổi tên, hãy tạo lớp mới rồi ngừng lớp cũ.');return;}
    if(!existing && classRowsForDirectEditorV70466().some(row=>normalizeTextKey(row.lop)===normalizeTextKey(lop))){alertV13('Tên lớp đã có. Chọn lớp hiện có để sửa.');return;}
    const err=validateClassRowKhbdV70466([khoi,lop,type,subject,status,order],1);if(err){alertV13('⚠️ '+err.replace(/^Dòng 1:\s*/,''));document.getElementById('classDirectSubjectV70466')?.focus();return;}
    try{setBusyV13(true,'Đang lưu lớp vào Supabase...');const res=await callSodbEdgeRpcV67('capNhatDanhSachLopV701',[[[khoi,lop,type,subject,status,order]],'UPSERT',{token:adminDangNhapInfo.sessionToken}]);if(!res?.success)throw new Error(res?.message||'Không lưu được lớp.');applyClassCatalogV23(res);classCatalogLoadedAtV47=Date.now();const sel=document.getElementById('classDirectExistingV70466');if(sel)sel.value=lop;loadClassDirectEditorV70466(lop);try{await taiQuanHeLopNhomV7031(true);}catch(_e){}masterLoadedV696=false;if(document.getElementById('assignment-tab')?.classList.contains('active'))await taiDuLieuGocAdminV696(true);showToastV9(`Đã lưu ${lop}${subject?' · '+subject:''}.`,'success');}
    catch(e){alertV13('❌ '+(e.message||e));}finally{setBusyV13(false);}
  }

  function docFileExcelLopV23(event){
    if(!window.XLSX){
      const input=event&&event.target;
      ensureXlsxV7().then(()=>docFileExcelLopV23({target:input})).catch(err=>alertV13('❌ '+(err.message||err)));
      return;
    }
    const f=event.target.files[0];
    if(!f)return;
    const rd=new FileReader();
    rd.onload=function(e){
      try{
        const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
        const preferred=wb.SheetNames.find(n=>normalizeTextKey(n)==='lop')||wb.SheetNames[0];
        const ws=wb.Sheets[preferred];
        const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
        parsedLopDataV23=(rows||[]).slice(1).filter(r=>r.some(v=>String(v).trim()!==''));
        const khbdErrors=parsedLopDataV23.map((r,i)=>validateClassRowKhbdV70466(r,i+2)).filter(Boolean);
        document.getElementById('lopPreviewV23').innerHTML=khbdErrors.length?`<span class="text-danger fw-semibold">Đã đọc ${parsedLopDataV23.length} dòng nhưng có ${khbdErrors.length} lỗi Môn/KHBD.</span><br>${khbdErrors.slice(0,8).map(escapeHtml).join('<br>')}${khbdErrors.length>8?'<br>…':''}`:`Đã đọc ${parsedLopDataV23.length} dòng lớp từ sheet "${escapeHtml(preferred)}". Không phát hiện lớp đặc thù đang dùng thiếu Môn/KHBD.`;
      }catch(err){
        parsedLopDataV23=[];
        alertV13('❌ File danh sách lớp không hợp lệ: '+err);
      }
    };
    rd.readAsArrayBuffer(f);
  }

  function applyClassCatalogV23(res){
    if(!res)return;
    if(res.success===false||!applyCatalogDataV20261027(res))return;
    // V70.4.6.49.6.3.21: snapshot at response time, never at request time.
    const liveViewLop=document.getElementById('viewLop')?.value||'';
    chonKhoiLopView();
    const liveViewSelect=document.getElementById('viewLop');
    if(liveViewSelect&&[...liveViewSelect.options].some(o=>o.value===liveViewLop))liveViewSelect.value=liveViewLop;
    chonKhoiLopInput();chonKhoiLopAdmin();khoiTaoDanhSachLopGiamThi();
    try{refreshClassDirectEditorV70466();}catch(_e){}
    try{sessionStorage.removeItem('SODB_V6_BOOTSTRAP');sessionStorage.removeItem(bootstrapCacheKeyV62());}catch(e){}
  }


  async function themMauChuyenDe12V27Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    const rows=[];for(let i=1;i<=13;i++)rows.push([12,`12 Chuyên đề ${String(i).padStart(2,'0')}`,'Chuyên đề','','Ngừng',100+i]);
    setBusyV13(true,'Đang thêm mẫu Chuyên đề 12 vào Supabase...');
    try{
      const res=await callSodbEdgeRpcV67('capNhatDanhSachLopV701',[rows,'APPEND',{token:adminDangNhapInfo.sessionToken}]);
      setBusyV13(false);if(!res?.success){alertV13('❌ '+(res?.message||'Không cập nhật được danh mục lớp.'));return;}
      applyClassCatalogV23(res);alertV13(`✅ Đã bổ sung ${Number(res.rows||0)} dòng mẫu Chuyên đề 12 vào Supabase.`);
      const p=document.getElementById('lopPreviewV23');if(p)p.innerText=`Supabase đã bổ sung ${Number(res.rows||0)} lớp mẫu; các dòng đã tồn tại được giữ nguyên.`;try{await taiQuanHeLopNhomV7031(true);}catch(_e){}
    }catch(err){setBusyV13(false);alertV13('❌ Không thêm được mẫu Chuyên đề 12: '+(err?.message||err));}
  }

  async function themLopChuyenDeV27Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    const lop=String(document.getElementById('specialClassNameV27')?.value||'').trim();
    const mon=canonicalSubjectV6955(document.getElementById('specialClassSubjectV27')?.value);
    if(!lop){alertV13('⚠️ Vui lòng nhập tên lớp chuyên đề.');return;}
    if(!mon){alertV13('⚠️ Vui lòng nhập Môn/KHBD.');return;}
    const khoi=Number(lop.match(/^(10|11|12)/)?.[1]||12);if(khoi!==12){alertV13('⚠️ Chức năng thêm nhanh này dành cho Chuyên đề khối 12.');return;}
    setBusyV13(true,'Đang cập nhật lớp chuyên đề trên Supabase...');
    try{
      const res=await callSodbEdgeRpcV67('capNhatDanhSachLopV701',[[[12,lop,'Chuyên đề',mon,'Đang dùng',999]],'UPSERT',{token:adminDangNhapInfo.sessionToken}]);
      setBusyV13(false);if(!res?.success){alertV13('❌ '+(res?.message||'Không cập nhật được lớp chuyên đề.'));return;}
      applyClassCatalogV23(res);document.getElementById('specialClassNameV27').value='';document.getElementById('specialClassSubjectV27').value='';
      const p=document.getElementById('lopPreviewV23');if(p)p.innerText=`Đã cập nhật ${lop} - ${mon} trên Supabase.`;try{await taiQuanHeLopNhomV7031(true);}catch(_e){}alertV13(`✅ Đã cập nhật lớp chuyên đề ${lop} - ${mon}.`);
    }catch(err){setBusyV13(false);alertV13('❌ Không thêm được lớp chuyên đề: '+(err?.message||err));}
  }

  async function taoSheetLopV23Ui(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    try{
      const res=await callSodbEdgeRpcV67('getDanhSachLopMoiV29',[]);if(!res?.success)throw new Error(res?.message||'Không tải được danh mục lớp.');
      applyClassCatalogV23(res);classCatalogLoadedAtV47=Date.now();
      const count=['10','11','12'].reduce((n,k)=>n+(res.classes?.[k]?.length||0),0), main10=(res.mainClasses?.['10']||[]).length, main11=(res.mainClasses?.['11']||[]).length, main12=(res.mainClasses?.['12']||[]).length, p=document.getElementById('lopPreviewV23');if(p)p.innerText=`Đã làm mới ${count} lớp trực tiếp từ Supabase · Lớp chính: Khối 10 = ${main10}, Khối 11 = ${main11}, Khối 12 = ${main12}.`;
      showToastV9(`Đã làm mới danh mục lớp Supabase · Khối 10 có ${main10} lớp chính.`,'success');try{await taiQuanHeLopNhomV7031(true);}catch(_e){}
    }catch(err){alertV13('❌ Không làm mới được danh mục lớp Supabase: '+(err?.message||err));}
  }

  async function uploadLopV23(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    if(!parsedLopDataV23.length){alertV13('⚠️ Chưa chọn file danh sách lớp.');return;}
    const khbdErrors=parsedLopDataV23.map((r,i)=>validateClassRowKhbdV70466(r,i+2)).filter(Boolean);if(khbdErrors.length){alertV13('❌ Không thể import. Hãy bổ sung Môn/KHBD cho lớp đặc thù đang dùng.\n\n'+khbdErrors.slice(0,12).join('\n')+(khbdErrors.length>12?'\n…':''));return;}
    const mode=document.getElementById('lopModeV23').value;setBusyV13(true,'Đang cập nhật danh mục lớp trên Supabase...');
    try{
      const res=await callSodbEdgeRpcV67('capNhatDanhSachLopV701',[parsedLopDataV23,mode,{token:adminDangNhapInfo.sessionToken}]);
      setBusyV13(false);if(!res?.success){alertV13('❌ '+(res?.message||'Không import được danh sách lớp.'));return;}
      applyClassCatalogV23(res);classCatalogLoadedAtV47=Date.now();alertV13('✅ '+(res.message||'Đã cập nhật danh mục lớp Supabase.'));
      document.getElementById('lopPreviewV23').innerText=`Đã xử lý ${res.rows||0} lớp trên Supabase. Dropdown lớp đã được cập nhật.`;
      parsedLopDataV23=[];const input=document.getElementById('lopFileV23');if(input)input.value='';try{await taiQuanHeLopNhomV7031(true);}catch(_e){}
    }catch(err){setBusyV13(false);alertV13('❌ Không import được danh sách lớp: '+(err?.message||err));}
  }

  function taiFileMauHSV4(){
  if (retryWithXlsxV7(() => taiFileMauHSV4())) return;
    let data=[["Lớp","Mã HS","Họ tên","Trạng thái"],["10A01","HS001","Nguyễn Văn B","Đang học"]];
    let wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(data);XLSX.utils.book_append_sheet(wb,ws,"DanhSachHocSinh");XLSX.writeFile(wb,"FileMau_DanhSachHocSinh_V4.xlsx");
  }
  function setStudentImportUiV7015(state,message){
    const btn=document.getElementById('hsSaveBtnV4'),status=document.getElementById('hsImportStatusV7015');
    if(status){status.className='small mt-2 '+(state==='error'?'text-danger':state==='ok'?'text-success':'text-muted');status.textContent=message||'';}
    if(btn){btn.disabled=state==='busy'||!parsedHSDataV4.length;btn.classList.toggle('btn-primary',state!=='busy'&&!!parsedHSDataV4.length);btn.classList.toggle('btn-secondary',state==='busy'||!parsedHSDataV4.length);btn.innerHTML=state==='busy'?'<span class="spinner-border spinner-border-sm me-1"></span>Đang lưu...':'Lưu DS học sinh vào Supabase';}
  }
  function docFileExcelHSV4(event){
  if (!window.XLSX) { const input = event && event.target; ensureXlsxV7().then(() => docFileExcelHSV4({target: input})).catch(err => alertV13('❌ ' + (err.message || err))); return; }
    let f=event.target.files[0];if(!f)return;let rd=new FileReader();setStudentImportUiV7015('idle','Đang đọc file học sinh...');
    rd.onload=function(e){try{let wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'}),ws=wb.Sheets[wb.SheetNames[0]],rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});parsedHSDataV4=(rows||[]).slice(1).filter(r=>r.some(v=>String(v).trim()!==''));const p=document.getElementById('hsPreviewV4');if(p)p.innerText=`Đã đọc ${parsedHSDataV4.length} học sinh.`;setStudentImportUiV7015('ready',parsedHSDataV4.length?`Sẵn sàng lưu ${parsedHSDataV4.length.toLocaleString('vi-VN')} học sinh.`:'Không có dòng học sinh hợp lệ trong file.');}catch(err){parsedHSDataV4=[];setStudentImportUiV7015('error','File học sinh không hợp lệ.');alertV13('❌ File học sinh không hợp lệ: '+err);}};
    rd.readAsArrayBuffer(f);
  }
  async function uploadHSV4(){
    const auth=typeof getAdminAuthV69==='function'?getAdminAuthV69():{token:(adminDangNhapInfo&&adminDangNhapInfo.sessionToken)||''};
    if(!auth?.token){setStudentImportUiV7015('error','Phiên Admin không hợp lệ. Vui lòng đăng nhập lại.');alertV13('⚠️ Phiên Admin không hợp lệ.');return;}
    if(!parsedHSDataV4.length){setStudentImportUiV7015('error','Chưa có dữ liệu học sinh để lưu.');alertV13('⚠️ Chưa chọn file học sinh.');return;}
    const total=parsedHSDataV4.length,mode=document.getElementById('hsModeV4').value;
    setStudentImportUiV7015('busy',`Đang lưu ${total.toLocaleString('vi-VN')} học sinh vào Supabase...`);
    setBusyV13(true,`Đang lưu ${total.toLocaleString('vi-VN')} học sinh trên Supabase...`);
    try{
      const started=performance.now();
      const res=await callSodbEdgeRpcV67('capNhatDanhSachHocSinhV701',[parsedHSDataV4,mode,auth],45000);
      setBusyV13(false);if(!res?.success){setStudentImportUiV7015('error',res?.message||'Không lưu được danh sách học sinh.');alertV13('❌ '+(res?.message||'Không lưu được danh sách học sinh.'));return;}
      const ms=Math.round(performance.now()-started),p=document.getElementById('hsPreviewV4');if(p)p.innerText=`Năm học ${res.namHoc||''}: đã xử lý ${res.rows||0} học sinh trên Supabase.`;
      setStudentImportUiV7015('ok',`Đã lưu ${Number(res.rows||0).toLocaleString('vi-VN')} học sinh · ${ms} ms.`);
      parsedHSDataV4=[];const input=document.getElementById('hsFileV4');if(input)input.value='';const btn=document.getElementById('hsSaveBtnV4');if(btn)btn.disabled=true;alertV13('✅ '+(res.message||'Đã cập nhật danh sách học sinh Supabase.'));
    }catch(err){setBusyV13(false);setStudentImportUiV7015('error','Không lưu được: '+(err?.message||err));alertV13('❌ Không lưu được danh sách học sinh: '+(err?.message||err));}
  }

  function luuCauHinhUiV4(){
    if(!adminDangNhapInfo)return;
    // V70: SCHOOL_YEAR/WEEK1_START chỉ thay đổi qua School Year Lifecycle để không bỏ qua archive.
    let cfg={TKB_STRICT:document.getElementById('cfgTkbStrictV4').value};
    google.script.run.withSuccessHandler(function(res){alertV13((res&&res.success?'✅ ':'❌ ')+(res?res.message:''));})
      .luuCauHinhV4(cfg,{token:adminDangNhapInfo.sessionToken});
  }


  function taiDanhSachBackupV4(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    let sel=document.getElementById('backupSelectV4');sel.innerHTML='<option>⏳ Đang tải...</option>';
    google.script.run.withSuccessHandler(function(res){
      sel.innerHTML='<option value="">-- Chọn bản sao --</option>';
      if(!res||!res.success){alertV13('❌ '+(res?res.message:'Không tải được backup'));return;}
      (res.data||[]).forEach(function(x){sel.add(new Option(`${x.createdAt} — ${x.name}`,x.id));});
    }).lietKeBanSaoLuuV4({token:adminDangNhapInfo.sessionToken});
  }
  function phucHoiBackupUiV4(){
    return phucHoiBackupUiV11();
  }


  function taiYeuCauCuaToiV4(){
    if(!gvbmDangNhapInfo||!gvbmDangNhapInfo.sessionToken)return;
    let box=document.getElementById('myEditRequestsV4');box.innerHTML='⏳ Đang tải...';
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){box.innerHTML='❌ '+(res?escapeHtml(res.message):'Không tải được');return;}
      if(!res.data.length){box.innerHTML='<span class="text-muted">Chưa có yêu cầu chỉnh sửa.</span>';return;}
      box.innerHTML=res.data.map(function(x){
        let canEdit=x.trangThai==='ĐÃ DUYỆT';
        return `<div class="border rounded p-2 mb-1"><b>${escapeHtml(x.lop)} - Tuần ${escapeHtml(x.tuan)} - ${escapeHtml(x.buoi)} Tiết ${escapeHtml(x.tiet)}</b> · ${escapeHtml(x.trangThai)}<br><span class="text-muted">${escapeHtml(x.lyDo)}</span>${canEdit?`<br><button type="button" class="btn btn-warning btn-sm mt-1" onclick="taiBanGhiSuaV4(decodeURIComponent('${encodeURIComponent(String(x.recordId||''))}'))">✏️ Tải bản ghi để sửa</button>`:''}</div>`;
      }).join('');
    }).layYeuCauCuaToiV4({token:gvbmDangNhapInfo.sessionToken});
  }

  function taiBanGhiSuaV4(recordId){
    if(!recordId||!gvbmDangNhapInfo)return;
    google.script.run.withSuccessHandler(function(res){
      if(!res||!res.success){alertV13('❌ '+(res?res.message:'Không tải được bản ghi'));return;}
      let x=res.data;
      document.getElementById('ngayDay').value=x.ngay;
      document.getElementById('khoi').value=String(x.khoi||'').match(/\d+/)?.[0]||String(x.lop||'').match(/\d+/)?.[0]||'10';
      chonKhoiLopInput();document.getElementById('lop').value=x.lop;
      document.getElementById('buoiDay').value=x.buoi;
      document.getElementById('tietDay').value=String(x.tiet);
      capNhatTuanVaThu();
      if(isGdtcDetailSubjectV25(x.mon) && gvbmHasGdtcV25()){
        const baseMon=getGdtcBaseOptionValueV25();
        if(baseMon)document.getElementById('monHoc').value=baseMon;
        configureGdtcInputV25();
        configureTechnologyInputV657();
        document.getElementById('gdtcTeachingSubjectV25').value=x.mon;
      }else if(isTechnologyDetailSubjectV657(x.mon) && gvbmHasTechnologyV657()){
        const baseMon=getTechnologyBaseOptionValueV657();
        if(baseMon)document.getElementById('monHoc').value=baseMon;
        configureGdtcInputV25();
        configureTechnologyInputV657();
        document.getElementById('technologyTeachingSubjectV657').value=x.mon;
      }else{
        document.getElementById('monHoc').value=x.mon;
        configureGdtcInputV25();
        configureTechnologyInputV657();
      }
      document.getElementById('tietCT').value=x.tietCT||'';
      let sel=document.getElementById('tenBaiDaySelect');
      sel.innerHTML='<option value="KHAC">✏️ Nội dung đang chỉnh sửa</option>';sel.value='KHAC';
      let custom=document.getElementById('tenBaiDayCustom');custom.classList.remove('d-none');custom.required=true;custom.value=x.tenBai||'';
      document.getElementById('diemHocTap').value=x.diemHocTap;
      document.getElementById('diemKyLuat').value=x.diemKyLuat;
      document.getElementById('diemNeNep').value=x.diemNeNep;
      document.getElementById('hsVang').value=x.hsVang;
      document.getElementById('tenHSVang').value=x.tenHSVang||'';
      if(typeof refreshGroupAttendanceV6951==='function')Promise.resolve().then(()=>refreshGroupAttendanceV6951(Array.isArray(x.groupAbsentStudentIds)?x.groupAbsentStudentIds:[]));
      document.getElementById('nhanXet').value=x.nhanXet||'';
      teachingLoadV704649(x);
      document.getElementById('isTietTron').checked=!!x.isTietTron;
      if(Array.isArray(x.gdtcClasses)&&x.gdtcClasses.length){
        populateGdtcClassOptionsV26();
        const extra=x.gdtcClasses.filter(c=>c&&c!==x.lop);
        const c2=document.getElementById('gdtcClass2V26'),c3=document.getElementById('gdtcClass3V26');
        if(c2)c2.value=extra[0]||'';
        if(c3)c3.value=extra[1]||'';
        syncGdtcClassMixNoteV26();
      }
      editingRecordIdV4=recordId;
      let btn=document.getElementById('btnSubmit');btn.innerText='💾 Lưu chỉnh sửa đã được duyệt';btn.classList.remove('btn-primary');btn.classList.add('btn-warning');
      document.getElementById('btnCancelEditV4').classList.remove('d-none');
      window.scrollTo({top:document.getElementById('sodbForm').offsetTop-20,behavior:'smooth'});
    }).layBanGhiCuaToiV4(recordId,{token:gvbmDangNhapInfo.sessionToken});
  }

  function huyCheDoSuaV4(){
    editingRecordIdV4=null;
    teachingSuggestV704649();
    let btn=document.getElementById('btnSubmit');btn.innerText='Lưu vào Sổ Đầu Bài';btn.classList.remove('btn-warning');btn.classList.add('btn-primary');
    document.getElementById('btnCancelEditV4').classList.add('d-none');
    loadDanhSachBaiDay();
  }




  /* ===== V9 DASHBOARD + UX ===== */
  function showToastV9(message, type){
    const stack=document.getElementById('toastStackV9');
    if(!stack){ console.log(message); return; }
    const el=document.createElement('div');
    el.className='toast-v9 '+(type||'success');
    el.textContent=message||'';
    stack.appendChild(el);
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateY(-4px)'; el.style.transition='all .2s ease'; },3200);
    setTimeout(()=>el.remove(),3500);
  }

  function openTopTabV9(id){
    const btn=document.getElementById(id);
    if(!btn || btn.closest('li')?.classList.contains('d-none') || btn.closest('li')?.style.display==='none'){ showToastV9('Tài khoản hiện tại không có quyền sử dụng chức năng này.','danger'); return; }
    if(window.bootstrap&&bootstrap.Tab) bootstrap.Tab.getOrCreateInstance(btn).show();
  }

  /* V20: một yêu cầu cho một vai trò; bỏ phản hồi cũ khi đổi phạm vi. */
  let overviewStateV20={serial:0,pending:'',key:'',loadedAt:0,data:null,list:'recent',page:0};
  function schoolDateV20(){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const pick=t=>parts.find(x=>x.type===t).value;
    return pick('year')+'-'+pick('month')+'-'+pick('day');
  }
  function resetOverviewV20(){
    overviewStateV20={serial:overviewStateV20.serial+1,pending:'',key:'',loadedAt:0,data:null,list:'recent',page:0};
    const sel=document.getElementById('overviewRoleV20');if(sel)sel.innerHTML='';
    const date=document.getElementById('overviewDateV20');if(date)date.value=schoolDateV20();
    document.getElementById('overviewRowsV20').innerHTML='';
    document.getElementById('overviewMetricsV20').innerHTML='';
  }
  function setupOverviewV20(){
    if(!currentUnifiedLoginV4)return false;
    const sessions=currentUnifiedLoginV4.sessions||{},sel=document.getElementById('overviewRoleV20');
    const roles=['BGH','ADMIN','GIAM_THI','TTCM','GVCN','GVBM'].filter(r=>sessions[r]&&sessions[r].sessionToken);
    const old=sel.value;
    if([...sel.options].map(x=>x.value).join('|')!==roles.join('|')){
      sel.replaceChildren();roles.forEach(r=>sel.add(new Option(roleLabelV4(r),r)));
      if(roles.includes(old))sel.value=old;
    }
    document.getElementById('overviewRoleWrapV20').classList.toggle('d-none',roles.length<2);
    const day=document.getElementById('overviewDateV20');day.max=schoolDateV20();if(!day.value)day.value=day.max;
    return !!sel.value;
  }
  function changeOverviewRoleV20(){
    document.getElementById('overviewClassV20').innerHTML='';
    if(typeof syncAlertVisibilityV69553==='function')syncAlertVisibilityV69553();
    refreshDashboardV9(true);
  }
  function overviewActionV20(tab){
    if(tab==='gvcn-tab' && gvcnDangNhapInfo && overviewStateV20.data){
      gvcnDangNhapInfo.lop=overviewStateV20.data.lop;
      const sel=document.getElementById('gvcnAuthorizedClassV4');
      if(sel){
        const normalize=x=>String(x).replace(/([A-Z])0+(\d+)$/,'$1$2');
        const match=[...sel.options].find(o=>normalize(o.value)===normalize(gvcnDangNhapInfo.lop));
        if(match){sel.value=match.value;gvcnDangNhapInfo.lop=match.value;}
      }
      document.getElementById('gvcnWelcomeMsg').textContent='Lớp chủ nhiệm: '+gvcnDangNhapInfo.lop;
      document.getElementById('gvcnTuan').value=overviewStateV20.data.week;
      document.getElementById('gvcnSummaryContent').classList.add('d-none');
    }
    openTopTabV9(tab);
  }

  function renderOverviewActionsV20(role){
    const actions={
      GVBM:[['Nhập tiết học','input-tab'],['Xem sổ đầu bài','view-tab'],['Tiết của tôi','my-lessons-tab-v70468']],
      GVCN:[['Kiểm tra và chốt tuần','gvcn-tab'],['Xem sổ đầu bài','view-tab']],
      TTCM:[['Kế hoạch bài dạy','ttcm-tab']],
      BGH:[['Trung tâm duyệt tuần','bgh-workflow-tab-v698'],['Điều hành tiết dạy','control-tab-v693'],['Kế hoạch bài dạy','ttcm-tab'],['Xem sổ đầu bài','view-tab']],
      GIAM_THI:[['Điều hành tiết dạy','control-tab-v693'],['Tra cứu, thống kê','giamthi-tab']],
      ADMIN:[['Trung tâm duyệt tuần','bgh-workflow-tab-v698'],['Điều hành tiết dạy','control-tab-v693'],['Quản trị hệ thống','admin-tab']]
    };
    document.getElementById('overviewActionsV20').innerHTML=(actions[role]||[]).map((a,i)=>
      `<button type="button" class="btn ${i?'btn-outline-primary':'btn-primary'}" onclick="overviewActionV20('${a[1]}')">${escapeHtml(a[0])}</button>`).join('');
  }
  function refreshDashboardV9(force){
    if(!setupOverviewV20())return;
    const role=document.getElementById('overviewRoleV20').value;
    if(typeof syncAlertVisibilityV69553==='function')syncAlertVisibilityV69553();
    const session=currentUnifiedLoginV4.sessions[role];
    const classSelect=document.getElementById('overviewClassV20');
    const titles={BGH:'Dashboard Ban Giám hiệu',GIAM_THI:'Dashboard Giám thị',GVBM:'Dashboard Giáo viên',GVCN:'Dashboard Giáo viên chủ nhiệm',TTCM:'Dashboard Tổ chuyên môn',ADMIN:'Dashboard Quản trị'};
    document.getElementById('overviewTitleV52').textContent=titles[role]||'Dashboard';
    document.getElementById('overviewRoleBadgeV52').textContent=roleLabelV4(role);
    const dashEl=document.getElementById('tabDashboardV9');if(dashEl){[...dashEl.classList].filter(c=>c.startsWith('overview-role-')&&c.endsWith('-v52')).forEach(c=>dashEl.classList.remove(c));dashEl.classList.add('overview-role-'+role.toLowerCase().replace('_','')+'-v52');}
    document.getElementById('overviewClassWrapV20').classList.toggle('d-none',role!=='GVCN');
    if(role==='GVCN'&&!classSelect.options.length){
      (session.dsLop&&session.dsLop.length?session.dsLop:[session.lop]).filter(Boolean).forEach(l=>classSelect.add(new Option(l,l)));
      if(session.lop)classSelect.value=session.lop;
    }
    const options={date:document.getElementById('overviewDateV20').value,lop:role==='GVCN'?classSelect.value:'',force:force===true};
    const key=[session.sessionToken,role,options.date,options.lop].join('|');
    if(overviewStateV20.pending===key)return;
    if(force!==true&&overviewStateV20.data&&overviewStateV20.key===key&&Date.now()-overviewStateV20.loadedAt<45000)return;
    const serial=++overviewStateV20.serial,login=currentUnifiedLoginV4;
    overviewStateV20.pending=key;overviewStateV20.data=null;
    renderOverviewActionsV20(role);
document.getElementById('overviewScopeV20').textContent='Đang tải tổng quan công việc';
    document.getElementById('overviewWeekV20').textContent='—';
    document.getElementById('overviewUpdatedV20').textContent='Đang tải dữ liệu…';
    document.getElementById('overviewDataV20').setAttribute('aria-busy','true');
    document.getElementById('overviewErrorV20').classList.add('d-none');
    document.getElementById('overviewProgressV20').classList.add('d-none');
    document.getElementById('overviewAnalyticsV52').classList.add('d-none');
    document.getElementById('overviewNeNepChartV52').innerHTML='';
    document.getElementById('overviewClassAlertV52').innerHTML='';
    document.getElementById('overviewClosureV20').classList.add('d-none');
    document.getElementById('overviewRefreshV20').disabled=true;
    document.getElementById('overviewNoticesV20').innerHTML='';
    document.getElementById('overviewListsV20').innerHTML='';
    document.getElementById('overviewListNoteV20').textContent='';
    document.getElementById('overviewCountV20').textContent='';
    document.getElementById('overviewPrevV20').disabled=true;document.getElementById('overviewNextV20').disabled=true;
    document.getElementById('overviewMetricsV20').innerHTML=[1,2,3,4].map(()=>'<div class="overview-metric-v20"><span>Đang tải</span><strong>—</strong><small>Đang kiểm tra dữ liệu</small></div>').join('');
    document.getElementById('overviewRowsV20').innerHTML='<tr><td colspan="5" class="overview-empty-v20">Đang tải danh sách…</td></tr>';
    function current(){return serial===overviewStateV20.serial&&currentUnifiedLoginV4===login;}
    function finish(){overviewStateV20.pending='';document.getElementById('overviewRefreshV20').disabled=false;document.getElementById('overviewDataV20').setAttribute('aria-busy','false');}
    function fail(message){
      if(!current())return;finish();
      const error=document.getElementById('overviewErrorV20');error.textContent=message||'Không tải được tổng quan. Bấm Cập nhật để thử lại.';error.classList.remove('d-none');
      document.getElementById('overviewUpdatedV20').textContent='Chưa cập nhật được dữ liệu';
      document.getElementById('overviewMetricsV20').innerHTML=[1,2,3,4].map(()=>'<div class="overview-metric-v20"><span>Chưa có dữ liệu</span><strong>—</strong></div>').join('');
      document.getElementById('overviewRowsV20').innerHTML='<tr><td colspan="5" class="overview-empty-v20">Chưa tải được danh sách.</td></tr>';
    }
    function handleDashboardSuccessV64(res,source,elapsedMs){
      if(!current())return;
      console.info('[V66 PERF] Dashboard tổng:',Math.round(Number(elapsedMs)||0)+'ms','server:',(res&&res.serverMs!==undefined?res.serverMs:'—')+'ms','cache:',!!(res&&res.cacheHit),'source:',source,role);
      if(!res||!res.success){fail(res&&res.message);return;}
      finish();overviewStateV20.key=key;overviewStateV20.loadedAt=Date.now();overviewStateV20.data=res;

      document.getElementById('overviewWeekV20').textContent='Tuần '+res.week+' · Năm học '+res.schoolYear;
      document.getElementById('overviewUpdatedV20').textContent='Cập nhật '+res.updatedAt;
      document.getElementById('overviewScopeV20').textContent=res.scope||'Tổng quan công việc';
      document.getElementById('overviewMetricsV20').innerHTML=res.metrics.map(m=>{
        const tag=m.list?'button':'div',warn=['unsigned','mixed','late'].includes(m.list)&&Number(m.value)>0;
        const extra=m.list?` type="button" onclick="selectOverviewListV20('${m.list}')"`:'';
        return `<${tag}${extra} class="overview-metric-v20${warn?' needs-attention':''}"><span>${escapeHtml(m.label)}</span><strong>${m.value===null?'—':escapeHtml(m.value)}</strong><small>${escapeHtml(m.detail)}</small></${tag}>`;
      }).join('');
      document.getElementById('overviewNoticesV20').innerHTML=(res.notices||[]).map(n=>`<div class="overview-notice-v20">${escapeHtml(n)}</div>`).join('');
      if(res.progress&&res.progress.total>0){
        const pct=Math.round(res.progress.done*100/res.progress.total);
        document.getElementById('overviewProgressV20').classList.remove('d-none');
        document.getElementById('overviewProgressTextV20').textContent='Đã ghi '+res.progress.done+'/'+res.progress.total+' phần tiết · '+pct+'%';
        const hint=document.getElementById('overviewProgressHintV31');
        if(hint)hint.textContent=res.role==='GVCN'?'Tiến độ ghi sổ của lớp chủ nhiệm':'Tiến độ dữ liệu trong phạm vi đã chọn';
        document.getElementById('overviewBarV20').style.width=pct+'%';
        document.getElementById('overviewMeterV20').setAttribute('aria-valuenow',String(pct));
      }
      if(res.closure){const c=document.getElementById('overviewClosureV20');c.textContent=res.closure.text;c.classList.remove('d-none');}
      if(res.role==='BGH'&&Array.isArray(res.neNepTrend)){
        document.getElementById('overviewAnalyticsV52').classList.remove('d-none');
        document.getElementById('overviewChartRangeV52').textContent='Đến tuần '+res.week;
        renderNeNepChartV52(res.neNepTrend);
        renderClassNeNepV52(res.classNeNep||[]);
      }
      const candidateKeys=['unsigned','mixed','late','recent'];
      const first=candidateKeys.find(k=>res.lists[k]&&res.lists[k].total>0)||'recent';
      selectOverviewListV20(first);
    }

    // V70.3: Dashboard tuyệt đối lazy-load; không đọc bundle từ phản hồi đăng nhập.

    const dashPerfStartedV66=performance.now();
    const tokenV66=String(session.sessionToken||'');
    if(tokenV66.startsWith('v66.')){
      callSodbEdgeV66({action:'dashboard',token:tokenV66,options}).then(function(res){
        if(res&&res.success){handleDashboardSuccessV64(res,'EDGE',performance.now()-dashPerfStartedV66);return;}
        throw new Error(res&&res.message?res.message:'Không tải được Dashboard Edge.');
      }).catch(function(edgeErr){
        console.warn('[V66 DASH EDGE] Fallback Apps Script:',edgeErr);
        const fallbackStarted=performance.now();
        google.script.run.withSuccessHandler(function(res){handleDashboardSuccessV64(res,'RPC_FALLBACK',performance.now()-fallbackStarted);})
          .withFailureHandler(()=>fail('Kết nối không thành công. Bấm Cập nhật để thử lại.')).layDashboardChuyenNghiepV66Fallback(options,{token:tokenV66});
      });
      return;
    }
    google.script.run.withSuccessHandler(function(res){
      handleDashboardSuccessV64(res,'RPC_FALLBACK',performance.now()-dashPerfStartedV66);
    }).withFailureHandler(()=>fail('Kết nối không thành công. Bấm Cập nhật để thử lại.')).layDashboardChuyenNghiepV66Fallback(options,{token:session.sessionToken});
  }
  function renderNeNepChartV52(rows){
    const el=document.getElementById('overviewNeNepChartV52');if(!el)return;
    const data=(rows||[]).filter(x=>x&&x.week);
    if(!data.length){el.innerHTML='<div class="overview-chart-empty-v52">Chưa có dữ liệu nề nếp để vẽ biểu đồ.</div>';return;}
    const W=760,H=250,p={l:42,r:16,t:18,b:34},plotW=W-p.l-p.r,plotH=H-p.t-p.b;
    const weeks=data.map(x=>Number(x.week));const minW=Math.min(...weeks),maxW=Math.max(...weeks);
    const x=w=>p.l+(maxW===minW?plotW/2:(w-minW)/(maxW-minW)*plotW);
    const y=v=>p.t+(10-Number(v))/10*plotH;
    const series=[['k10','Khối 10','#2563eb'],['k11','Khối 11','#f59e0b'],['k12','Khối 12','#10b981']];
    const grid=[0,2,4,6,8,10].map(v=>`<line x1="${p.l}" y1="${y(v)}" x2="${W-p.r}" y2="${y(v)}" class="chart-grid-v52"/><text x="${p.l-9}" y="${y(v)+4}" text-anchor="end" class="chart-label-v52">${v}</text>`).join('');
    const ticks=data.filter((_,i)=>data.length<=10||i===0||i===data.length-1||i%Math.ceil(data.length/8)===0).map(d=>`<text x="${x(d.week)}" y="${H-10}" text-anchor="middle" class="chart-label-v52">T${d.week}</text>`).join('');
    const paths=series.map(([key,label,color])=>{
      const pts=data.filter(d=>d[key]!==null&&d[key]!==undefined&&Number.isFinite(Number(d[key]))).map(d=>[x(d.week),y(d[key]),d]);
      if(!pts.length)return '';
      const path=pts.map((pt,i)=>(i?'L':'M')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)).join(' ');
      const dots=pts.map(pt=>`<circle cx="${pt[0]}" cy="${pt[1]}" r="3.2" fill="${color}"><title>${label} · Tuần ${pt[2].week}: ${Number(pt[2][key]).toFixed(2)}</title></circle>`).join('');
      return `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
    }).join('');
    el.innerHTML=`<div class="overview-chart-legend-v52">${series.map(s=>`<span><i style="background:${s[2]}"></i>${s[1]}</span>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${grid}${ticks}${paths}</svg>`;
  }
  function renderClassNeNepV52(rows){
    const el=document.getElementById('overviewClassAlertV52');if(!el)return;
    const arr=(rows||[]).slice(0,8);
    if(!arr.length){el.innerHTML='<div class="overview-class-empty-v52">Chưa có dữ liệu nề nếp trong tuần.</div>';return;}
    el.innerHTML=arr.map((r,i)=>`<div class="overview-class-row-v52"><span class="overview-rank-v52">${i+1}</span><div><strong>${escapeHtml(r.lop)}</strong><small>${escapeHtml(r.count)} tiết có điểm</small></div><b>${Number(r.avg).toFixed(2)}</b></div>`).join('');
  }
  function selectOverviewListV20(key){
    const data=overviewStateV20.data;if(!data||!data.lists[key])return;
    overviewStateV20.list=key;overviewStateV20.page=0;
    const listKeys=Object.keys(data.lists);
    document.getElementById('overviewListsV20').innerHTML=listKeys.map(k=>{
      const l=data.lists[k];return `<button type="button" class="${k===key?'active':''}" aria-pressed="${k===key}" onclick="selectOverviewListV20('${k}')">${escapeHtml(l.label)}<b>${l.total}</b></button>`;
    }).join('');
    document.getElementById('overviewListNoteV20').textContent=key==='mixed'?'Kiểm tra số giáo viên khác nhau trong từng tiết trộn; trạng thái chữ ký xem tại mục Chưa ký.'
      :key==='late'?'Các tiết trong tuần đến ngày đã chọn, có thời điểm lưu sang ngày sau ngày dạy.'
      :'Các phần môn/giáo viên từ đầu tuần đến ngày đã chọn; một tiết trộn có thể có hai phần.';
    renderOverviewRowsV20();
  }
  function renderOverviewRowsV20(){
    const data=overviewStateV20.data;if(!data)return;
    const l=data.lists[overviewStateV20.list],start=overviewStateV20.page*8,rows=l.rows.slice(start,start+8);
    document.getElementById('overviewRowsV20').innerHTML=rows.length?rows.map((r,i)=>{
      const day=(r.date||'').split('-').reverse().join('/');
      const buoi={Sang:'Sáng',Chieu:'Chiều',DayBu:'Dạy bù'}[r.buoi]||r.buoi;
      return `<tr><td><strong>${escapeHtml(r.lop)}</strong><small>${escapeHtml(day)}</small></td><td>${escapeHtml(buoi)} · Tiết ${escapeHtml(r.tiet)}</td><td><strong>${escapeHtml(r.mon)}</strong><small>${escapeHtml(r.tenGV||'Chưa xác định giáo viên')}</small></td><td><span class="overview-status-v20${r.status==='Đã ghi'?' recorded':''}">${escapeHtml(r.status)}</span>${r.time?'<small>Lưu '+escapeHtml(r.time)+'</small>':''}</td><td><button type="button" class="btn btn-sm btn-outline-primary" onclick="openOverviewRecordV20(${start+i})" aria-label="Xem sổ lớp ${escapeHtml(r.lop)}">Xem sổ</button></td></tr>`;
    }).join(''):`<tr><td colspan="5" class="overview-empty-v20">${escapeHtml(l.empty)}</td></tr>`;
    document.getElementById('overviewCountV20').textContent=l.rows.length?
      `${start+1}–${Math.min(start+8,l.rows.length)} / ${l.total} bản ghi`+(l.total>l.rows.length?' · Xem '+l.rows.length+' bản ghi đầu; tra cứu chi tiết để xem đầy đủ.':''):'0 bản ghi';
    document.getElementById('overviewPrevV20').disabled=start===0;
    document.getElementById('overviewNextV20').disabled=start+8>=l.rows.length;
  }
  function pageOverviewV20(direction){
    const d=overviewStateV20.data;if(!d)return;
    const last=Math.max(0,Math.ceil(d.lists[overviewStateV20.list].rows.length/8)-1);
    overviewStateV20.page=Math.max(0,Math.min(last,overviewStateV20.page+direction));renderOverviewRowsV20();
  }
  function openOverviewRecordV20(index){
    const data=overviewStateV20.data;if(!data)return;
    const row=data.lists[overviewStateV20.list].rows[index];if(!row)return;
    const grade=String(row.lop).slice(0,2),gradeSelect=document.getElementById('viewKhoi');
    gradeSelect.value=grade;chonKhoiLopView();
    const sel=document.getElementById('viewLop'),normalize=x=>String(x).replace(/([A-Z])0+(\d+)$/,'$1$2');
    const match=[...sel.options].find(o=>normalize(o.value)===normalize(row.lop));
    if(match)sel.value=match.value;else{sel.add(new Option(row.lop,row.lop));sel.value=row.lop;}
    document.getElementById('viewTuan').value=data.week;
    openTopTabV9('view-tab');traCuuSoDauBaiTuanGop();
  }


  function findFieldWrapperV16(el){
    if(!el)return null;
    return el.closest('.col-md-2, .col-md-3, .col-md-4, .col-md-5, .col-md-6, .col-md-8, .col-md-9, .col-lg-2, .col-lg-3, .col-lg-4, .col-lg-6, .col-lg-8, .col-sm-6, .col-sm-12, .mb-3, .mb-2, .form-group') || el.parentElement;
  }

  function initInputCompactV16(){
    const ids=['ngayDay','khoi','lop','buoiDay','tietDay','monHoc','gdtcTeachingSubjectV25','technologyTeachingSubjectV657','tenBaiDaySelect','tenBaiDayCustom','tietCT','hsVang','tenHSVang','nhanXet','diemHocTap','diemKyLuat','diemNeNep','isTietTron'];
    ids.forEach(id=>{
      const el=document.getElementById(id);
      const wrap=findFieldWrapperV16(el);
      if(wrap){
        wrap.classList.remove('d-none','advanced-input-v16');
        wrap.classList.add('input-priority-v16');
        delete wrap.dataset.v16AdvancedBound;
        const badge=wrap.querySelector('.advanced-badge-v16');
        if(badge)badge.remove();
      }
    });
    const s=document.getElementById('autoFillStatusV12');
    if(s)s.classList.add('d-none');
  }

  function toggleAdvancedInputV16(){ return; }

  document.addEventListener('DOMContentLoaded',function(){
    initInputCompactV16();
    const dashboardBtn=document.getElementById('dashboard-tab-v9');
    if(dashboardBtn) dashboardBtn.addEventListener('shown.bs.tab',refreshDashboardV9);
    document.querySelectorAll('#sodbTab .nav-link').forEach(btn=>{
      btn.addEventListener('shown.bs.tab',()=>syncMobileRoleNavV54(btn.id));
    });
    const moreBtn=document.getElementById('mobileMoreBtnV54'),moreMenu=document.getElementById('mobileMoreMenuV54');
    if(moreBtn&&moreMenu){
      moreBtn.addEventListener('click',function(e){e.stopPropagation();moreMenu.classList.toggle('d-none');});
      document.addEventListener('click',function(e){if(!moreMenu.contains(e.target)&&e.target!==moreBtn)moreMenu.classList.add('d-none');});
    }
    rebuildMobileRoleNavV54();
  });


  let actionModalResolverV11=null;
  function actionDialogV11(options){
    options=options||{};
    const modalEl=document.getElementById('actionModalV11');
    if(!modalEl||!window.bootstrap)return Promise.resolve(null);
    document.getElementById('actionModalTitleV11').textContent=options.title||'Xác nhận thao tác';
    document.getElementById('actionModalMessageV11').textContent=options.message||'';
    const input=document.getElementById('actionModalInputV11');
    const label=document.getElementById('actionModalLabelV11');
    const hint=document.getElementById('actionModalHintV11');
    const confirmBtn=document.getElementById('actionModalConfirmV11');
    const needsInput=!!options.input;
    input.classList.toggle('d-none',!needsInput);
    label.classList.toggle('d-none',!needsInput);
    hint.classList.toggle('d-none',!needsInput||!options.hint);
    label.textContent=options.label||'Nhập thông tin';
    hint.textContent=options.hint||'';
    input.type=options.type||'text';
    input.value='';
    input.placeholder=options.placeholder||'';
    confirmBtn.textContent=options.confirmText||'Xác nhận';
    confirmBtn.className='btn '+(options.danger?'btn-danger':'btn-primary');

    return new Promise(resolve=>{
      actionModalResolverV11=resolve;
      const modal=bootstrap.Modal.getOrCreateInstance(modalEl);
      const onConfirm=()=>{
        const value=needsInput?input.value:null;
        if(options.requiredValue && value!==options.requiredValue){
          input.classList.add('is-invalid');
          return;
        }
        input.classList.remove('is-invalid');
        cleanup(); modal.hide(); resolve(needsInput?value:true);
      };
      const onHidden=()=>{ cleanup(); resolve(null); };
      function cleanup(){
        confirmBtn.removeEventListener('click',onConfirm);
        modalEl.removeEventListener('hidden.bs.modal',onHidden);
      }
      confirmBtn.addEventListener('click',onConfirm);
      modalEl.addEventListener('hidden.bs.modal',onHidden,{once:true});
      modal.show();
      if(needsInput)setTimeout(()=>input.focus(),250);
    });
  }

  /* V11: khôi phục dữ liệu bằng dialog thay prompt/confirm trình duyệt */
  async function phucHoiBackupUiV11(){
    if(!adminDangNhapInfo||!adminDangNhapInfo.sessionToken)return;
    const id=document.getElementById('backupSelectV4').value;
    if(!id){showToastV9('Hãy chọn bản sao cần khôi phục.','danger');return;}
    const code=await actionDialogV11({
      title:'Khôi phục dữ liệu',
      message:'Đây là thao tác thay đổi dữ liệu toàn hệ thống. Hệ thống sẽ tạo một bản sao an toàn trước khi khôi phục.',
      input:true,label:'Nhập PHUC_HOI để xác nhận',requiredValue:'PHUC_HOI',
      placeholder:'PHUC_HOI',confirmText:'Khôi phục dữ liệu',danger:true
    });
    if(code!=='PHUC_HOI')return;
    document.getElementById('systemStatusV4').innerText='⏳ Đang khôi phục dữ liệu...';
    google.script.run.withSuccessHandler(function(res){
      document.getElementById('systemStatusV4').innerText=(res&&res.success?'✅ ':'❌ ')+(res?res.message:'Không khôi phục được');
      if(res&&res.success){taiNhatKyAdminV4();showToastV9(res.message||'Khôi phục thành công.','success');}
      else showToastV9((res&&res.message)||'Không khôi phục được.','danger');
    }).phucHoiDuLieuV4(id,code,{token:adminDangNhapInfo.sessionToken});
  }






  /* V69.5.5.2: RESET KHBD AN TOÀN + DANH MỤC MÔN TÁCH RIÊNG */
  function getAdminAuthV69552(){
    return {token:(adminDangNhapInfo&&adminDangNhapInfo.sessionToken)||(currentUnifiedLoginV4?.sessions?.ADMIN?.sessionToken)||''};
  }
  function loadResetKhbdSubjectsV69552(){
    const sel=document.getElementById('resetKhbdSubjectV69552');if(!sel)return;
    sel.innerHTML='<option value="">-- Đang tải môn --</option>';
    google.script.run.withSuccessHandler(function(res){
      let data=Array.isArray(res)?res:(res&&Array.isArray(res.data)?res.data:[]);
      data=canonicalSubjectListV6955(data).sort((a,b)=>a.localeCompare(b,'vi'));
      sel.innerHTML='<option value="">-- Chọn môn --</option>';data.forEach(m=>sel.add(new Option(m,m)));
      const cleanSel=document.getElementById('cleanupKhbdSubjectV7046519');
      if(cleanSel){cleanSel.innerHTML='<option value="">Tất cả môn</option>';data.forEach(m=>cleanSel.add(new Option(m,m)));}
    }).withFailureHandler(function(){sel.innerHTML='<option value="">-- Không tải được môn --</option>';const cleanSel=document.getElementById('cleanupKhbdSubjectV7046519');if(cleanSel)cleanSel.innerHTML='<option value="">Tất cả môn</option>';}).getDanhSachMonAdminV7(getAdminAuthV69552());
  }
  function syncResetKhbdClassV69552(){
    const grade=String(document.getElementById('resetKhbdGradeV69552')?.value||''),scope=String(document.getElementById('resetKhbdScopeV69552')?.value||'SUBJECT'),sel=document.getElementById('resetKhbdClassV69552');if(!sel)return;
    sel.disabled=scope!=='CLASS';sel.innerHTML='<option value="">-- Chọn lớp --</option>';
    if(scope==='CLASS'){(dsLopTheoKhoi[grade]||[]).forEach(l=>sel.add(new Option(l,l)));}
  }
  function initResetKhbdAdminV69552(){loadResetKhbdSubjectsV69552();syncResetKhbdClassV69552();initKhbdCleanupV7046519();}
  function resetKhbdAdminV69552(){
    const khoi=Number(document.getElementById('resetKhbdGradeV69552')?.value||0),mon=canonicalSubjectV6955(document.getElementById('resetKhbdSubjectV69552')?.value),scope=String(document.getElementById('resetKhbdScopeV69552')?.value||'SUBJECT'),lop=String(document.getElementById('resetKhbdClassV69552')?.value||'').trim(),reason=String(document.getElementById('resetKhbdReasonV69552')?.value||'').trim();
    if(!khoi||!mon){showToastV9('Vui lòng chọn Khối và Môn.','danger');return;}if(scope==='CLASS'&&!lop){showToastV9('Vui lòng chọn lớp cần reset.','danger');return;}
    const target=scope==='CLASS'?`${lop} - ${mon}`:`Khối ${khoi} - ${mon}`;
    const warning=scope==='CLASS'?`Reset lựa chọn KHBD của ${target}? Trạng thái duyệt của môn vẫn được giữ.`:`Reset TOÀN BỘ trạng thái duyệt và lựa chọn KHBD của ${target}? KHBD gốc không bị xóa.`;
    if(!confirm(warning))return;
    const btn=document.getElementById('btnResetKhbdV69552');if(btn){btn.disabled=true;btn.textContent='Đang reset...';}
    google.script.run.withSuccessHandler(function(res){
      if(btn){btn.disabled=false;btn.textContent='Reset KHBD';}
      if(!res||!res.success){alertV13('❌ '+(res?.message||'Không reset được KHBD.'));return;}
      lessonPlanCache={};try{sessionStorage.removeItem(bootstrapCacheKeyV62());}catch(_e){}
      const out=document.getElementById('resetKhbdResultV69552');if(out){const d=res.deleted||{};out.className='alert alert-success mt-3 mb-0';out.textContent=`${res.message} Đã dọn: duyệt ${d.approval||0}, lựa chọn tuần ${d.usage||0}, lựa chọn tiết ${d.detail||0}.`;}
      showToastV9('Đã reset KHBD và làm mới cache trên trình duyệt này.','success');
      loadResetKhbdSubjectsV69552();
    }).withFailureHandler(function(err){if(btn){btn.disabled=false;btn.textContent='Reset KHBD';}alertV13('❌ '+String(err&&err.message||err));})
      .resetKhbdAdminV69552({khoi,mon,scope,lop,reason},getAdminAuthV69552());
  }


  /* V70.4.6.49.6.3.19: DỌN KHBD DƯ TUẦN 1-6 — ADMIN, CÓ PREVIEW */
  function initKhbdCleanupV7046519(){
    const f=document.getElementById('cleanupKhbdFromWeekV7046519'),t=document.getElementById('cleanupKhbdToWeekV7046519');
    if(f&&!f.value)f.value='1';if(t&&!t.value)t.value='6';
    const st=document.getElementById('cleanupKhbdStatusV7046519');if(st&&!st.textContent.trim())st.textContent='Bấm Rà soát KHBD dư để xem trước; chưa có dữ liệu nào bị xóa.';
  }
  function khbdCleanupFiltersV7046519(){
    return {
      fromWeek:Number(document.getElementById('cleanupKhbdFromWeekV7046519')?.value||1),
      toWeek:Number(document.getElementById('cleanupKhbdToWeekV7046519')?.value||6),
      khoi:Number(document.getElementById('cleanupKhbdGradeV7046519')?.value||0),
      mon:canonicalSubjectV6955(document.getElementById('cleanupKhbdSubjectV7046519')?.value||''),
      lop:String(document.getElementById('cleanupKhbdClassV7046519')?.value||'').trim(),
      teacher:String(document.getElementById('cleanupKhbdTeacherV7046519')?.value||'').trim()
    };
  }
  function khbdCleanupStatusTextV7046519(x){
    if(x.status==='USED_LOCKED')return '<span class="badge text-bg-success">Đã dùng · Giữ</span>';
    if(x.status==='KEEP_CARRYOVER')return '<span class="badge text-bg-warning">Nghỉ/Bỏ tiết · Giữ tồn</span>';
    if(x.status==='ORPHAN_CANDIDATE')return '<span class="badge text-bg-danger">KHBD gốc đã mất · Có thể dọn</span>';
    return '<span class="badge text-bg-primary">Chưa dùng · Có thể dọn</span>';
  }
  function renderKhbdCleanupV7046519(res){
    window.__KHBD_CLEANUP_V7046519__=res||{rows:[]};
    const stats=res?.stats||{},metric=document.getElementById('cleanupKhbdMetricsV7046519');
    if(metric)metric.innerHTML=`<div class="row g-2"><div class="col-6 col-lg-3"><div class="border rounded p-2 bg-light"><div class="small text-muted">Tổng đã rà</div><div class="fs-5 fw-bold">${Number(stats.total||0)}</div></div></div><div class="col-6 col-lg-3"><div class="border rounded p-2 bg-light"><div class="small text-muted">Có thể dọn</div><div class="fs-5 fw-bold text-primary">${Number(stats.candidate||0)}</div></div></div><div class="col-6 col-lg-3"><div class="border rounded p-2 bg-light"><div class="small text-muted">Đã dùng</div><div class="fs-5 fw-bold text-success">${Number(stats.used||0)}</div></div></div><div class="col-6 col-lg-3"><div class="border rounded p-2 bg-light"><div class="small text-muted">Cần giữ tồn</div><div class="fs-5 fw-bold text-warning">${Number(stats.carryover||0)}</div></div></div></div>`;
    const rows=Array.isArray(res?.rows)?res.rows:[],tbody=document.getElementById('cleanupKhbdBodyV7046519');
    if(!tbody)return;
    if(!rows.length){tbody.innerHTML='<tr><td colspan="10" class="text-center text-muted py-4">Không có dữ liệu phù hợp bộ lọc.</td></tr>';return;}
    tbody.innerHTML=rows.map((x,i)=>`<tr class="${x.canDelete?'':'table-light'}"><td class="text-center"><input class="form-check-input cleanup-khbd-check-v7046519" type="checkbox" data-index="${i}" ${x.canDelete?'checked':'disabled'}></td><td>${escapeHtml(String(x.tuan||''))}</td><td>${escapeHtml(x.lop||'')}</td><td>${escapeHtml(x.mon||'')}</td><td>${escapeHtml(x.tietPPCT||'')}</td><td style="min-width:260px">${escapeHtml(x.noiDung||'')}</td><td>${escapeHtml(x.tenGv||x.taiKhoan||'')}<div class="small text-muted">${escapeHtml(x.taiKhoan||'')}</div></td><td>${khbdCleanupStatusTextV7046519(x)}</td><td><span class="small">${escapeHtml(x.nguon||'')}</span></td><td><span class="small text-muted">${escapeHtml(x.selectedAt||'')}</span></td></tr>`).join('');
    const all=document.getElementById('cleanupKhbdCheckAllV7046519');if(all)all.checked=rows.some(x=>x.canDelete);
  }
  function toggleKhbdCleanupAllV7046519(checked){document.querySelectorAll('.cleanup-khbd-check-v7046519:not(:disabled)').forEach(el=>{el.checked=!!checked;});}
  function xemTruocDonKhbdDuV7046519(){
    const f=khbdCleanupFiltersV7046519();
    if(f.fromWeek<1||f.toWeek>6||f.fromWeek>f.toWeek){showToastV9('Chức năng này chỉ dọn lịch sử Tuần 1–6.','warning');return;}
    const btn=document.getElementById('btnPreviewKhbdCleanupV7046519'),tbody=document.getElementById('cleanupKhbdBodyV7046519');
    if(btn){btn.disabled=true;btn.textContent='Đang rà soát...';}if(tbody)tbody.innerHTML='<tr><td colspan="10" class="text-center py-4">⏳ Đang đối chiếu KHBD với Sổ đầu bài...</td></tr>';
    google.script.run.withSuccessHandler(function(res){if(btn){btn.disabled=false;btn.textContent='Rà soát KHBD dư';}if(!res||!res.success){showToastV9(res?.message||'Không rà soát được KHBD.','danger');return;}renderKhbdCleanupV7046519(res);const st=document.getElementById('cleanupKhbdStatusV7046519');if(st)st.textContent=res.message||'';}).withFailureHandler(function(err){if(btn){btn.disabled=false;btn.textContent='Rà soát KHBD dư';}showToastV9(err?.message||String(err),'danger');}).xemTruocDonKhbdDuV7046519(f,getAdminAuthV69552());
  }
  function thucHienDonKhbdDuV7046519(){
    const state=window.__KHBD_CLEANUP_V7046519__,rows=Array.isArray(state?.rows)?state.rows:[];
    const selected=[...document.querySelectorAll('.cleanup-khbd-check-v7046519:checked')].map(el=>rows[Number(el.dataset.index)]).filter(x=>x&&x.canDelete);
    if(!selected.length){showToastV9('Chưa chọn KHBD dư cần xóa.','warning');return;}
    const reason=String(document.getElementById('cleanupKhbdReasonV7046519')?.value||'').trim();if(reason.length<5){showToastV9('Cần nhập lý do dọn KHBD ít nhất 5 ký tự.','warning');return;}
    if(!confirm(`Xóa ${selected.length} lựa chọn KHBD chưa dùng? KHBD gốc, tiết đã ghi và các bài cần dạy bù sẽ được giữ nguyên.`))return;
    const btn=document.getElementById('btnExecuteKhbdCleanupV7046519');if(btn){btn.disabled=true;btn.textContent='Đang dọn...';}
    const payload={...khbdCleanupFiltersV7046519(),reason,items:selected.map(x=>({taiKhoan:x.taiKhoan,lop:x.lop,khbdId:x.khbdId}))};
    google.script.run.withSuccessHandler(function(res){if(btn){btn.disabled=false;btn.textContent='Xóa KHBD dư đã chọn';}if(!res||!res.success){showToastV9(res?.message||'Không dọn được KHBD.','danger');return;}showToastV9(res.message||'Đã dọn KHBD dư.','success');lessonPlanCache={};try{sessionStorage.removeItem(bootstrapCacheKeyV62());}catch(_e){}xemTruocDonKhbdDuV7046519();}).withFailureHandler(function(err){if(btn){btn.disabled=false;btn.textContent='Xóa KHBD dư đã chọn';}showToastV9(err?.message||String(err),'danger');}).donKhbdDuV7046519(payload,getAdminAuthV69552());
  }


/* ========================================================================
   V69.5.5.3 - PHÂN QUYỀN TÀI KHOẢN TRỰC TIẾP TRÊN WEB
   ======================================================================== */
let accountPermissionsV69553=[];
let accountPermissionsLoadedAtV69553=0;
function permissionAuthV69553(){return getAdminAuthV69();}
function permissionRoleCheckedV69553(account,role){
  const id='perm_'+String(role||'').toLowerCase()+'_'+btoa(unescape(encodeURIComponent(String(account||'')))).replace(/[^a-zA-Z0-9]/g,'');
  const el=document.getElementById(id);return !!(el&&el.checked);
}
function permissionInputIdV69553(account,role){return 'perm_'+String(role||'').toLowerCase()+'_'+btoa(unescape(encodeURIComponent(String(account||'')))).replace(/[^a-zA-Z0-9]/g,'');}
function taiPhanQuyenTaiKhoanV69553(force){
  if(!hasRoleV4('ADMIN'))return;
  const body=document.getElementById('permissionAccountBodyV69553'),status=document.getElementById('permissionStatusV69553');
  if(!body)return;
  if(!force&&accountPermissionsV69553.length&&Date.now()-accountPermissionsLoadedAtV69553<60000){renderPhanQuyenTaiKhoanV69553();return;}
  body.innerHTML='<tr><td colspan="13" class="text-center text-muted py-4">Đang tải quyền tài khoản...</td></tr>';
  if(status)status.textContent='Đang đồng bộ từ Supabase...';
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){body.innerHTML='<tr><td colspan="13" class="text-center text-danger py-4">'+escapeHtml(res&&res.message||'Không tải được phân quyền')+'</td></tr>';return;}
    accountPermissionsV69553=Array.isArray(res.data)?res.data:[];accountPermissionsLoadedAtV69553=Date.now();
    if(status)status.textContent='Đã tải '+accountPermissionsV69553.length+' tài khoản · '+new Date().toLocaleTimeString('vi-VN');
    renderPhanQuyenTaiKhoanV69553();
  }).withFailureHandler(function(err){body.innerHTML='<tr><td colspan="13" class="text-center text-danger py-4">'+escapeHtml((err&&err.message)||String(err||'Lỗi'))+'</td></tr>';}).layPhanQuyenTaiKhoanV69553(permissionAuthV69553());
}
function renderPhanQuyenTaiKhoanV69553(){
  const body=document.getElementById('permissionAccountBodyV69553');if(!body)return;
  const q=String(document.getElementById('permissionSearchV69553')?.value||'').trim().toLowerCase();
  const rows=(accountPermissionsV69553||[]).filter(r=>!q||[r.taiKhoan,r.hoTen,r.chucVu,(r.mon||[]).join(' '),(r.roles||[]).join(' ')].join(' ').toLowerCase().includes(q));
  if(!rows.length){body.innerHTML='<tr><td colspan="13" class="text-center text-muted py-4">Không có tài khoản phù hợp.</td></tr>';return;}
  body.innerHTML=rows.map(r=>{
    const a=String(r.taiKhoan||''),enc=encodeURIComponent(a),roles=new Set(r.roles||[]),locked=String(a).toLowerCase()==='admin';
    const ck=(role,disabled=false)=>`<input class="form-check-input permission-role-check-v69553" type="checkbox" id="${permissionInputIdV69553(a,role)}" ${roles.has(role)?'checked':''} ${(locked||disabled)?'disabled':''}>`;
    const activeId=permissionInputIdV69553(a,'ACTIVE');
    const src=r.managed?'<span class="badge text-bg-primary">Tùy chỉnh</span>':'<span class="badge text-bg-light border text-secondary">Tự động</span>';
    const mon=Array.isArray(r.mon)?r.mon.join(', '):'';
    const loginState=r.loginLocked?`<span class="badge text-bg-danger">Đang khóa</span><small class="d-block text-danger mt-1">đến ${escapeHtml(r.loginBlockedUntil||'')}</small><small class="d-block text-muted">Sai ${Number(r.loginFailCount||0)} lần</small>`:`<span class="badge text-bg-success">Bình thường</span>${Number(r.loginFailCount||0)>0?`<small class="d-block text-muted mt-1">Sai ${Number(r.loginFailCount||0)} lần gần đây</small>`:''}`;
    const unlockBtn=r.loginLocked?`<button type="button" class="btn btn-sm btn-outline-danger ms-1" onclick="moKhoaDangNhapAdminV699(decodeURIComponent('${enc}'))">Mở khóa đăng nhập</button>`:'';
    return `<tr><td class="permission-account-v69553"><strong>${escapeHtml(a)}</strong></td><td>${escapeHtml(r.hoTen||'')}</td><td class="permission-meta-v69553"><div>${escapeHtml(r.chucVu||'')}</div><small class="text-muted">${escapeHtml(mon)}</small></td><td class="text-center">${ck('GVBM')}</td><td class="text-center">${ck('GVCN')}</td><td class="text-center">${ck('TTCM')}</td><td class="text-center">${ck('GIAM_THI')}</td><td class="text-center">${ck('BGH')}</td><td class="text-center">${ck('ADMIN')}</td><td class="text-center"><input class="form-check-input permission-role-check-v69553" type="checkbox" id="${activeId}" ${r.active!==false?'checked':''} ${locked?'disabled':''}></td><td>${loginState}</td><td>${src}</td><td class="permission-actions-v69553"><button type="button" class="btn btn-sm btn-primary me-1" onclick="luuPhanQuyenTaiKhoanV69553(decodeURIComponent('${enc}'))">Lưu</button><button type="button" class="btn btn-sm btn-outline-dark me-1 mt-1" onclick="moDatLaiMatKhauAdminV70464(decodeURIComponent('${enc}'))">Đặt lại mật khẩu</button>${r.managed&&!locked?`<button type="button" class="btn btn-sm btn-outline-secondary mt-1" onclick="khoiPhucPhanQuyenTuDongV69553(decodeURIComponent('${enc}'))">Khôi phục tự động</button>`:''}${unlockBtn}</td></tr>`;
  }).join('');
}
async function luuPhanQuyenTaiKhoanV69553(account){
  if(!hasRoleV4('ADMIN')||!account)return;
  const roles=['GVBM','GVCN','TTCM','GIAM_THI','BGH','ADMIN'].filter(r=>permissionRoleCheckedV69553(account,r));
  const active=permissionRoleCheckedV69553(account,'ACTIVE');
  if(active&&!roles.length){showToastV9('Tài khoản đang kích hoạt phải có ít nhất một vai trò.','warning');return;}
  const ok=await confirmV13(`Lưu phân quyền cho ${account}? Phiên đăng nhập hiện tại của tài khoản này sẽ bị thu hồi để quyền mới có hiệu lực.`,{title:'Cập nhật phân quyền',confirmText:'Lưu quyền'});if(!ok)return;
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){showToastV9(res&&res.message||'Không lưu được quyền.','danger');return;}
    showToastV9('Đã cập nhật phân quyền.','success');taiPhanQuyenTaiKhoanV69553(true);
  }).withFailureHandler(function(err){showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).luuPhanQuyenTaiKhoanV69553({taiKhoan:account,roles,active},permissionAuthV69553());
}
async function khoiPhucPhanQuyenTuDongV69553(account){
  if(!hasRoleV4('ADMIN')||!account)return;
  const ok=await confirmV13(`Khôi phục quyền tự động cho ${account}? Bản ghi tùy chỉnh sẽ bị xóa và hệ thống suy ra quyền từ phân công/chức vụ hiện có.`,{title:'Khôi phục quyền tự động',confirmText:'Khôi phục'});if(!ok)return;
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){showToastV9(res&&res.message||'Không khôi phục được quyền.','danger');return;}
    showToastV9('Đã khôi phục quyền tự động.','success');taiPhanQuyenTaiKhoanV69553(true);
  }).withFailureHandler(function(err){showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).khoiPhucPhanQuyenTuDongV69553(String(account),permissionAuthV69553());
}


/* ======================== V69.9 DATA GOVERNANCE ======================== */
async function moKhoaDangNhapAdminV699(account){
  if(!hasRoleV4('ADMIN')||!account)return;
  const ok=await confirmV13(`Mở khóa đăng nhập cho ${account}? Bộ đếm đăng nhập sai hiện tại sẽ được xóa ngay.`,{title:'Mở khóa đăng nhập',confirmText:'Mở khóa'});if(!ok)return;
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){showToastV9(res&&res.message||'Không mở khóa được tài khoản.','danger');return;}
    showToastV9(res.message||'Đã mở khóa đăng nhập.','success');taiPhanQuyenTaiKhoanV69553(true);
    if(document.getElementById('pills-governance-v699')?.classList.contains('active'))loadDataGovernanceV699(true);
  }).withFailureHandler(function(err){showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).moKhoaDangNhapAdminV699(String(account),permissionAuthV69553());
}

let governanceLoadedAtV699=0;
function governanceAuthV699(){return getAdminAuthV69();}
function loadDataGovernanceV699(force){
  if(!hasRoleV4('ADMIN'))return;
  if(!force&&governanceLoadedAtV699&&Date.now()-governanceLoadedAtV699<60000)return;
  const status=document.getElementById('governanceStatusV699'),body=document.getElementById('governanceIssueBodyV699');
  if(status)status.textContent='Đang rà soát dữ liệu gốc và trạng thái đăng nhập...';
  if(body)body.innerHTML='<tr><td colspan="5" class="text-center text-muted py-4">Đang kiểm tra...</td></tr>';
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){if(status)status.textContent=res&&res.message||'Không rà soát được dữ liệu.';return;}
    governanceLoadedAtV699=Date.now();renderDataGovernanceV699(res);
  }).withFailureHandler(function(err){if(status)status.textContent=(err&&err.message)||String(err||'Lỗi');}).layTrungTamChatLuongDuLieuV699(governanceAuthV699());
}
function renderDataGovernanceV699(res){
  const sum=res.summary||{},summary=document.getElementById('governanceSummaryV699'),status=document.getElementById('governanceStatusV699'),body=document.getElementById('governanceIssueBodyV699');
  if(summary)summary.innerHTML=[['Lỗi nghiêm trọng',sum.critical||0,'danger'],['Cần xử lý',sum.warning||0,'warning'],['Theo dõi',sum.info||0,'secondary'],['Tổng vấn đề',sum.total||0,'primary']].map(x=>`<div class="col-6 col-lg-3"><div class="border rounded p-3 h-100"><div class="small text-muted">${x[0]}</div><div class="fs-4 fw-bold text-${x[2]}">${x[1]}</div></div></div>`).join('');
  if(status)status.textContent='Rà soát lúc '+(res.generatedAt||'')+' · Hệ thống chỉ phát hiện, không tự sửa dữ liệu.';
  const rows=Array.isArray(res.issues)?res.issues:[];
  if(!body)return;if(!rows.length){body.innerHTML='<tr><td colspan="5" class="text-center text-success py-4">Không phát hiện vấn đề dữ liệu trong các kiểm tra V69.9.</td></tr>';return;}
  const badge=s=>s==='CRITICAL'?'<span class="badge text-bg-danger">Nghiêm trọng</span>':s==='WARNING'?'<span class="badge text-bg-warning">Cần xử lý</span>':'<span class="badge text-bg-secondary">Theo dõi</span>';
  body.innerHTML=rows.map(r=>`<tr><td>${badge(r.severity)}</td><td>${escapeHtml(r.category||'')}</td><td><strong>${escapeHtml(r.title||'')}</strong><small class="d-block text-muted">${escapeHtml(r.key||'')}</small></td><td>${escapeHtml(r.detail||'')}</td><td>${r.action?`<button class="btn btn-sm btn-outline-primary" type="button" onclick="openGovernanceActionV699('${escapeHtml(r.action)}')">Xử lý</button>`:'—'}</td></tr>`).join('');
}
function openGovernanceActionV699(action){
  if(action==='PERMISSIONS'){const b=document.getElementById('admin-account-permission-tab-v69553');if(b&&window.bootstrap)bootstrap.Tab.getOrCreateInstance(b).show();setTimeout(()=>taiPhanQuyenTaiKhoanV69553(true),80);return;}
  if(action==='MASTER_DATA'){const b=document.getElementById('admin-master-data-tab-v696');if(b&&window.bootstrap)bootstrap.Tab.getOrCreateInstance(b).show();setTimeout(()=>taiDuLieuGocAdminV696(true),80);}
}
function compactAuditJsonV699(raw){
  const s=String(raw||'').trim();if(!s)return '—';try{const o=JSON.parse(s);const out=JSON.stringify(o);return out.length>500?out.slice(0,500)+'…':out;}catch(_e){return s.length>500?s.slice(0,500)+'…':s;}
}
function loadGovernanceHistoryV699(){
  if(!hasRoleV4('ADMIN'))return;
  const f={recordId:String(document.getElementById('governanceHistoryRecordV699')?.value||'').trim(),account:String(document.getElementById('governanceHistoryAccountV699')?.value||'').trim(),action:String(document.getElementById('governanceHistoryActionV699')?.value||'').trim(),limit:150};
  const body=document.getElementById('governanceHistoryBodyV699'),status=document.getElementById('governanceHistoryStatusV699');if(body)body.innerHTML='<tr><td colspan="6" class="text-center text-muted py-4">Đang tải lịch sử...</td></tr>';
  google.script.run.withSuccessHandler(function(res){
    if(!res||!res.success){if(status)status.textContent=res&&res.message||'Không tải được lịch sử.';return;}const rows=res.data||[];if(status)status.textContent='Đã tải '+rows.length+' sự kiện gần nhất phù hợp bộ lọc.';
    if(body)body.innerHTML=rows.length?rows.map(r=>`<tr><td>${escapeHtml(r.time||'')}</td><td><strong>${escapeHtml(r.ten||r.account||'')}</strong><small class="d-block text-muted">${escapeHtml(r.account||'')} · ${escapeHtml(r.role||'')}</small></td><td><code>${escapeHtml(r.action||'')}</code></td><td>${escapeHtml(r.target||'')}</td><td><details><summary>Xem thay đổi</summary><div class="small mt-1"><b>Trước:</b><pre class="mb-1 text-wrap">${escapeHtml(compactAuditJsonV699(r.before))}</pre><b>Sau:</b><pre class="mb-0 text-wrap">${escapeHtml(compactAuditJsonV699(r.after))}</pre></div></details></td><td>${escapeHtml(r.reason||'')}</td></tr>`).join(''):'<tr><td colspan="6" class="text-center text-muted py-4">Không có lịch sử phù hợp.</td></tr>';
  }).withFailureHandler(function(err){if(status)status.textContent=(err&&err.message)||String(err||'Lỗi');}).layLichSuBanGhiV699(f,governanceAuthV699());
}


// V70.3.1: tải metadata Loại lớp / Nhóm học liên quan khi mở tab Danh mục lớp.
document.addEventListener('DOMContentLoaded',()=>{
  const tab=document.querySelector('[data-bs-target="#pills-classes"]');
  if(tab)tab.addEventListener('shown.bs.tab',()=>taiQuanHeLopNhomV7031(false));
});

/* ========================================================================
   V70.4.6.4 - ADMIN TẠO TÀI KHOẢN + ĐẶT LẠI MẬT KHẨU
   ======================================================================== */
function adminNewRolesV70464(){return [...document.querySelectorAll('.admin-new-role-v70464:checked')].map(x=>String(x.value||'').trim()).filter(Boolean);}
function clearCreateAccountV70464(){
  ['adminNewAccountV70464','adminNewNameV70464','adminNewPasswordV70464','adminNewPasswordConfirmV70464'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
  document.querySelectorAll('.admin-new-role-v70464').forEach(e=>{e.checked=String(e.value)==='GVBM';});
  const a=document.getElementById('adminNewActiveV70464');if(a)a.checked=true;
}
async function taoTaiKhoanAdminV70464(){
  if(!hasRoleV4('ADMIN'))return;
  const account=String(document.getElementById('adminNewAccountV70464')?.value||'').trim().replace(/\s+/g,''),name=String(document.getElementById('adminNewNameV70464')?.value||'').trim(),password=String(document.getElementById('adminNewPasswordV70464')?.value||''),confirmPw=String(document.getElementById('adminNewPasswordConfirmV70464')?.value||''),roles=adminNewRolesV70464(),active=document.getElementById('adminNewActiveV70464')?.checked!==false,status=document.getElementById('adminAccountCreateStatusV70464'),btn=document.getElementById('btnCreateAccountV70464');
  if(!account||!name||!password||!confirmPw){showToastV9('Vui lòng nhập đủ tài khoản, họ tên và mật khẩu.','warning');return;}
  if(password!==confirmPw){showToastV9('Xác nhận mật khẩu chưa khớp.','warning');return;}
  if(password.length<8||!/[A-Za-zÀ-ỹ]/.test(password)||!/[0-9]/.test(password)){showToastV9('Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số.','warning');return;}
  if(!roles.length){showToastV9('Vui lòng chọn ít nhất một vai trò.','warning');return;}
  const ok=await confirmV13(`Tạo tài khoản ${account} với vai trò: ${roles.join(', ')}?`,{title:'Tạo tài khoản mới',confirmText:'Tạo tài khoản'});if(!ok)return;
  if(btn){btn.disabled=true;btn.textContent='Đang tạo...';}if(status)status.textContent='Đang tạo credential và phân quyền trên Supabase...';
  google.script.run.withSuccessHandler(function(res){
    if(btn){btn.disabled=false;btn.textContent='+ Tạo tài khoản';}
    if(!res||!res.success){if(status)status.textContent='Không tạo được tài khoản.';showToastV9(res?.message||'Không tạo được tài khoản.','danger');return;}
    if(status)status.textContent=res.message||'Đã tạo tài khoản.';showToastV9(res.message||'Đã tạo tài khoản.','success');clearCreateAccountV70464();accountPermissionsV69553=[];accountPermissionsLoadedAtV69553=0;taiPhanQuyenTaiKhoanV69553(true);
  }).withFailureHandler(function(err){if(btn){btn.disabled=false;btn.textContent='+ Tạo tài khoản';}if(status)status.textContent='Lỗi tạo tài khoản.';showToastV9((err&&err.message)||String(err||'Lỗi'),'danger');}).taoTaiKhoanAdminV70464({taiKhoan:account,hoTen:name,matKhau:password,roles,active},permissionAuthV69553());
}
function moDatLaiMatKhauAdminV70464(account){
  if(!hasRoleV4('ADMIN')||!account)return;
  const row=(accountPermissionsV69553||[]).find(x=>String(x.taiKhoan||'')===String(account));
  const a=document.getElementById('adminResetAccountV70464'),label=document.getElementById('adminResetAccountLabelV70464'),p1=document.getElementById('adminResetPasswordV70464'),p2=document.getElementById('adminResetPasswordConfirmV70464'),st=document.getElementById('adminResetPasswordStatusV70464');
  if(a)a.value=account;if(label)label.textContent=(row?.hoTen?`${row.hoTen} · `:'')+account;if(p1)p1.value='';if(p2)p2.value='';if(st){st.className='d-none';st.textContent='';}
  const modal=document.getElementById('modalAdminResetPasswordV70464');if(modal&&window.bootstrap){bootstrap.Modal.getOrCreateInstance(modal).show();setTimeout(()=>p1?.focus(),180);}
}
function thucHienDatLaiMatKhauAdminV70464(){
  if(!hasRoleV4('ADMIN'))return;
  const account=String(document.getElementById('adminResetAccountV70464')?.value||'').trim(),password=String(document.getElementById('adminResetPasswordV70464')?.value||''),confirmPw=String(document.getElementById('adminResetPasswordConfirmV70464')?.value||''),btn=document.getElementById('btnAdminResetPasswordV70464'),st=document.getElementById('adminResetPasswordStatusV70464');
  if(!account)return;if(password!==confirmPw){showToastV9('Xác nhận mật khẩu chưa khớp.','warning');return;}if(password.length<8||!/[A-Za-zÀ-ỹ]/.test(password)||!/[0-9]/.test(password)){showToastV9('Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số.','warning');return;}
  if(btn){btn.disabled=true;btn.textContent='Đang lưu...';}if(st){st.className='alert alert-info mt-3 mb-0 py-2';st.textContent='Đang cập nhật mật khẩu và thu hồi phiên cũ...';}
  google.script.run.withSuccessHandler(function(res){
    if(btn){btn.disabled=false;btn.textContent='Lưu mật khẩu mới';}
    if(!res||!res.success){if(st){st.className='alert alert-danger mt-3 mb-0 py-2';st.textContent=res?.message||'Không đặt lại được mật khẩu.';}return;}
    if(st){st.className='alert alert-success mt-3 mb-0 py-2';st.textContent=res.message||'Đã đặt lại mật khẩu.';}showToastV9(res.message||'Đã đặt lại mật khẩu.','success');accountPermissionsV69553=[];accountPermissionsLoadedAtV69553=0;setTimeout(()=>taiPhanQuyenTaiKhoanV69553(true),250);
  }).withFailureHandler(function(err){if(btn){btn.disabled=false;btn.textContent='Lưu mật khẩu mới';}if(st){st.className='alert alert-danger mt-3 mb-0 py-2';st.textContent=(err&&err.message)||String(err||'Lỗi');}}).datLaiMatKhauAdminV70464({taiKhoan:account,matKhauMoi:password},permissionAuthV69553());
}


/* ===== V70.4.6.29: CẤU HÌNH GVCN THEO TUẦN + NHIỀU TUẦN + NGOẠI LỆ HS ===== */
let validatorConfigV7045={classRules:[],groupRules:[],profiles:[],classes:[],groups:[],namHoc:'',maxWeek:53};
let validatorBulkSelectedV7046=new Set(),validatorMultiWeeksV704629=new Set();
function validatorEscV7045(v){return typeof escapeHtml==='function'?escapeHtml(String(v??'')):String(v??'');}
function validatorAuthV7045(){return typeof getAdminAuthV69==='function'?getAdminAuthV69():{token:(adminDangNhapInfo&&adminDangNhapInfo.sessionToken)||''};}
function validatorSelectedWeekV704629(){return Number(document.getElementById('validatorWeekV704629')?.value||0);}
function validatorHasWeekProfileV704629(kind,target,week){return !!week&&(validatorConfigV7045.profiles||[]).some(p=>String(p.kind||'')===String(kind)&&String(p.target||'')===String(target)&&Number(p.tuan)===Number(week)&&p.is_active!==false);}
function validatorSelectedRulesV7045(){
  const kind=String(document.getElementById('validatorKindV7045')?.value||'CLASS'),target=String(document.getElementById('validatorTargetV7045')?.value||''),week=validatorSelectedWeekV704629();
  const rows=(kind==='GROUP'?validatorConfigV7045.groupRules:validatorConfigV7045.classRules).filter(r=>String(kind==='GROUP'?r.lop_nhom:r.lop)===target),hasWeek=validatorHasWeekProfileV704629(kind,target,week);
  return rows.filter(r=>hasWeek?Number(r.tuan)===week:(r.tuan===null||r.tuan===undefined||r.tuan===''));
}
function validatorFillTargetV7045(){
  const kind=String(document.getElementById('validatorKindV7045')?.value||'CLASS'),sel=document.getElementById('validatorTargetV7045');if(!sel)return;
  const old=sel.value,list=kind==='GROUP'?validatorConfigV7045.groups:validatorConfigV7045.classes;
  sel.innerHTML='<option value="">-- Chọn --</option>'+list.map(x=>`<option value="${validatorEscV7045(x.name)}">${validatorEscV7045(x.name)}${x.type?' · '+validatorEscV7045(x.type):''}</option>`).join('');
  if(list.some(x=>x.name===old))sel.value=old;
}
function validatorBuildWeeksV704629(){
  const sel=document.getElementById('validatorWeekV704629');if(sel&&sel.options.length<2){sel.innerHTML='<option value="">Mặc định (các tuần chưa khai báo riêng)</option>'+Array.from({length:Number(validatorConfigV7045.maxWeek||53)},(_,i)=>`<option value="${i+1}">Tuần ${i+1}</option>`).join('');}
  const box=document.getElementById('validatorMultiWeekListV704629');if(box&&!box.dataset.ready){box.innerHTML=Array.from({length:Number(validatorConfigV7045.maxWeek||53)},(_,i)=>{const w=i+1;return `<label class="form-check form-check-inline border rounded px-2 py-1 m-1 bg-white"><input class="form-check-input validator-multi-week-v704629" type="checkbox" value="${w}" onchange="validatorMultiWeekChangedV704629(this)"><span class="form-check-label">T${w}</span></label>`;}).join('');box.dataset.ready='1';}
  validatorUpdateWeekCountV704629();
}
function validatorMultiWeekChangedV704629(cb){const w=Number(cb?.value||0);if(!w)return;if(cb.checked)validatorMultiWeeksV704629.add(w);else validatorMultiWeeksV704629.delete(w);validatorUpdateWeekCountV704629();}
function validatorUpdateWeekCountV704629(){const el=document.getElementById('validatorWeekCountV704629');if(el)el.textContent=validatorMultiWeeksV704629.size?`${validatorMultiWeeksV704629.size} tuần đã chọn`:(validatorSelectedWeekV704629()?`Tuần ${validatorSelectedWeekV704629()}`:'Khung mặc định');}
function validatorToggleMultiWeeksV704629(){document.getElementById('validatorMultiWeekPanelV704629')?.classList.toggle('d-none');}
function validatorClearMultiWeeksV704629(){validatorMultiWeeksV704629.clear();document.querySelectorAll('.validator-multi-week-v704629').forEach(cb=>cb.checked=false);validatorUpdateWeekCountV704629();}
function validatorSelectWeekRangeV704629(from,to){validatorMultiWeeksV704629.clear();document.querySelectorAll('.validator-multi-week-v704629').forEach(cb=>{const w=Number(cb.value||0),on=w>=from&&w<=to;cb.checked=on;if(on)validatorMultiWeeksV704629.add(w);});validatorUpdateWeekCountV704629();}
function validatorWeekChangedV704629(){validatorClearMultiWeeksV704629();renderCauHinhKiemTraTuanV7045();}
function validatorWeeksForSaveV704629(){if(validatorMultiWeeksV704629.size)return [...validatorMultiWeeksV704629].sort((a,b)=>a-b);const w=validatorSelectedWeekV704629();return w?[w]:[];}
function validatorBulkSyncValidV7046(){const valid=new Set((validatorConfigV7045.classes||[]).map(x=>String(x.name||'')));validatorBulkSelectedV7046=new Set([...validatorBulkSelectedV7046].filter(x=>valid.has(x)));}
function validatorUpdateBulkCountV7046(){const el=document.getElementById('validatorBulkCountV7046');if(el)el.textContent=`${validatorBulkSelectedV7046.size} lớp đã chọn`;}
function validatorRenderBulkClassesV7046(){
  const panel=document.getElementById('validatorBulkClassPanelV7046'),kind=String(document.getElementById('validatorKindV7045')?.value||'CLASS');if(panel)panel.classList.toggle('d-none',kind!=='CLASS');if(kind!=='CLASS')return;validatorBulkSyncValidV7046();
  const wrap=document.getElementById('validatorBulkClassListV7046');if(!wrap)return;const grade=String(document.getElementById('validatorBulkGradeV7046')?.value||''),rows=(validatorConfigV7045.classes||[]).filter(x=>!grade||String(x.grade||'')===grade);
  wrap.innerHTML=rows.length?rows.map(x=>{const name=String(x.name||''),enc=encodeURIComponent(name),checked=validatorBulkSelectedV7046.has(name)?'checked':'';return `<div class="col-6 col-md-4 col-lg-3"><label class="form-check border rounded bg-white px-2 py-2 w-100 mb-0"><input class="form-check-input validator-bulk-class-v7046" type="checkbox" data-class="${enc}" ${checked} onchange="validatorBulkClassChangedV7046(this)"><span class="form-check-label ms-1 fw-semibold">${validatorEscV7045(name)}</span></label></div>`;}).join(''):'<div class="col-12 text-muted small">Không có lớp chính phù hợp bộ lọc.</div>';validatorUpdateBulkCountV7046();
}
function validatorBulkClassChangedV7046(cb){const name=decodeURIComponent(String(cb?.dataset?.class||''));if(!name)return;if(cb.checked)validatorBulkSelectedV7046.add(name);else validatorBulkSelectedV7046.delete(name);validatorUpdateBulkCountV7046();}
function validatorBulkSelectVisibleV7046(checked){document.querySelectorAll('.validator-bulk-class-v7046').forEach(cb=>{cb.checked=!!checked;validatorBulkClassChangedV7046(cb);});}
function validatorBulkClearAllV7046(){validatorBulkSelectedV7046.clear();document.querySelectorAll('.validator-bulk-class-v7046').forEach(cb=>cb.checked=false);validatorUpdateBulkCountV7046();}
function validatorCurrentSlotsV7046(){return [...document.querySelectorAll('.validator-slot-v7045:checked')].map(cb=>({thu:Number(cb.dataset.thu),buoi:String(cb.dataset.buoi),tiet:Number(cb.dataset.tiet)}));}
function renderCauHinhKiemTraTuanV7045(){
  validatorFillTargetV7045();validatorRenderBulkClassesV7046();validatorBuildWeeksV704629();
  const wrap=document.getElementById('validatorMatrixV7045');if(!wrap)return;const kind=String(document.getElementById('validatorKindV7045')?.value||'CLASS'),target=String(document.getElementById('validatorTargetV7045')?.value||''),week=validatorSelectedWeekV704629(),hasWeek=validatorHasWeekProfileV704629(kind,target,week),rules=validatorSelectedRulesV7045(),set=new Set(rules.map(r=>`${Number(r.thu)}|${String(r.buoi)}|${Number(r.tiet)}`));
  const days=[2,3,4,5,6,7],sessions=[['SANG','Sáng'],['CHIEU','Chiều']],canRender=kind==='CLASS'||!!target;
  wrap.innerHTML=!canRender?'<div class="text-muted small py-3">Chọn nhóm để cấu hình.</div>':`<table class="table table-sm table-bordered align-middle mb-0"><thead class="table-light"><tr><th>Thứ</th><th>Buổi</th>${[1,2,3,4,5].map(p=>`<th class="text-center">Tiết ${p}</th>`).join('')}</tr></thead><tbody>${days.map(d=>sessions.map(([code,label],idx)=>`<tr><td class="fw-semibold">${idx?'':('Thứ '+d)}</td><td>${label}</td>${[1,2,3,4,5].map(p=>`<td class="text-center"><input class="form-check-input validator-slot-v7045" type="checkbox" data-thu="${d}" data-buoi="${code}" data-tiet="${p}" ${set.has(`${d}|${code}|${p}`)?'checked':''}></td>`).join('')}</tr>`).join('')).join('')}</tbody></table>`;
  const st=document.getElementById('validatorConfigStatusV7045');if(st){const scope=week?(hasWeek?`Tuần ${week} · cấu hình riêng`:`Tuần ${week} · đang kế thừa khung mặc định`):'Khung mặc định';st.textContent=target?`${target}: ${rules.length} ô · ${scope} · Năm học ${validatorConfigV7045.namHoc||''}`:(kind==='CLASS'?`Ma trận mới / áp dụng hàng loạt · ${scope} · Năm học ${validatorConfigV7045.namHoc||''}`:`${scope} · Năm học ${validatorConfigV7045.namHoc||''}`);}
}
async function taiCauHinhKiemTraTuanV7045(force=false){
  if(!hasRoleV4('ADMIN'))return;try{const r=await callSodbEdgeRpcV67('layCauHinhKiemTraTuanV7045',[validatorAuthV7045()]);if(!r?.success)throw new Error(r?.message||'Không tải được cấu hình kiểm tra tuần.');validatorConfigV7045=r;validatorBulkSyncValidV7046();validatorBuildWeeksV704629();studentExceptionFillClassesV704629();renderCauHinhKiemTraTuanV7045();}catch(e){showToastV9(e.message||String(e),'danger');const st=document.getElementById('validatorConfigStatusV7045');if(st)st.textContent='Lỗi: '+(e.message||e);}
}
function mauKhungSang4TietV7045(){document.querySelectorAll('.validator-slot-v7045').forEach(cb=>{cb.checked=String(cb.dataset.buoi)==='SANG'&&Number(cb.dataset.thu)>=2&&Number(cb.dataset.thu)<=6&&Number(cb.dataset.tiet)<=4;});}
function mauKhungChieu4TietV7046(){document.querySelectorAll('.validator-slot-v7045').forEach(cb=>{cb.checked=String(cb.dataset.buoi)==='CHIEU'&&Number(cb.dataset.thu)>=2&&Number(cb.dataset.thu)<=6&&Number(cb.dataset.tiet)<=4;});}
function mauKhungCaHai4TietV7046(){document.querySelectorAll('.validator-slot-v7045').forEach(cb=>{cb.checked=Number(cb.dataset.thu)>=2&&Number(cb.dataset.thu)<=6&&Number(cb.dataset.tiet)<=4&&['SANG','CHIEU'].includes(String(cb.dataset.buoi));});}
function xoaChonKhungV7045(){document.querySelectorAll('.validator-slot-v7045').forEach(cb=>cb.checked=false);}
async function luuCauHinhKiemTraTuanV7045(){
  const kind=String(document.getElementById('validatorKindV7045')?.value||'CLASS'),target=String(document.getElementById('validatorTargetV7045')?.value||'').trim();if(!target){showToastV9('Chọn lớp/nhóm cần lưu riêng. Nếu muốn đăng ký nhiều lớp, hãy tích các lớp ở mục “Đăng ký nhiều lớp”.','warning');return;}const slots=validatorCurrentSlotsV7046(),weeks=validatorWeeksForSaveV704629();
  const scope=weeks.length?`${weeks.length} tuần (${weeks.join(', ')})`:'khung mặc định';try{setBusyV13(true,'Đang lưu khung kiểm tra...');const r=await callSodbEdgeRpcV67('luuCauHinhKiemTraTuanV7045',[{kind,target,slots,weeks},validatorAuthV7045()]);if(!r?.success)throw new Error(r?.message||'Không lưu được cấu hình.');showToastV9(r.message||`Đã lưu ${scope}.`,'success');await taiCauHinhKiemTraTuanV7045(true);document.getElementById('validatorKindV7045').value=kind;renderCauHinhKiemTraTuanV7045();document.getElementById('validatorTargetV7045').value=target;renderCauHinhKiemTraTuanV7045();}catch(e){alertV13('❌ '+(e.message||e));}finally{setBusyV13(false);}
}
async function luuKhungNhieuLopV7046(){
  if(String(document.getElementById('validatorKindV7045')?.value||'CLASS')!=='CLASS'){showToastV9('Đăng ký nhiều lớp chỉ áp dụng cho Lớp chính. Nhóm GDTC/Chuyên đề vẫn cấu hình riêng.','warning');return;}const targets=[...validatorBulkSelectedV7046];if(!targets.length){showToastV9('Hãy chọn ít nhất 1 lớp cần áp dụng.','warning');return;}const slots=validatorCurrentSlotsV7046(),weeks=validatorWeeksForSaveV704629(),scope=weeks.length?`${weeks.length} tuần (${weeks.join(', ')})`:'khung mặc định';
  const question=slots.length?`Áp dụng ${slots.length} ô cho ${targets.length} lớp · ${scope}?`:`Ma trận đang trống. Xóa khung ${scope} của ${targets.length} lớp đã chọn?`;if(typeof confirmV13==='function'&&!await confirmV13(question,{title:'Đăng ký khung GVCN',confirmText:slots.length?'Áp dụng':'Xóa khung'}))return;
  try{setBusyV13(true,`Đang áp dụng cho ${targets.length} lớp...`);const r=await callSodbEdgeRpcV67('luuCauHinhKiemTraTuanNhieuLopV7046',[{targets,slots,weeks},validatorAuthV7045()]);if(!r?.success)throw new Error(r?.message||'Không lưu được cấu hình nhiều lớp.');showToastV9(r.message||'Đã áp dụng.','success');await taiCauHinhKiemTraTuanV7045(true);validatorRenderBulkClassesV7046();}catch(e){alertV13('❌ '+(e.message||e));}finally{setBusyV13(false);}
}

/* V70.4.6.29 - Ngoại lệ HS không tham gia nhóm/ngồi chờ theo ô tiết */
let studentExceptionRowsV704629=[],studentExceptionMultiWeeksV704629=new Set();
function studentExceptionFillClassesV704629(){const sel=document.getElementById('studentExceptionClassV704629');if(!sel)return;const old=sel.value;sel.innerHTML='<option value="">-- Chọn lớp --</option>'+(validatorConfigV7045.classes||[]).map(x=>`<option value="${validatorEscV7045(x.name)}">${validatorEscV7045(x.name)}</option>`).join('');if((validatorConfigV7045.classes||[]).some(x=>x.name===old))sel.value=old;const w=document.getElementById('studentExceptionWeekV704629');if(w&&w.options.length<2)w.innerHTML='<option value="">-- Tuần --</option>'+Array.from({length:Number(validatorConfigV7045.maxWeek||53)},(_,i)=>`<option value="${i+1}">Tuần ${i+1}</option>`).join('');const box=document.getElementById('studentExceptionMultiWeekListV704629');if(box&&!box.dataset.ready){box.innerHTML=Array.from({length:Number(validatorConfigV7045.maxWeek||53)},(_,i)=>`<label class="form-check form-check-inline border rounded px-2 py-1 m-1 bg-white"><input class="form-check-input student-exception-week-v704629" type="checkbox" value="${i+1}" onchange="studentExceptionWeekMultiChangedV704629(this)"><span class="form-check-label">T${i+1}</span></label>`).join('');box.dataset.ready='1';}}
function studentExceptionToggleWeeksV704629(){document.getElementById('studentExceptionMultiWeekPanelV704629')?.classList.toggle('d-none');}
function studentExceptionWeekMultiChangedV704629(cb){const w=Number(cb?.value||0);if(!w)return;if(cb.checked)studentExceptionMultiWeeksV704629.add(w);else studentExceptionMultiWeeksV704629.delete(w);studentExceptionWeekCountV704629();}
function studentExceptionWeekCountV704629(){const el=document.getElementById('studentExceptionWeekCountV704629');if(el)el.textContent=studentExceptionMultiWeeksV704629.size?`${studentExceptionMultiWeeksV704629.size} tuần áp dụng`:(document.getElementById('studentExceptionWeekV704629')?.value?`Tuần ${document.getElementById('studentExceptionWeekV704629').value}`:'Chưa chọn tuần');}
function studentExceptionClearMultiWeeksV704629(){studentExceptionMultiWeeksV704629.clear();document.querySelectorAll('.student-exception-week-v704629').forEach(cb=>cb.checked=false);studentExceptionWeekCountV704629();}
function studentExceptionWeeksForSaveV704629(){if(studentExceptionMultiWeeksV704629.size)return [...studentExceptionMultiWeeksV704629].sort((a,b)=>a-b);const w=Number(document.getElementById('studentExceptionWeekV704629')?.value||0);return w?[w]:[];}
function studentExceptionContextV704629(){return {lop:String(document.getElementById('studentExceptionClassV704629')?.value||''),week:Number(document.getElementById('studentExceptionWeekV704629')?.value||0),thu:Number(document.getElementById('studentExceptionThuV704629')?.value||0),buoi:String(document.getElementById('studentExceptionBuoiV704629')?.value||''),tiet:Number(document.getElementById('studentExceptionTietV704629')?.value||0)};}
async function studentExceptionLoadV704629(){const p=studentExceptionContextV704629(),st=document.getElementById('studentExceptionStatusV704629');studentExceptionWeekCountV704629();if(!p.lop||!p.week||!p.thu||!p.buoi||!p.tiet){if(st)st.textContent='Chọn đủ Lớp · Tuần · Thứ · Buổi · Tiết để tải danh sách.';return;}try{if(st)st.textContent='Đang tải danh sách học sinh và ngoại lệ...';const r=await callSodbEdgeRpcV67('layNgoaiLeHocSinhTheoTietV704629',[p,validatorAuthV7045()]);if(!r?.success)throw new Error(r?.message||'Không tải được ngoại lệ.');studentExceptionRowsV704629=Array.isArray(r.data)?r.data:[];studentExceptionRenderV704629();if(st)st.textContent=`${studentExceptionRowsV704629.length} học sinh · ${r.count||0} em đang được khai báo ngoại lệ ở tuần ${p.week}.`;}catch(e){if(st)st.textContent='Lỗi: '+(e.message||e);showToastV9(e.message||String(e),'danger');}}
function studentExceptionRenderV704629(){const body=document.getElementById('studentExceptionBodyV704629');if(!body)return;body.innerHTML=studentExceptionRowsV704629.length?studentExceptionRowsV704629.map((r,i)=>`<tr><td class="text-center">${i+1}</td><td>${validatorEscV7045(r.maHS)}</td><td>${validatorEscV7045(r.hoTen)}</td><td class="text-center"><input class="form-check-input student-exception-check-v704629" type="checkbox" data-id="${validatorEscV7045(r.maHS)}" ${r.selected?'checked':''}></td></tr>`).join(''):'<tr><td colspan="4" class="text-center text-muted py-3">Không có học sinh.</td></tr>';}
function studentExceptionSelectAllV704629(on){document.querySelectorAll('.student-exception-check-v704629').forEach(cb=>cb.checked=!!on);}
async function studentExceptionSaveV704629(){const p=studentExceptionContextV704629(),weeks=studentExceptionWeeksForSaveV704629(),reason=String(document.getElementById('studentExceptionReasonV704629')?.value||'').trim(),ids=new Set([...document.querySelectorAll('.student-exception-check-v704629:checked')].map(cb=>String(cb.dataset.id||''))),students=studentExceptionRowsV704629.filter(r=>ids.has(String(r.maHS||''))).map(r=>({maHS:r.maHS,hoTen:r.hoTen}));if(!p.lop||!p.week||!p.thu||!p.buoi||!p.tiet||!weeks.length){showToastV9('Chọn đủ Lớp/Tuần/Thứ/Buổi/Tiết.','warning');return;}const q=`Lưu ${students.length} học sinh “không tham gia nhóm/ngồi chờ” cho ${weeks.length} tuần?`;if(typeof confirmV13==='function'&&!await confirmV13(q,{title:'Ngoại lệ học sinh theo tiết',confirmText:'Lưu ngoại lệ'}))return;try{setBusyV13(true,'Đang lưu ngoại lệ học sinh...');const r=await callSodbEdgeRpcV67('luuNgoaiLeHocSinhTheoTietV704629',[{lop:p.lop,weeks,thu:p.thu,buoi:p.buoi,tiet:p.tiet,students,reason},validatorAuthV7045()]);if(!r?.success)throw new Error(r?.message||'Không lưu được ngoại lệ.');showToastV9(r.message||'Đã lưu ngoại lệ.','success');await studentExceptionLoadV704629();}catch(e){alertV13('❌ '+(e.message||e));}finally{setBusyV13(false);}}
window.addEventListener('load',()=>{setTimeout(()=>{if(typeof hasRoleV4==='function'&&hasRoleV4('ADMIN')&&document.getElementById('validatorMatrixV7045'))taiCauHinhKiemTraTuanV7045(false);},1200);});

