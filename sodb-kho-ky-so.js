(() => {
  const nav=document.getElementById('sodbTab');
  const tabs=document.getElementById('tabView')?.parentElement;
  if(!nav||!tabs||document.getElementById('sodb-pdf-menu'))return;

  const types={LOP_CHINH:'Sổ đầu bài lớp',GDTC:'Sổ đầu bài GDTC',CHUYEN_DE:'Sổ đầu bài Chuyên đề'};
  const sampleCodes={LOP_CHINH:'10A01',GDTC:'CL2',CHUYEN_DE:'CD12-LY-01'};
  const terms={HK1:'Học kỳ 1',HK2:'Học kỳ 2',CA_NAM:'Cả năm'};
  const states={UNSIGNED:'Chưa ký',SIGNED:'BGH đã ký',SEALED:'Đã đóng dấu'};
  const actions={sign:'BGH ký số',seal:'Đóng dấu số'};
  const rpcName='sodbKySoHoSoV1';
  const localOrigin='http://127.0.0.1:18741/';
  const limit=50_000_000;
  const el=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const btn=(text,cls='btn btn-outline-primary btn-sm')=>{
    const button=el('button',text,cls);
    button.type='button';
    return button;
  };
  const selection=(map)=>{
    const control=el('select',null,'form-select form-select-sm');
    for(const [value,text] of Object.entries(map)){
      const option=el('option',text);option.value=value;control.append(option);
    }
    return control;
  };
  const input=(type,placeholder)=>{
    const control=el('input',null,'form-control form-control-sm');
    control.type=type;
    if(placeholder)control.placeholder=placeholder;
    return control;
  };
  const label=(text,control)=>{
    const wrapper=el('label',text,'sodb-pdf-field');
    control.setAttribute('aria-label',text);
    wrapper.append(control);
    return wrapper;
  };

  const navItem=el('li',null,'nav-item d-none');
  const menu=btn('Ký số','nav-link fw-bold');
  menu.id='sodb-pdf-menu';menu.dataset.bsToggle='tab';menu.dataset.bsTarget='#sodb-pdf-workspace';
  menu.setAttribute('aria-controls','sodb-pdf-workspace');
  menu.setAttribute('role','tab');
  navItem.append(menu);nav.append(navItem);
  const pane=el('section',null,'tab-pane fade no-print');
  pane.id='sodb-pdf-workspace';pane.setAttribute('role','tabpanel');
  pane.setAttribute('aria-labelledby',menu.id);
  tabs.append(pane);
  const frame=el('div',null,'sodb-pdf-frame');
  pane.append(frame);
  const header=el('header',null,'sodb-pdf-header');
  header.append(el('h2','Ký số Sổ đầu bài'),el('span',null,'sodb-pdf-role'));
  const roleCaption=header.lastElementChild;
  const switches=el('div',null,'sodb-pdf-switch');
  const libraryTab=btn('Sổ đầu bài'),signTab=btn('Ký số'),archiveTab=btn('SĐB đã ký số');
  const reportsTab=btn('Báo cáo tổng hợp');
  reportsTab.hidden=true;
  switches.append(libraryTab,signTab,archiveTab,reportsTab);
  const filters=el('div',null,'sodb-pdf-fields');
  const year=input('text','2026-2027');year.maxLength=9;
  const book=selection(types),term=selection(terms),folder=selection({ALL:'Tất cả',UNSIGNED:'Chưa ký',SIGNED:'BGH đã ký',SEALED:'Đã đóng dấu'});
  const classFilter=input('search','Ví dụ CL2');classFilter.maxLength=80;
  const weekFilter=input('number','Tất cả');weekFilter.min=1;weekFilter.max=53;
  const refresh=btn('Tải lại');
  const openPortfolio=btn('Mở bản ráp đã lưu');
  const zipButton=btn('Tải tất cả bản ráp (ZIP)');
  const zipScope=selection({current:'Loại sổ đang chọn',all:'Cả ba loại sổ'});
  const zipScopeField=label('Phạm vi ZIP',zipScope);
  zipScopeField.hidden=zipButton.hidden=true;
  const weekFilterField=label('Lọc tuần',weekFilter),folderField=label('Trạng thái',folder);
  filters.append(label('Năm học',year),label('Loại sổ',book),label('Học kỳ',term),
    label('Lọc lớp / nhóm',classFilter),weekFilterField,folderField,refresh,openPortfolio,zipScopeField,zipButton);
  frame.append(header,switches,filters);

  const upload=el('form',null,'sodb-pdf-panel');
  const classMode=selection({filename:'Theo tên PDF',manual:'Nhập lớp hoặc nhóm'});
  const classModeField=label('Cách gán lớp hoặc nhóm',classMode);
  const className=input('text','Ví dụ 12A04 hoặc CL2');className.maxLength=80;
  const classField=label('Lớp hoặc nhóm',className);
  const week=input('number','Để trống nếu PDF gộp nhiều tuần');week.min=1;week.max=53;
  const papers=input('file');papers.accept='.pdf,application/pdf';papers.multiple=true;
  const directory=input('file');directory.setAttribute('webkitdirectory','');
  const directoryField=label('Chọn thư mục PDF',directory);
  const uploadHint=el('p',null,'sodb-pdf-report');
  uploadHint.setAttribute('role','status');
  const uploadPreview=el('details',null,'sodb-pdf-placement');
  const previewSummary=el('summary','Xem lớp hoặc nhóm được gán');
  const uploadList=el('ul',null,'sodb-pdf-log');
  uploadList.style.maxHeight='14rem';
  uploadList.style.overflowY='auto';
  uploadPreview.append(previewSummary,uploadList);
  const submit=btn('Lưu PDF vào Supabase','btn btn-primary btn-sm');submit.type='submit';
  const uploadFields=el('div',null,'sodb-pdf-fields');
  uploadFields.append(classModeField,classField,label('Tuần',week),label('Tệp PDF',papers),directoryField,submit);
  const cleanStage=btn('Dọn tệp tạm quá 24 giờ','btn btn-outline-secondary btn-sm mt-2');
  upload.append(el('h3','Tải PDF chưa ký'),uploadFields,uploadHint,uploadPreview,cleanStage);
  frame.append(upload);

  const signing=el('div',null,'sodb-pdf-panel');
  const signRole=selection({BGH:'Ký bằng USB BGH',ADMIN:'Đóng dấu bằng USB trường'});
  const usbBar=el('div',null,'sodb-pdf-fields');
  const signButton=btn('Ký số 1 chạm','btn btn-primary btn-sm');
  const bundleOrder=selection({auto:'Theo tuần, rồi theo tên tệp',selected:'Theo thứ tự tích chọn'});
  const bundleOrderField=label('Thứ tự ráp',bundleOrder);
  const bundleButton=btn('Ráp và lưu vào kho');
  const createReport=btn('Lập báo cáo tổng các tuần');
  createReport.hidden=true;
  const reportsHelp=el('p','Báo cáo được BGH ký trước, sau đó đóng dấu trường. PDF đã đóng dấu có cả hai chữ ký số.');
  bundleButton.title='Lưu thay bản ráp cùng lớp hoặc nhóm, loại sổ, năm học và kỳ';
  const wake=el('a','Mở bộ ký Windows','btn btn-outline-secondary btn-sm');
  wake.href='sodb-ky-usb://open';
  const checkBridge=btn('Kiểm tra bộ ký');
  usbBar.append(label('Tác vụ',signRole),signButton,bundleOrderField,bundleButton,createReport,wake,checkBridge);
  const enrollButton=btn('Đăng ký USB');
  usbBar.append(enrollButton);
  const usbStatus=el('p',null,'sodb-pdf-report');
  const usbManager=el('details',null,'sodb-pdf-placement');
  usbManager.append(el('summary','Duyệt và quản lý USB'));
  const usbRefresh=btn('Tải yêu cầu USB');
  const usbRequests=el('ul',null,'sodb-pdf-log');
  usbManager.append(usbRefresh,usbRequests);
  signing.append(usbBar,reportsHelp,usbStatus,usbManager);
  const placement=el('details',null,'sodb-pdf-placement sodb-position');
  placement.append(el('summary','Vị trí ký và dấu'));
  const layout=el('div',null,'sodb-position-layout');
  const config=el('div',null,'sodb-position-config');
  const anchors=el('section',null,'sodb-position-card');
  const anchorsRow=el('div',null,'sodb-pdf-fields');
  const anchorTop=input('text','Ví dụ PHÓ HIỆU TRƯỞNG');
  const anchorBottom=input('text','Nhập họ tên người ký');
  const pageMode=selection({auto:'Hiện ảnh ở mọi trang có mốc',individual:'Ký số xác nhận từng trang',last:'Chỉ trang cuối',explicit:'Chọn số trang'});
  const autoPageOption=pageMode.querySelector('[value="auto"]');
  const individualOption=pageMode.querySelector('[value="individual"]');
  const pageNo=input('number','Ví dụ 2');pageNo.min=1;
  const pageField=label('Số trang',pageNo);
  const pageHint=el('p','Tự dò đặt ảnh ký ở mọi trang có mốc khớp.');
  anchorTop.maxLength=anchorBottom.maxLength=150;
  anchorsRow.append(label('Mốc trên · Chức danh',anchorTop),label('Mốc dưới · Họ tên',anchorBottom),
    label('Phạm vi tìm vị trí',pageMode),pageField);
  anchors.append(el('h3','Mốc nhận diện trên PDF'),anchorsRow,pageHint);

  const dimensions=(value,min,max)=>{
    const control=input('number');
    control.value=value;control.min=min;control.max=max;control.step='any';
    return control;
  };
  const signConfig=el('section',null,'sodb-position-card');
  const positionMode=selection({auto:'Tự tìm theo mốc',manual:'Nhập tọa độ'});
  const signWidth=dimensions(145,30,400),signHeight=dimensions(48,12,200);
  const signOffsetX=dimensions(0,-300,300),signOffsetY=dimensions(0,-300,300);
  const automaticFields=el('div',null,'sodb-pdf-fields');
  automaticFields.append(label('Dịch X (pt)',signOffsetX),label('Dịch Y (pt)',signOffsetY));
  const left=input('number','Từ mép trái');left.min=0;left.max=600;left.step='any';
  const top=input('number','Từ mép trên');top.min=0;top.max=600;top.step='any';
  const signFields=el('div',null,'sodb-pdf-fields');
  signFields.append(label('Cách đặt chữ ký',positionMode),label('Rộng (pt)',signWidth),label('Cao tối đa (pt)',signHeight));
  const manualFields=el('div',null,'sodb-pdf-fields');
  manualFields.append(label('Trái (mm)',left),label('Trên (mm)',top));
  const imageSource=selection({windows:'Chọn trên Windows khi ký',file:'Tải ảnh từ máy',account:'Dùng ảnh đã lưu của tôi'});
  const signatureFile=input('file');signatureFile.accept='image/png,image/jpeg,.png,.jpg,.jpeg';
  const signatureField=label('Ảnh PNG/JPG tối đa 2 MiB',signatureFile);
  const imageFields=el('div',null,'sodb-pdf-fields');
  imageFields.append(label('Nguồn ảnh chữ ký',imageSource),signatureField);
  signConfig.append(el('h3','Khung chữ ký cá nhân'),signFields,automaticFields,manualFields,imageFields);

  const sealConfig=el('section',null,'sodb-position-card');
  const sealDiameter=dimensions(32,11,88);
  const offsetX=dimensions(0,-300,300),offsetY=dimensions(0,-300,300);
  const overlap=input('range');overlap.min=0;overlap.max=100;overlap.step='any';overlap.value=String(100/3);
  const overlapLabel=label('Che 1/3 nét ký',overlap);
  const side=selection({'':'Tự chọn theo mép trang',left:'Trái',right:'Phải'});
  side.value='left';
  const sealFields=el('div',null,'sodb-pdf-fields');
  sealFields.append(label('Đường kính dấu (mm)',sealDiameter),label('Dịch X (pt)',offsetX),
    label('Dịch Y (pt)',offsetY),label('Bên đặt dấu',side));
  sealConfig.append(el('h3','Con dấu cơ quan'),overlapLabel,sealFields);

  const simulation=el('aside',null,'sodb-position-simulation');
  const sketch=el('div',null,'sodb-position-sketch');
  const outline=el('div',null,'sodb-position-outline');
  const circle=el('div',null,'sodb-position-circle');
  sketch.append(el('span','CHỨC DANH'),outline,circle,el('span','HỌ VÀ TÊN'));
  const tryPosition=btn('Xem thử trên PDF','btn btn-primary btn-sm');
  const savePosition=btn('Lưu cấu hình vị trí');
  const positionCaption=el('p','Chọn PDF cần xử lý rồi xem thử.');
  simulation.append(el('h3','Mô phỏng vị trí'),sketch,positionCaption,tryPosition,savePosition);
  config.append(anchors,signConfig,sealConfig);layout.append(config,simulation);
  placement.append(layout);
  function positionOptions(stage){
    if(pageMode.value==='explicit'&&(!Number.isInteger(Number(pageNo.value))||Number(pageNo.value)<1))
      throw Error('Nhập số trang cần xử lý, bắt đầu từ 1.');
    const options={page:pageMode.value==='explicit'?pageNo.value:'',lastPage:pageMode.value==='last',
      anchorTop:anchorTop.value.trim(),anchorBottom:anchorBottom.value.trim()};
    if(stage==='seal'){
      if(sealDiameter.value===''||!sealDiameter.validity.valid)throw Error('Đường kính dấu phải từ 11 đến 88 mm.');
      const sealEachPage=pageMode.value==='individual';
      if(sealEachPage&&(!options.anchorTop||!options.anchorBottom))throw Error('Nhập cả mốc chức danh và họ tên để đóng dấu.');
      return {...options,sealEachPage,sealSize:Number(sealDiameter.value)*72/25.4,overlap:overlap.value,
        offsetX:offsetX.value,offsetY:offsetY.value,side:side.value,imageOnly:true};
    }
    if(positionMode.value==='manual'&&(left.value===''||top.value===''))
      throw Error('Nhập cả Trái và Trên khi chọn tọa độ thủ công.');
    const manual=positionMode.value==='manual';
    if(manual&&(pageMode.value==='auto'||pageMode.value==='individual'))
      throw Error('Khi nhập tọa độ, chọn số trang hoặc Chỉ trang cuối.');
    return {...options,allMatches:!manual&&pageMode.value==='auto',positionMode:positionMode.value,
      signEachPage:pageMode.value==='individual',
      signWidth:signWidth.value,signHeight:signHeight.value,
      signOffsetX:manual?0:signOffsetX.value,signOffsetY:manual?0:signOffsetY.value,
      left:manual?left.value:0,top:manual?top.value:0,imageOnly:true};
  }
  function drawPositionSketch(){
    const sealing=signRole.value==='ADMIN';
    autoPageOption.textContent=sealing?'Theo ô ký BGH':'Hiện ảnh ở mọi trang có mốc';
    individualOption.textContent=sealing?'Đóng dấu số ở các trang có mốc':'Ký số từng trang có mốc';
    signConfig.hidden=sealing;sealConfig.hidden=!sealing;
    manualFields.hidden=positionMode.value!=='manual';
    automaticFields.hidden=!manualFields.hidden;
    pageField.hidden=pageMode.value!=='explicit';
    signatureField.hidden=imageSource.value!=='file';
    pageHint.textContent=sealing?(pageMode.value==='individual'?
      'Canh dấu theo nét ký. Trang thiếu chức danh hoặc họ tên được bỏ qua.':'Dấu canh theo nét chữ ký BGH trong PDF.'):
      pageMode.value==='individual'?'Chỉ đặt ô ký số dưới chức danh trên trang khớp cả hai mốc. Trang thiếu mốc được bỏ qua.':
      'Tự dò đặt ảnh dưới chức vụ ở mọi trang có đúng một cặp mốc. Một chữ ký số xác thực toàn bộ PDF.';
    anchorTop.disabled=!sealing&&positionMode.value==='manual';
    anchorBottom.disabled=anchorTop.disabled;
    overlapLabel.firstChild.textContent=Math.abs(Number(overlap.value)-100/3)<0.01?'Che 1/3 nét ký':
      'Che '+Math.round(Number(overlap.value)*10)/10+'% nét ký';
    const boxWidth=Math.max(30,Math.min(120,(Number(signWidth.value)||145)*.6));
    const boxHeight=Math.max(15,Math.min(52,(Number(signHeight.value)||48)*.55));
    const size=Math.max(23,Math.min(70,(Number(sealDiameter.value)||32)*72/25.4*.6));
    const covered=Math.min(size,Number(overlap.value)/100*boxWidth);
    outline.style.width=boxWidth+'px';outline.style.height=boxHeight+'px';
    circle.hidden=!sealing;
    circle.style.width=circle.style.height=size+'px';
    const origin=side.value==='right'?boxWidth/2-covered:-boxWidth/2-size+covered;
    const dx=Math.max(-60,Math.min(60,(Number(offsetX.value)||0)*.3));
    const dy=Math.max(-40,Math.min(40,(Number(offsetY.value)||0)*.3));
    circle.style.transform='translate('+Math.max(-100,Math.min(100-size,origin+dx))+'px,'+(-size/2+dy)+'px)';
    positionCaption.textContent=sealing?'Khung đỏ là vị trí dấu dự kiến.':'Khung xanh là vị trí ký dự kiến.';
  }
  for(const control of [pageMode,imageSource,positionMode,signWidth,signHeight,sealDiameter,overlap,offsetX,offsetY,side])
    control.addEventListener('input',drawPositionSketch);
  signing.append(placement);
  frame.append(signing);

  const report=el('p',null,'sodb-pdf-report');report.setAttribute('role','status');
  const resultLog=el('ul',null,'sodb-pdf-log');
  const preview=el('div',null,'sodb-pdf-preview');preview.hidden=true;
  const tableWrap=el('div',null,'sodb-pdf-table');
  const table=el('table',null,'table table-sm align-middle');
  const head=table.createTHead().insertRow();
  const toggle=input('checkbox');toggle.className='form-check-input';toggle.setAttribute('aria-label','Chọn tất cả tệp trên trang');
  const th=el('th');th.append(toggle);head.append(th);
  for(const name of ['Tệp PDF','Lớp / nhóm','Tuần','Học kỳ','Trạng thái','Tệp lưu'])head.append(el('th',name));
  const archiveHead=table.tHead.insertRow();archiveHead.hidden=true;
  for(const name of ['Lớp / nhóm','Tệp hiện hành','Kỳ','Trạng thái','Thao tác'])archiveHead.append(el('th',name));
  const content=table.createTBody();tableWrap.append(table);
  const pager=el('div',null,'sodb-pdf-pager');
  const previous=btn('Trang trước'),next=btn('Trang sau'),pageText=el('span'),selectedCount=el('span');
  pager.append(previous,pageText,next,selectedCount);
  frame.append(report,resultLog,preview,tableWrap,pager);
  const roles=()=>{
    const sessions=typeof currentUnifiedLoginV4==='object'?currentUnifiedLoginV4?.sessions:null;
    return {ADMIN:sessions?.ADMIN?.sessionToken||'',BGH:sessions?.BGH?.sessionToken||''};
  };
  let tab='library',page=0,busy=false,queryVersion=0,infoToken='',listRows=[],hasNext=false,previewUrl='';
  let profileAccount='',profileKey='',editablePreview=false,weeklyReport=false;
  const positionFields={anchorTop,anchorBottom,pageMode,pageNo,positionMode,signWidth,signHeight,signOffsetX,signOffsetY,left,top,
    sealDiameter,offsetX,offsetY,overlap,side};
  const initialPosition=Object.fromEntries(Object.entries(positionFields).map(([key,field])=>[key,
    field.type==='checkbox'?field.checked:field.value]));
  function restorePosition(){
    const key=profileAccount?'sodb.position.v1.'+profileAccount+'.'+signRole.value:'';
    if(key===profileKey)return;
    profileKey=key;
    if(editablePreview)clearPreview();
    let saved={};
    try{if(key)saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
    for(const [name,field] of Object.entries(positionFields)){
      const legacySeal=['offsetX','offsetY','overlap','side'].includes(name)&&saved.sealDiameter==null;
      const value=(legacySeal?undefined:saved[name])??initialPosition[name];
      if(field.type==='checkbox')field.checked=value===true;
      else field.value=value;
    }
    drawPositionSketch();
  }
  savePosition.onclick=()=>{
    restorePosition();
    if(!profileKey){report.textContent='Mở lại menu Ký số để nhận diện tài khoản.';return;}
    try{
      positionOptions(signRole.value==='ADMIN'?'seal':'sign');
      localStorage.setItem(profileKey,JSON.stringify(Object.fromEntries(Object.entries(positionFields)
        .map(([name,field])=>[name,field.type==='checkbox'?field.checked:field.value]))));
      report.textContent='Đã lưu cấu hình vị trí trên trình duyệt này.';
    }catch(err){report.textContent=err.message;}
  };
  for(const field of Object.values(positionFields)){
    field.addEventListener('input',()=>{if(editablePreview)clearPreview();});
  }
  const chosen=new Map(),uploadIds=new Map();
  const signingTabOpen=()=>tab==='signing'||tab==='reports';
  const activeRole=()=>signingTabOpen()?signRole.value:(roles().ADMIN?'ADMIN':'BGH');
  async function rpc(payload,role=activeRole(),expectedToken=roles()[role]){
    const token=roles()[role];
    if(!token||token!==expectedToken)throw Error('Phiên '+role+' đã đổi. Mở lại menu Ký số.');
    const res=await callSodbEdgeRpcV67(rpcName,[payload,{token}],90000);
    if(!res?.success)throw Error(res?.message||'Không truy cập được kho PDF.');
    return res;
  }
  async function local(route,data){
    let response;
    try{
      response=await fetch(localOrigin+route,{
        method:'POST',headers:{'Content-Type':'application/json','X-SODB-Client':'1'},
        body:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error'
      });
    }catch{throw Error('Không kết nối được bộ ký trên máy này. Mở 2_MO_KET_NOI.cmd và kiểm tra cửa sổ báo “Sẵn sàng ký”.');}
    if(!response.ok){
      const message=(await response.text()).trim().slice(0,350);
      if(response.status===404)throw Error('Bộ ký đang chạy thiếu chức năng này. Thoát bản cũ rồi mở 2_MO_KET_NOI.cmd từ thư mục đã cập nhật.');
      if(response.status===403&&!message)throw Error('Bộ ký từ chối kết nối của trang. Kiểm tra đang mở đúng trang Sổ đầu bài và đúng bộ ký Windows.');
      if(response.status===413&&!message)throw Error('Dữ liệu PDF hoặc ảnh vượt giới hạn của bộ ký Windows.');
      throw Error(message||'Bộ ký Windows báo lỗi HTTP '+response.status+'.');
    }
    return response;
  }
  checkBridge.onclick=async()=>{
    if(busy)return;
    setBusy(true,'Đang kiểm tra kết nối bộ ký Windows…');
    try{
      const supported=await (await local('capabilities',{})).json();
      const features=[];
      if(supported.signatureImage)features.push('dùng ảnh chữ ký từ web');
      if(supported.weeklyPortfolio)features.push('ráp PDF theo tuần');
      if(supported.allPageImages)features.push('hiện ảnh ký ở nhiều trang');
      if(supported.signMatchedPages)features.push('ký số từng trang có mốc');
      if(supported.dragPosition)features.push('kéo thả vị trí ký và dấu');
      if(supported.sealMatchedPages)features.push('đóng dấu số ở các trang có mốc');
      if(!features.length)throw Error('Đã kết nối, nhưng bộ ký đang chạy cần cập nhật.');
      report.textContent='Đã kết nối bộ ký Windows'+(supported.bridgeBuild?' '+supported.bridgeBuild:'')+
        '. Hỗ trợ '+features.join(' và ')+'.';
    }catch(err){report.textContent=err.message;}
    finally{setBusy(false);}
  };
  const base64=(blob)=>new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',')[1]);
    reader.onerror=()=>reject(Error('Không đọc được tệp.'));
    reader.readAsDataURL(blob);
  });
  async function webSignatureImage(stage,token,allMatches=false,signEachPage=false){
    if(stage!=='sign')return '';
    const useWebImage=imageSource.value!=='windows';
    if(useWebImage||allMatches||signEachPage){
      const capabilities=await (await local('capabilities',{})).json();
      if(allMatches&&!capabilities.allPageImages)throw Error('Cần cập nhật bộ ký Windows để hiện ảnh ký ở nhiều trang.');
      if(signEachPage&&!capabilities.signMatchedPages)throw Error('Cần cập nhật bộ ký Windows để bỏ qua trang thiếu mốc khi ký.');
      if(useWebImage&&!capabilities.signatureImage)throw Error('Cần cập nhật bộ ký Windows để dùng ảnh từ trang web.');
    }
    if(!useWebImage)return '';
    let image=signatureFile.files[0];
    if(imageSource.value==='account'){
      const result=await rpc({op:'signature_image'},'BGH',token);
      if(!result.url)throw Error('Tài khoản BGH chưa lưu ảnh chữ ký. Chọn Tải ảnh từ máy hoặc lưu ảnh ở mục Duyệt tuần BGH.');
      if(!/^(https:\/\/|data:image\/(?:png|jpeg);base64,)/i.test(result.url))throw Error('Địa chỉ ảnh đã lưu không hợp lệ.');
      try{
        const response=await fetch(result.url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error();
        image=await response.blob();
      }catch{throw Error('Không tải được ảnh đã lưu. Vui lòng chọn Tải ảnh từ máy.');}
    }
    if(!image||!image.size||image.size>2*1024*1024||!['image/png','image/jpeg'].includes(image.type))
      throw Error('Chọn ảnh PNG hoặc JPG tối đa 2 MiB. Nếu ảnh đã lưu không đọc được, hãy tải từ máy.');
    if(roles().BGH!==token)throw Error('Phiên BGH đã đổi. Mở lại menu Ký số.');
    return base64(image);
  }
  async function getPdf(url){
    const response=await fetch(url,{cache:'no-store'});
    if(!response.ok)throw Error('Không tải được PDF từ kho.');
    const blob=await response.blob();
    if(blob.size>limit)throw Error('PDF vượt 50 MB.');
    return blob;
  }
  async function digest(blob){
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
  }
  const transfers=new Map();
  const tusChunkSize=6*1024*1024;
  async function transferPdf(blob,payload,role,token,onProgress){
    if(blob.size>limit)throw Error('Mỗi PDF tối đa 50 MB.');
    const sha=await digest(blob);
    const key=JSON.stringify([role,payload.op,payload.id,sha]);
    if(!transfers.has(key))transfers.set(key,{ticket:crypto.randomUUID(),sent:false,location:''});
    const transfer=transfers.get(key);
    const ref={id:payload.id,ticket:transfer.ticket,digest:sha};
    if(!transfer.sent){
      const target=await rpc({op:'prepare_upload',...ref,purpose:payload.op,size:blob.size},role,token);
      if(!target.uploaded){
        const headers={'Tus-Resumable':'1.0.0','x-signature':target.token};
        if(!transfer.location){
          const metadata=['bucketName','objectName','contentType'].map((name,i)=>
            name+' '+btoa([target.bucket,target.path,'application/pdf'][i])).join(',');
          const init=await fetch(target.endpoint,{method:'POST',
            headers:{...headers,'Upload-Length':String(blob.size),'Upload-Metadata':metadata},
            credentials:'omit',redirect:'error'});
          if(!init.ok||!init.headers.get('Location'))throw Error('Không khởi tạo được tải PDF. Kiểm tra giới hạn Storage.');
          const url=new URL(init.headers.get('Location'),target.endpoint);
          if(url.origin!==new URL(target.endpoint).origin)throw Error('Đường tải PDF không hợp lệ.');
          transfer.location=url.href;
        }
        const getOffset=async()=>{
          const head=await fetch(transfer.location,{method:'HEAD',headers,credentials:'omit',cache:'no-store',redirect:'error'});
          if([404,410].includes(head.status)){transfer.location='';throw Error('Phiên tải đã hết hạn. Bấm Lưu lại để mở phiên mới.');}
          const value=head.headers.get('Upload-Offset'),offset=Number(value);
          if(!head.ok||value===null||!Number.isInteger(offset)||offset<0||offset>blob.size)throw Error('Không đọc được tiến độ tải PDF.');
          return offset;
        };
        let offset=await getOffset(),failures=0;
        while(offset<blob.size){
          const end=Math.min(offset+tusChunkSize,blob.size);
          let step;
          try{
            step=await fetch(transfer.location,{method:'PATCH',headers:{...headers,
              'Content-Type':'application/offset+octet-stream','Upload-Offset':String(offset)},
              body:blob.slice(offset,end),credentials:'omit',redirect:'error'});
          }catch{}
          if(step?.ok && Number(step.headers.get('Upload-Offset'))===end){
            offset=end;failures=0;
          }else{
            if(step?.status===413)throw Error('Storage đang giới hạn dưới dung lượng của PDF.');
            if(++failures>2)throw Error('Kết nối tải PDF bị gián đoạn. Bấm Lưu lại để tiếp tục.');
            offset=await getOffset();
          }
          onProgress?.(Math.round(offset/blob.size*100));
        }
      }
      transfer.sent=true;
    }
    const result=await rpc({...payload,...ref},role,token);
    transfers.delete(key);
    return result;
  }
  function saveLocal(blob,name){
    const a=el('a');a.download=name;a.href=URL.createObjectURL(blob);
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  const jobLabel=r=>types[r.book_type]+' · '+r.class_name+' · '+(r.week?'Tuần '+r.week:terms[r.term])+' · '+r.file_name;
  const order=(a,b)=>a.class_name.localeCompare(b.class_name,'vi',{numeric:true})||(a.week||0)-(b.week||0)||a.file_name.localeCompare(b.file_name,'vi',{numeric:true});
  function available(action){
    const rows=[...chosen.values()].filter(r=>!r.delete_requested_at&&(action==='bundle'?r.status!=='UNSIGNED':
      r.status===(action==='sign'?'UNSIGNED':'SIGNED')));
    return action==='bundle'&&bundleOrder.value==='selected'?rows:rows.sort(order);
  }
  function clearPreview(){
    preview.replaceChildren();preview.hidden=true;editablePreview=false;
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    previewUrl='';
  }
  async function openFile(row,download,version='current'){
    const r=await rpc({op:'file',id:row.id,version});
    const blob=await getPdf(r.url);
    if(await digest(blob)!==r.sha)throw Error('PDF tải về không khớp mã kiểm tra trong kho.');
    if(download){saveLocal(blob,row.file_name);return;}
    showPdf(blob,row.file_name);
  }
  function showPortfolio(blob,name){
    const originals=el('div');
    originals.append(el('p','Bản tải có các PDF đã ký đính kèm. Mở mục Tệp đính kèm trong Foxit hoặc Acrobat để kiểm tra chứng thư.'));
    const load=btn('Tệp gốc để xác nhận chữ ký');
    const status=el('span');status.setAttribute('role','status');
    let encoded;
    async function source(index){
      encoded??=await base64(blob);
      return local('portfolio-originals',{pdf:encoded,index});
    }
    load.onclick=async()=>{
      load.disabled=true;
      try{
        const attachments=await (await source()).json();
        if(!attachments.length){status.textContent='Bản ráp này không có PDF gốc đính kèm.';return;}
        const list=el('ul',null,'sodb-pdf-log');
        for(const file of attachments){
          const item=el('li',file.name+' ');
          const download=btn('Tải PDF gốc');
          download.onclick=async()=>{
            download.disabled=true;
            try{
              const pdf=await (await source(file.index)).blob();
              saveLocal(pdf,file.name);status.textContent='Mở PDF gốc bằng Foxit hoặc Acrobat để xem chữ ký số.';
            }catch(error){status.textContent=error.message;}
            finally{download.disabled=false;}
          };
          item.append(download);list.append(item);
        }
        load.replaceWith(list);
        status.textContent='Tải PDF gốc để kiểm tra chữ ký và chứng thư của từng tệp.';
      }catch(error){status.textContent=error.message;load.disabled=false;}
    };
    originals.append(load,status);
    showPdf(blob,name,originals);
  }
  function showPdf(blob,name,extra){
    clearPreview();
    previewUrl=URL.createObjectURL(blob);
    const dismiss=btn('Đóng bản xem');
    const link=el('a','Mở trong tab riêng','btn btn-link btn-sm');
    link.href=previewUrl;link.target='_blank';link.rel='noopener';
    const download=btn(extra?'Tải PDF ráp':'Tải PDF','btn btn-link btn-sm');
    download.onclick=()=>saveLocal(blob,name);
    const viewer=el('iframe');viewer.src=previewUrl;viewer.title='Xem '+name;
    dismiss.onclick=clearPreview;
    preview.append(dismiss,link,download);
    if(extra)preview.append(extra);
    preview.append(viewer);preview.hidden=false;
  }
  function portfolioName(scope){
    const code=scope.className.replace(/[^\p{L}\p{N}_-]+/gu,'_');
    return 'So_dau_bai_'+code+'_'+scope.year+'_'+scope.term+'_ban_rap.pdf';
  }
  function resetSignedButton(file){
    const reset=btn('Hủy bản ký','btn btn-outline-danger btn-sm');
    reset.disabled=busy;
    reset.onclick=async()=>{
      if(busy||!confirm('Đưa '+file.file_name+' về Chưa ký để ký lại? Bản ráp đã lưu vẫn cần xóa hoặc ráp lại riêng.'))return;
      const token=roles().ADMIN;
      setBusy(true,'Đang đưa hồ sơ về Chưa ký…');
      try{
        await rpc({op:'reset_signed',id:file.id,expectedStatus:file.status,
          expectedSignedAt:file.signed_at,expectedSealedAt:file.sealed_at},'ADMIN',token);
        chosen.delete(file.id);
        clearPreview();
        await reload();
        report.textContent='Đã chuyển '+file.file_name+' về Chưa ký. Có thể ký lại từ PDF gốc.';
      }catch(e){report.textContent=e.message;}
      finally{setBusy(false);}
    };
    return reset;
  }
  async function refreshUsb(){
    if(!signingTabOpen())return;
    const role=signRole.value,token=roles()[role];
    if(!token)return;
    try{
      const usb=await rpc({op:'usb_status'},role,token);
      if(!signingTabOpen()||signRole.value!==role||roles()[role]!==token)return;
      const name=role==='ADMIN'?'USB trường':'USB cá nhân BGH';
      usbStatus.textContent=usb.ready
        ? name+' đã duyệt · Chỉ cần nhập PIN'+(usb.binding?.subject?' · '+usb.binding.subject:'')
        : usb.conflict?name+': chứng thư trong yêu cầu đang dùng cho vai trò khác. Cắm đúng USB cho tác vụ này.'
        : usb.pending?name+' đang chờ Quản trị duyệt.'
        : name+' chưa được duyệt hoặc đã ngừng sử dụng.';
      enrollButton.textContent=usb.ready?'Đăng ký USB khác':'Đăng ký USB';
    }catch(e){usbStatus.textContent=e.message;}
  }
  async function enrollUsb(role,token){
    report.textContent='Cắm đúng USB và xác nhận đăng ký trên Windows.';
    const challenge=await rpc({op:'usb_challenge'},role,token);
    const proof=await (await local('enroll-usb',{id:challenge.id,pdf:challenge.pdf,role})).json();
    const status=await rpc({op:'usb_proof',id:challenge.id,fingerprint:proof.fingerprint,pdf:proof.pdf},role,token);
    await refreshUsb();
    if(roles().ADMIN)await loadUsbRequests();
    report.textContent=status.alreadyApproved?'USB này đã được duyệt. Có thể ký ngay.':
      'Đã gửi yêu cầu. Quản trị mở Duyệt và quản lý USB để xác nhận.';
  }
  async function requireAlignedSeal(stage){
    if(stage==='seal'&&!(await (await local('capabilities',{})).json()).alignedSeal)
      throw Error('Cần cập nhật bộ ký Windows 21.0 để canh dấu theo nét chữ ký.');
  }
  async function loadUsbRequests(){
    const token=roles().ADMIN;
    if(!token)return;
    usbRequests.replaceChildren(el('li','Đang tải yêu cầu…'));
    try{
      const data=await rpc({op:'usb_list'},'ADMIN',token);
      if(roles().ADMIN!==token)return;
      usbRequests.replaceChildren();
      for(const item of data.requests){
        const who=item.scope==='SCHOOL'?'USB trường':item.requested_name+' ('+item.requested_by+')';
        const row=el('li',(item.scope==='SCHOOL'?'':'USB cá nhân BGH · ')+who+' · '+item.subject+' · SHA-256 '+item.fingerprint);
        if(item.blocked){
          row.append(' · Chứng thư đang dùng cho vai trò khác. Cần đăng ký đúng USB.');
          usbRequests.append(row);continue;
        }
        const approve=btn('Duyệt USB');
        approve.onclick=async()=>{
          if(!confirm('Đã đối chiếu chứng thư với USB của '+who+'?'))return;
          approve.disabled=true;
          try{
            await rpc({op:'usb_approve',id:item.id},'ADMIN',token);
            await loadUsbRequests();await refreshUsb();
            report.textContent='Đã duyệt USB cho '+who+'.';
          }catch(e){approve.disabled=false;report.textContent=e.message;}
        };
        row.append(' ',approve);usbRequests.append(row);
      }
      if(!data.requests.length)usbRequests.append(el('li','Không có yêu cầu chờ duyệt.'));
      for(const item of data.bindings){
        const who=item.scope==='SCHOOL'?'USB trường':item.scope.slice(4);
        const row=el('li','Đang dùng · '+who+' · '+item.subject);
        const revoke=btn('Ngừng sử dụng','btn btn-outline-danger btn-sm');
        revoke.onclick=async()=>{
          if(!confirm('Ngừng sử dụng USB của '+who+' cho các lần ký sau?'))return;
          revoke.disabled=true;
          try{
            await rpc({op:'usb_revoke',scope:item.scope,updatedAt:item.updated_at},'ADMIN',token);
            await loadUsbRequests();await refreshUsb();
          }catch(e){revoke.disabled=false;report.textContent=e.message;}
        };
        row.append(' ',revoke);usbRequests.append(row);
      }
    }catch(e){usbRequests.replaceChildren(el('li',e.message));}
  }
  usbRefresh.onclick=loadUsbRequests;
  usbManager.addEventListener('toggle',()=>{if(usbManager.open)loadUsbRequests();});
  enrollButton.onclick=async()=>{
    if(busy)return;
    const role=signRole.value,token=roles()[role];
    setBusy(true);
    try{await enrollUsb(role,token);}catch(e){report.textContent=e.message;}
    finally{setBusy(false);}
  };
  function buttons(){
    selectRoleOptions();
    const stage=signRole.value==='BGH'?'sign':'seal';
    signButton.textContent=actions[stage]+' 1 chạm';
    signButton.disabled=busy||!available(stage).length;
    bundleButton.disabled=busy||!available('bundle').length;
    createReport.disabled=busy||!chosen.size;
    reportsTab.hidden=!weeklyReport;
    createReport.hidden=!weeklyReport||tab!=='signing'||!roles().ADMIN;
    bundleButton.hidden=bundleOrderField.hidden=tab==='reports';
    reportsHelp.hidden=tab!=='reports';
    drawPositionSketch();
    bundleOrder.disabled=busy;
    for(const control of [pageMode,imageSource,signatureFile,positionMode,signWidth,signHeight,signOffsetX,signOffsetY,left,top,sealDiameter,offsetX,offsetY,overlap,side])control.disabled=busy;
    pageNo.disabled=busy||pageMode.value!=='explicit';
    anchorTop.disabled=anchorBottom.disabled=busy||(stage==='sign'&&positionMode.value==='manual');
    tryPosition.disabled=busy||!available(stage).length;
    usbManager.hidden=!roles().ADMIN;enrollButton.disabled=busy;usbRefresh.disabled=busy;checkBridge.disabled=busy;
    previous.disabled=busy||page===0;next.disabled=busy||!hasNext;
    selectedCount.textContent=tab==='archive'?'':('Đã chọn '+chosen.size+' tệp');
    pageText.textContent='Trang '+(page+1);
    for(const ctrl of [year,book,term,folder,classFilter,weekFilter,refresh,openPortfolio,zipScope,zipButton,savePosition,
      libraryTab,signTab,archiveTab,reportsTab,signRole,classMode,className,week,papers,directory,toggle,cleanStage])ctrl.disabled=busy;
    submit.disabled=busy||!uploadBatch.length||uploadBatch.some(item=>item.error);
    const selectable=listRows.filter(r=>!r.delete_requested_at);
    toggle.checked=selectable.length>0&&selectable.every(r=>chosen.has(r.id));
    toggle.disabled=busy||!selectable.length;
  }
  function selectRoleOptions(){
    const login=roles();
    [...signRole.options].forEach(option=>{option.hidden=!login[option.value];option.disabled=!login[option.value];});
    if(!login[signRole.value])signRole.value=login.BGH?'BGH':'ADMIN';
    roleCaption.textContent=login.ADMIN&&login.BGH?'Quản trị và BGH':login.ADMIN?'Quản trị':'Ban Giám hiệu';
  }
  function render(){
    content.replaceChildren();
    if(tab==='archive'){
      for(const item of listRows){
        const row=content.insertRow();
        const isPortfolio=item.kind==='portfolio',file=item.file;
        const name=isPortfolio?portfolioName(item):file.file_name;
        for(const value of [item.className,name,terms[isPortfolio?item.term:file.term],
          isPortfolio?'Đã ráp':states[file.status]])row.insertCell().textContent=value;
        const actionsCell=row.insertCell(),view=btn('Xem'),download=btn('Tải');
        view.disabled=download.disabled=busy;
        const open=async save=>{
          try{
            if(!isPortfolio){await openFile(file,save);return;}
            const {year,book,term,className}=item;
            const result=await rpc({op:'portfolio_get',year,book,term,className});
            if(!result.found){await reload();throw Error('Bản ráp không còn trong kho.');}
            const pdf=await getPdf(result.url);
            if(save)saveLocal(pdf,name);else showPortfolio(pdf,name);
          }catch(e){report.textContent=e.message;}
        };
        view.onclick=()=>open(false);download.onclick=()=>open(true);
        actionsCell.append(view,download);
        if(!isPortfolio&&roles().ADMIN)actionsCell.append(resetSignedButton(file));
        if(isPortfolio&&roles().ADMIN){
          const remove=btn('Xóa bản ráp','btn btn-outline-danger btn-sm');
          remove.disabled=busy;
          remove.onclick=async()=>{
            if(busy||!confirm('Xóa bản ráp '+item.className+' · '+terms[item.term]+'? Các PDF nguồn vẫn còn trong kho.'))return;
            const {year,book,term,className}=item,token=roles().ADMIN;
            setBusy(true,'Đang xóa bản ráp…');
            try{
              await rpc({op:'portfolio_delete',year,book,term,className},'ADMIN',token);
              clearPreview();await reload();
              report.textContent='Đã xóa bản ráp '+className+'.';
            }catch(e){report.textContent=e.message;}
            finally{setBusy(false);}
          };
          actionsCell.append(remove);
        }
        if(!isPortfolio&&item.count>1){
          const more=btn('Mở kho PDF ('+item.count+' tệp đã ký)','btn btn-link btn-sm');more.disabled=busy;
          more.onclick=()=>{
            classFilter.value=item.className;weekFilter.value='';folder.value='ALL';
            changeTab('signing');
          };
          actionsCell.append(more);
        }
      }
      if(!listRows.length){
        const cell=content.insertRow().insertCell();cell.colSpan=5;cell.textContent='Chưa có sổ đã ký theo bộ lọc này.';
      }
      buttons();
      return;
    }
    for(const r of listRows){
      const row=content.insertRow(),select=input('checkbox');
      select.className='form-check-input';select.checked=chosen.has(r.id);
      select.disabled=busy||!!r.delete_requested_at;select.setAttribute('aria-label','Chọn '+r.file_name);
      select.onchange=()=>{if(select.checked)chosen.set(r.id,r);else chosen.delete(r.id);buttons();};
      row.insertCell().append(select);
      for(const val of [r.file_name,r.class_name,r.week||'—',terms[r.term],r.delete_requested_at?'Chờ xóa':states[r.status]])row.insertCell().textContent=val;
      const cell=row.insertCell(),view=btn('Xem'),download=btn('Tải');
      view.disabled=busy;download.disabled=busy||(tab==='reports'&&r.status!=='SEALED');
      if(tab==='reports')download.textContent='Tải PDF xác thực';
      view.onclick=()=>openFile(r,false).catch(e=>report.textContent=e.message);
      download.onclick=()=>openFile(r,true).catch(e=>report.textContent=e.message);
      if(!r.delete_requested_at)cell.append(view,download);
      if(roles().ADMIN){
        const remove=btn(r.delete_requested_at?'Xóa lại':'Xóa PDF','btn btn-outline-danger btn-sm');
        remove.disabled=busy;
        remove.onclick=async()=>{
          const detail=r.status==='UNSIGNED'?'PDF gốc sẽ bị xóa khỏi kho.':
            'PDF gốc và mọi phiên bản đã ký, đã đóng dấu của hồ sơ này sẽ bị xóa khỏi kho.';
          if(!confirm('Xóa '+jobLabel(r)+' ('+states[r.status]+')?\n'+detail))return;
          const token=roles().ADMIN;
          setBusy(true,'Đang xóa PDF khỏi kho…');
          let message;
          try{
            await rpc({op:'delete',id:r.id,expectedStatus:r.status},'ADMIN',token);
            for(const [key,entry] of uploadIds)if(entry.id===r.id)uploadIds.delete(key);
            chosen.delete(r.id);clearPreview();
            if(page&&listRows.length===1)page--;
            message='Đã xóa PDF '+r.file_name+' khỏi kho.';
          }catch(e){message=e.message;}
          finally{
            await reload();
            setBusy(false,message);
          }
        };
        cell.append(remove);
      }
      if(r.status!=='UNSIGNED'&&!r.delete_requested_at){
        const original=btn('PDF gốc','btn btn-link btn-sm');
        original.disabled=busy;original.onclick=()=>openFile(r,true,'original').catch(e=>report.textContent=e.message);cell.append(original);
        if(roles().ADMIN)cell.append(resetSignedButton(r));
      }
    }
    if(!listRows.length){const cell=content.insertRow().insertCell();cell.colSpan=7;cell.textContent='Chưa có PDF trong bộ lọc này.';}
    buttons();
  }
  async function reload(){
    const version=++queryVersion;
    report.textContent='Đang tải danh sách…';
    try{
      const scope={year:year.value,book:book.value,term:term.value,classFilter:classFilter.value,page};
      const r=await rpc(tab==='archive'?{...scope,op:'signed_books'}:
        {...scope,op:'list',folder:folder.value,weekFilter:tab==='reports'?'':weekFilter.value,reports:tab==='reports'});
      if(queryVersion!==version)return;
      listRows=r.rows;hasNext=r.hasNext;
      if(tab!=='archive'){
        for(const row of listRows)if(row.delete_requested_at)chosen.delete(row.id);else if(chosen.has(row.id))chosen.set(row.id,row);
      }
      report.textContent='';render();
    }catch(e){if(version===queryVersion){listRows=[];hasNext=false;render();report.textContent=e.message;}}
  }
  function filterReset(){page=0;chosen.clear();clearPreview();reload();}
  function changeTab(value){
    tab=value;
    for(const [key,button] of [['library',libraryTab],['signing',signTab],['archive',archiveTab],['reports',reportsTab]]){
      button.classList.toggle('active',tab===key);button.setAttribute('aria-pressed',String(tab===key));
    }
    upload.hidden=tab!=='library'||!roles().ADMIN;
    signing.hidden=!signingTabOpen();
    head.hidden=tab==='archive';archiveHead.hidden=tab!=='archive';
    weekFilterField.hidden=openPortfolio.hidden=tab==='archive'||tab==='reports';
    folderField.hidden=tab==='archive';
    zipScopeField.hidden=zipButton.hidden=tab!=='archive';
    if(signingTabOpen())restorePosition();
    listRows=[];hasNext=false;resultLog.replaceChildren();render();
    usbStatus.textContent='';
    filterReset();
    refreshUsb();
  }
  function setBusy(state,message){
    busy=state;if(message)report.textContent=message;render();
  }
  function log(text){const result=el('li',text);resultLog.append(result);return result;}
  let uploadBatch=[];
  function updateUploadBatch(){
    const infer=classMode.value==='filename',seen=new Map();
    const isClass=book.value==='LOP_CHINH',scopeLabel=isClass?'lớp':'nhóm',sample=sampleCodes[book.value];
    const codePattern=isClass?/^(10|11|12)A\d{2}$/:/^(?=.*[\p{L}\p{N}])[\p{L}\p{N} ._-]{1,80}$/u;
    className.placeholder='Ví dụ '+sample;
    classField.hidden=infer;
    className.required=!infer;
    directoryField.hidden=!infer;
    const selected=infer&&directory.files.length?directory.files:papers.files;
    uploadBatch=[];
    let ignored=0;
    for(const file of selected){
      if(file.webkitRelativePath.split('/').length>2||!/\.pdf$/i.test(file.name)){
        ignored++;
        continue;
      }
      const code=(infer?file.name.slice(0,-4):className.value).trim().toLocaleUpperCase('vi');
      const item={file,code,error:''};
      if(infer&&!codePattern.test(code))item.error='Tên PDF cần đúng mã '+scopeLabel+', ví dụ '+sample+'.pdf.';
      if(!file.size||file.size>limit)item.error='PDF phải có dung lượng lớn hơn 0 và tối đa 50 MB.';
      if(infer&&seen.has(code)){
        item.error='Trùng mã '+scopeLabel+' trong lượt chọn.';
        seen.get(code).error=item.error;
      }
      if(infer)seen.set(code,item);
      uploadBatch.push(item);
    }
    const invalid=uploadBatch.filter(item=>item.error).length;
    const hints=[];
    if(uploadBatch.length)hints.push(uploadBatch.length+' PDF đã chọn');
    else if(infer)hints.push('Đặt tên PDF theo mã '+scopeLabel+' đã khai báo, ví dụ '+sample+'.pdf.');
    if(ignored)hints.push('Bỏ qua '+ignored+' tệp khác định dạng hoặc nằm trong thư mục con.');
    if(invalid)hints.push('Sửa '+invalid+' PDF trong danh sách trước khi lưu.');
    uploadHint.textContent=hints.join(' · ');
    uploadPreview.hidden=!uploadBatch.length;
    uploadPreview.open=invalid>0||(infer&&!isClass&&uploadBatch.length>0);
    uploadList.replaceChildren(...uploadBatch.map(({file,code,error})=>
      el('li',file.name+(error?' · '+error:code?' → '+code:''))));
    submit.disabled=busy||!uploadBatch.length||invalid>0;
  }
  function clearUploadSelection(){
    papers.value='';
    directory.value='';
    updateUploadBatch();
  }
  for(const ctrl of [year,book,term,folder,classFilter,weekFilter])ctrl.onchange=filterReset;
  book.onchange=()=>{clearUploadSelection();filterReset();};
  classMode.onchange=clearUploadSelection;
  className.oninput=updateUploadBatch;
  papers.onchange=()=>{directory.value='';updateUploadBatch();};
  directory.onchange=()=>{papers.value='';updateUploadBatch();};
  previous.onclick=()=>{--page;reload();};next.onclick=()=>{++page;reload();};refresh.onclick=reload;
  toggle.onchange=()=>{for(const row of listRows){if(toggle.checked&&!row.delete_requested_at)chosen.set(row.id,row);else chosen.delete(row.id);}render();};
  libraryTab.onclick=()=>changeTab('library');signTab.onclick=()=>changeTab('signing');
  reportsTab.onclick=()=>{folder.value='ALL';changeTab('reports');};
  archiveTab.onclick=()=>changeTab('archive');signRole.onchange=()=>{restorePosition();filterReset();refreshUsb();};
  submit.onclick=()=>{if(!busy&&!roles().ADMIN)report.textContent='Tài khoản quản trị mới được tải PDF.';};
  cleanStage.onclick=async()=>{
    if(busy||!roles().ADMIN||!confirm('Dọn các PDF tạm đã quá 24 giờ?'))return;
    setBusy(true,'Đang dọn tệp tạm…');
    try{
      const done=await rpc({op:'cleanup'},'ADMIN');
      report.textContent='Đã dọn '+done.removed+' tệp tạm.';
    }catch(e){report.textContent=e.message;}
    finally{setBusy(false);}
  };
  upload.onsubmit=async e=>{
    e.preventDefault();if(busy||!roles().ADMIN)return;
    updateUploadBatch();
    const batch=uploadBatch;
    if(!batch.length||batch.some(item=>item.error||!item.code))return;
    const token=roles().ADMIN;
    const scope={year:year.value,term:term.value,book:book.value,week:week.value};
    resultLog.replaceChildren();
    setBusy(true,'Đang lưu PDF…');
    let saved=0;
    try{
      for(const [index,{file,code}] of batch.entries()){
        const result=log(file.name);
        try{
          if(roles().ADMIN!==token)break;
          const key=JSON.stringify([scope,code,file.name,file.size,file.lastModified]);
          if(!uploadIds.has(key))uploadIds.set(key,{id:crypto.randomUUID(),saved:false});
          const entry=uploadIds.get(key);
          const progress='Đang tải '+(index+1)+'/'+batch.length+' · '+file.name;
          if(!entry.saved){
            report.textContent=progress;
            await transferPdf(file,{op:'upload',id:entry.id,...scope,className:code,name:file.name},
              'ADMIN',token,pct=>report.textContent=progress+' · '+pct+'%');
            entry.saved=true;
          }
          result.append(' · Đã lưu');saved++;
        }catch(err){result.append(' · '+err.message);}
      }
      if(roles().ADMIN!==token)return;
      if(saved===batch.length)clearUploadSelection();
      await reload();report.textContent='Đã lưu '+saved+'/'+batch.length+' PDF.'+
        (saved<batch.length?' Bấm Lưu lại để thử các tệp chưa lưu.':'');
    }finally{setBusy(false);}
  };

  function positionEditor(image,geometry,stage,options){
    const [pageX,pageY,pageRight,pageBottom]=geometry.page;
    const [boxX,boxY,boxRight,boxBottom]=geometry.box;
    const width=pageRight-pageX,height=pageBottom-pageY;
    const boxWidth=boxRight-boxX,boxHeight=boxBottom-boxY;
    const manual=stage==='sign'&&options.positionMode==='manual';
    const x=stage==='seal'?offsetX:manual?left:signOffsetX;
    const y=stage==='seal'?offsetY:manual?top:signOffsetY;
    const unit=manual?25.4/72:1;
    const startX=Number(x.value),startY=Number(y.value);
    const [minX,minY,maxX,maxY]=geometry.offsetLimits||[Number(x.min),Number(y.min),Number(x.max),Number(y.max)];
    const minDx=Math.max(pageX-boxX,(minX-startX)/unit);
    const maxDx=Math.min(pageRight-boxRight,(maxX-startX)/unit);
    const minDy=Math.max(pageY-boxY,(minY-startY)/unit);
    const maxDy=Math.min(pageBottom-boxBottom,(maxY-startY)/unit);
    const canvas=el('div',null,'sodb-position-page');
    const handle=btn(stage==='seal'?'Dấu mộc':'Chữ ký','sodb-position-handle'+(stage==='seal'?' is-seal':''));
    handle.setAttribute('aria-label',handle.textContent+' · Kéo thả hoặc dùng phím mũi tên');
    handle.style.width=100*boxWidth/width+'%';
    handle.style.height=100*boxHeight/height+'%';
    image.draggable=false;
    canvas.append(image,handle);
    let dx=0,dy=0,gesture;
    function move(nextX,nextY,update=true){
      dx=Math.max(minDx,Math.min(maxDx,nextX));
      dy=Math.max(minDy,Math.min(maxDy,nextY));
      handle.style.left=100*(boxX-pageX+dx)/width+'%';
      handle.style.top=100*(boxY-pageY+dy)/height+'%';
      if(update){
        x.value=String(startX+dx*unit);
        y.value=String(startY+dy*unit);
        drawPositionSketch();
      }
    }
    move(0,0,false);
    handle.onpointerdown=event=>{
      if(busy||gesture||event.button!==0)return;
      const rect=image.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      gesture={id:event.pointerId,x:event.clientX,y:event.clientY,dx,dy,
        xScale:width/rect.width,yScale:height/rect.height};
      handle.setPointerCapture(event.pointerId);
    };
    handle.onpointermove=event=>{
      if(gesture?.id!==event.pointerId)return;
      move(gesture.dx+(event.clientX-gesture.x)*gesture.xScale,gesture.dy+(event.clientY-gesture.y)*gesture.yScale);
    };
    handle.onlostpointercapture=()=>{gesture=undefined;};
    handle.onkeydown=event=>{
      const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(busy||!arrows[event.key])return;
      event.preventDefault();
      const [horizontal,vertical]=arrows[event.key],step=event.shiftKey?5:1;
      move(dx+horizontal*step,dy+vertical*step);
    };
    return canvas;
  }

  tryPosition.onclick=async()=>{
    const role=signRole.value,stage=role==='BGH'?'sign':'seal',row=available(stage)[0],token=roles()[role];
    if(busy||!row)return;
    setBusy(true,'Đang dựng bản xem thử…');
    try{
      const options=positionOptions(stage);
      const supported=await (await local('capabilities',{})).json();
      if(!supported.dragPosition)throw Error('Cần cập nhật bộ ký Windows 22.0 để kéo thả vị trí.');
      const file=await rpc({op:'file',id:row.id,version:stage==='seal'?'signed':'original'},role,token);
      const pdf=await getPdf(file.url);
      if(await digest(pdf)!==file.sha)throw Error('PDF sai mã kiểm tra.');
      const response=await local('position-preview',{pdf:await base64(pdf),stage,...options,dragPreview:true});
      const image=await response.blob();
      if(image.type!=='image/png')throw Error('Hãy cập nhật bộ ký Windows để xem thử.');
      clearPreview();
      previewUrl=URL.createObjectURL(image);
      const pageLabel=response.headers.get('X-SODB-Page');
      const caption=el('p',(stage==='seal'?'Vị trí dấu · ':'Vị trí ký · ')+jobLabel(row)+(pageLabel?' · Trang '+pageLabel:''));
      const matchedPages=response.headers.get('X-SODB-Matched-Pages');
      const matchCount=Number(response.headers.get('X-SODB-Match-Count'));
      if(matchCount>1&&matchedPages){
        const pages=matchedPages.split(',');
        caption.append((options.sealEachPage?' · Ô dấu số ở trang ':options.signEachPage?' · Ô ký số ở trang ':' · Ảnh ký sẽ hiện ở trang ')+
          pages.join(', ')+(matchCount>pages.length?'… ('+matchCount+' trang)':''));
      }
      const dismiss=btn('Đóng bản xem');
      dismiss.onclick=clearPreview;
      const img=el('img');img.src=previewUrl;img.alt=caption.textContent;
      const geometry=JSON.parse(response.headers.get('X-SODB-Position')||'null');
      if(!geometry?.box||!geometry?.page)throw Error('Bộ ký không trả về tọa độ bản xem thử.');
      const save=btn('Lưu vị trí','btn btn-primary btn-sm');
      save.onclick=()=>{if(!busy)savePosition.click();};
      preview.append(dismiss,save,caption,el('p','Kéo khung trên PDF hoặc dùng phím mũi tên rồi bấm Lưu vị trí.'),
        positionEditor(img,geometry,stage,options));
      preview.hidden=false;editablePreview=true;
      preview.scrollIntoView({block:'nearest'});
      report.textContent='Đang chỉnh vị trí trên PDF được chọn đầu tiên.';
    }catch(e){report.textContent=e.message;}
    finally{setBusy(false);}
  };

  signButton.onclick=async()=>{
    const role=signRole.value,stage=role==='BGH'?'sign':'seal';
    const rows=available(stage),tokens=[],token=roles()[role];
    if(busy||!rows.length)return;
    if(rows.length>53){report.textContent='Mỗi đợt tối đa 53 tệp.';return;}
    let position;
    try{position=positionOptions(stage);}catch(e){report.textContent=e.message;return;}
    setBusy(true,'Đang chuẩn bị tệp cho bộ ký USB…');
    let saved=0;
    const release=ticket=>local('release',{ticket}).catch(()=>{});
    try{
      const usb=await rpc({op:'usb_status'},role,token);
      if(!usb.ready){
        if(usb.conflict)report.textContent='USB trong yêu cầu đang dùng cho vai trò khác. Cắm đúng USB rồi bấm Đăng ký USB.';
        else if(usb.pending)report.textContent='USB đang chờ Quản trị duyệt lần đầu.';
        else report.textContent='USB của tác vụ này chưa được duyệt. Bấm Đăng ký USB để đăng ký lần đầu.';
        return;
      }
      if(stage==='sign'&&(Number(position.signOffsetX)||Number(position.signOffsetY))){
        const supported=await (await local('capabilities',{})).json();
        if(!supported.dragPosition)throw Error('Cần cập nhật bộ ký Windows 22.0 để dùng vị trí chữ ký đã kéo.');
      }
      await requireAlignedSeal(stage);
      const signatureImage=await webSignatureImage(stage,token,position.allMatches,position.signEachPage);
      for(const row of rows){
        const line=log(jobLabel(row));
        try{
          const prepared=await rpc({op:'job',id:row.id},role,token);
          const blob=await getPdf(prepared.url);
          if(await digest(blob)!==prepared.sha)throw Error('PDF sai mã kiểm tra.');
          const reply=await local(stage==='sign'?'open-unsigned':'open-signed',{
            pdf:await base64(blob),label:jobLabel(row),fingerprint:prepared.fingerprint,...position
          });
          const ticket=reply.headers.get('X-SODB-Job'),page=reply.headers.get('X-SODB-Page');
          const pageCount=Number(reply.headers.get('X-SODB-Match-Count'));
          await reply.arrayBuffer();
          if(!ticket)throw Error('Hãy cập nhật bộ ký Windows đi kèm.');
          const label=jobLabel(row)+(pageCount>1?(position.sealEachPage?' · Đóng dấu ':position.signEachPage?' · Ký số ':' · Hiện ảnh ở ')+pageCount+' trang':page?' · Trang '+page:'');
          tokens.push({row,line,ticket,sha:prepared.sha,label});
          line.textContent=label+' · Chờ xác nhận USB';
        }catch(e){line.append(' · '+e.message);}
      }
      if(tokens.length){
        if(roles()[role]!==token)throw Error('Phiên ký số đã đổi.');
        report.textContent='Xác nhận chứng thư và nhập PIN trên cửa sổ Windows.';
        const status=await (await local('batch',{stage,tickets:tokens.map(x=>x.ticket),signatureImage})).json();
        for(const item of tokens){
          const {row,line,ticket,sha,label}=item;
          const result=status.find(x=>x.ticket===ticket);
          if(!result||result.error){line.append(' · '+(result?.error||'Chưa có kết quả'));await release(ticket);continue;}
          let blob;
          const persist=async()=>{
            if(!blob)blob=await (await local('result',{ticket,stage})).blob();
            if(blob.size>limit)throw Error('PDF sau ký vượt 50 MB.');
            const done=await transferPdf(blob,{op:stage,id:row.id,sha},role,token,pct=>report.textContent='Đang lưu PDF đã ký · '+pct+'%');
            chosen.delete(row.id);
            line.textContent=label+' · Đã lưu Supabase';
            await release(ticket);
            return done.row;
          };
          try{await persist();saved++;}
          catch(err){
            line.textContent=label+' · Đã ký trên máy, chưa lưu: '+err.message;
            const retry=btn('Lưu lại'),download=btn('Tải PDF đã ký về máy');
            retry.onclick=async()=>{
              retry.disabled=true;
              try{await persist();await reload();}catch(e){report.textContent=e.message;retry.disabled=false;}
            };
            download.onclick=async()=>{
              try{if(!blob)blob=await (await local('result',{ticket,stage})).blob();saveLocal(blob,row.file_name);}
              catch(e){report.textContent=e.message;}
            };
            line.append(retry,download);
          }
        }
      }
      await reload();report.textContent='Đã lưu '+saved+'/'+rows.length+' PDF. Xem kết quả từng tệp bên dưới.';
    }catch(e){
      report.textContent=e.message;
      for(const item of tokens){item.line.append(' · Phiên ký dừng');await release(item.ticket);}
    }finally{setBusy(false);}
  };

  openPortfolio.onclick=async()=>{
    if(busy)return;
    const scope={year:year.value.trim(),book:book.value,term:term.value,className:classFilter.value.trim()};
    if(!scope.className){report.textContent='Nhập mã lớp hoặc nhóm để mở bản ráp đã lưu.';classFilter.focus();return;}
    const role=activeRole(),token=roles()[role];
    setBusy(true,'Đang mở bản ráp trong kho…');
    try{
      const result=await rpc({op:'portfolio_get',...scope},role,token);
      if(!result.found){clearPreview();report.textContent='Chưa có bản ráp cho lớp hoặc nhóm và kỳ đã chọn.';return;}
      const pdf=await getPdf(result.url);
      showPortfolio(pdf,portfolioName(scope));
      preview.scrollIntoView({block:'nearest'});
      report.textContent='Đã mở bản ráp hiện hành · '+scope.className+' · '+terms[scope.term];
    }catch(err){report.textContent=err.message;}
    finally{setBusy(false);}
  };

  zipButton.onclick=async()=>{
    if(busy||tab!=='archive')return;
    const role=activeRole(),token=roles()[role];
    const scope={year:year.value.trim(),term:term.value,classFilter:classFilter.value.trim()};
    const books=zipScope.value==='all'?Object.keys(types):[book.value];
    const zipLimit=512*1024*1024;
    const tooLarge='Các bản ráp vượt 512 MiB. Chọn một loại sổ hoặc lọc theo lớp/nhóm rồi tải lại.';
    setBusy(true,'Đang lấy danh sách bản ráp…');
    try{
      const files=[];
      for(const bookType of books){
        const reply=await rpc({op:'portfolio_zip_list',...scope,book:bookType},role,token);
        for(const file of reply.files)files.push({...file,book:bookType});
      }
      if(!files.length)throw Error('Chưa có bản ráp trong phạm vi đã chọn.');
      if(files.reduce((total,file)=>total+(file.size||0),0)>zipLimit)throw Error(tooLarge);
      const Zip=await ensureJsZipV656();
      const zip=new Zip(),paths=new Set();
      let size=0;
      for(const [index,file] of files.entries()){
        const name=file.className?portfolioName({...scope,className:file.className}):'Ban_rap_'+file.name;
        let path=file.book+'/'+name;
        if(paths.has(path))path=file.book+'/'+file.name.slice(0,12)+'_'+name;
        report.textContent='Đang tải '+(index+1)+'/'+files.length+' bản ráp · '+(file.className||name);
        const signed=await rpc({op:'portfolio_zip_file',...scope,book:file.book,name:file.name},role,token);
        const pdf=await getPdf(signed.url);
        size+=pdf.size;
        if(size>zipLimit)throw Error(tooLarge);
        paths.add(path);
        zip.file(path,pdf,{compression:'STORE'});
      }
      report.textContent='Đang tạo ZIP…';
      const blob=await zip.generateAsync({type:'blob',compression:'STORE'});
      saveLocal(blob,'SDB_Ban_Rap_'+scope.year+'_'+scope.term+'.zip');
      report.textContent='Đã tạo ZIP gồm '+files.length+' bản ráp.';
    }catch(err){report.textContent=err.message;}
    finally{setBusy(false);}
  };

  createReport.onclick=async()=>{
    const token=roles().ADMIN,rows=[...chosen.values()];
    if(busy||!weeklyReport||!token||!rows.length)return;
    const first=rows[0];
    if(rows.length>53||rows.some(row=>row.status!=='SEALED'||row.delete_requested_at||
      row.class_name!==first.class_name||row.book_type!==first.book_type||row.school_year!==first.school_year)){
      report.textContent='Chọn tối đa 53 PDF tuần đã đóng dấu của cùng lớp hoặc nhóm, loại sổ và năm học.';
      return;
    }
    const period=rows.every(row=>row.term===first.term)?first.term:'CA_NAM';
    const klass=first.class_name.replace(/[^\p{L}\p{N}_-]+/gu,'_');
    const id=crypto.randomUUID();
    const weeks=rows.map(row=>row.week).filter(Boolean).sort((a,b)=>a-b);
    const coverage=weeks.length===rows.length?'T'+weeks[0]+(weeks.length>1?'-T'+weeks.at(-1):''):
      rows.length+'-tep';
    const payload={op:'upload',id,year:first.school_year,book:first.book_type,term:period,
      className:first.class_name,name:'Bao-cao-tuan-'+klass+'-'+period+'-'+coverage+'-'+id.slice(0,8)+'.pdf',
      reportSources:rows.map(row=>row.id)};
    let ticket,pdf;
    const persist=async()=>{
      await transferPdf(pdf,payload,'ADMIN',token,pct=>report.textContent='Đang lưu báo cáo · '+pct+'%');
      term.value=period;classFilter.value=first.class_name;folder.value='ALL';
      changeTab('reports');
      report.textContent='Đã lập báo cáo. BGH mở mục Báo cáo tổng hợp để ký số.';
      log('Đã lập '+payload.name+' · Chờ BGH ký');
    };
    resultLog.replaceChildren();
    setBusy(true,'Đang gom các trang PDF tuần…');
    try{
      const supported=await (await local('capabilities',{})).json();
      if(!supported.weeklyReport)throw Error('Cần cập nhật bộ ký Windows 23.0 để lập báo cáo tuần.');
      ({ticket}=await (await local('portfolio',{op:'start',mode:'report'})).json());
      for(const [index,row] of rows.entries()){
        report.textContent='Đang gom '+(index+1)+'/'+rows.length+' · '+row.file_name;
        const file=await rpc({op:'file',id:row.id,version:'original'},'ADMIN',token);
        const original=await getPdf(file.url);
        if(await digest(original)!==file.sha)throw Error('PDF tuần sai mã kiểm tra: '+row.file_name);
        try{
          await local('portfolio',{op:'add',ticket,name:row.file_name,pdf:await base64(original),
            sha:file.sha,week:row.week,term:row.term,createdAt:row.created_at});
        }catch(err){throw Error(row.file_name+' · '+err.message);}
      }
      pdf=await (await local('portfolio',{op:'finish',ticket})).blob();
      ticket='';
      if(pdf.size>limit)throw Error('Báo cáo vượt 50 MB. Hãy lập báo cáo riêng theo từng học kỳ.');
      await persist();
    }catch(err){
      if(ticket)await local('portfolio',{op:'release',ticket}).catch(()=>{});
      report.textContent=err.message;
      if(pdf&&pdf.size<=limit){
        const retry=btn('Lưu lại báo cáo');
        log(payload.name).append(retry);
        retry.onclick=async()=>{
          if(busy)return;
          setBusy(true,'Đang lưu lại báo cáo…');
          try{await persist();}catch(error){report.textContent=error.message;}
          finally{setBusy(false);}
        };
      }
    }finally{setBusy(false);}
  };

  bundleButton.onclick=async()=>{
    const rows=available('bundle'),role=activeRole(),token=roles()[role];
    if(busy||!rows.length)return;
    if(rows.length>53){report.textContent='Mỗi bản ráp tối đa 53 PDF.';return;}
    const selectionOrder=bundleOrder.value==='selected';
    const first=rows[0];
    if(rows.some(row=>row.class_name!==first.class_name||row.book_type!==first.book_type||row.school_year!==first.school_year)){
      report.textContent='Chỉ chọn các PDF cùng lớp hoặc nhóm, loại sổ và năm học cho một bản ráp.';
      return;
    }
    if(selectionOrder&&rows.length>1){
      const list=rows.map((row,index)=>(index+1)+'. '+row.file_name+(row.week?' · Tuần '+row.week:''));
      if(!confirm('Ráp theo thứ tự sau?\n\n'+list.join('\n')))return;
    }
    const period=new Set(rows.map(row=>row.term)).size===1?first.term:'CA_NAM';
    const scope={className:first.class_name,year:first.school_year,book:first.book_type,term:period};
    const payload={op:'portfolio_save',id:crypto.randomUUID(),...scope,sources:[]};
    let ticket,pdf;
    const persist=async()=>{
      await transferPdf(pdf,payload,role,token,pct=>report.textContent='Đang lưu bản ráp vào kho · '+pct+'%');
      showPortfolio(pdf,portfolioName(scope));
      preview.scrollIntoView({block:'nearest'});
      report.textContent='Đã lưu bản ráp hiện hành · '+scope.className+' · '+terms[period]+' · '+rows.length+' PDF gốc đính kèm.';
    };
    resultLog.replaceChildren();
    setBusy(true,'Đang ráp bản đọc và đính kèm PDF đã ký…');
    try{
      const capabilities=await (await local('capabilities',{})).json();
      if(!capabilities.portfolioSelectionOrder)throw Error('Cần cập nhật bộ ký Windows 21.0 để ráp đúng thứ tự.');
      ({ticket}=await (await local('portfolio',{op:'start'})).json());
      for(const [index,row] of rows.entries()){
        report.textContent='Đang kiểm tra '+(index+1)+'/'+rows.length+' · '+row.file_name;
        try{
          const file=await rpc({op:'file',id:row.id},role,token);
          const blob=await getPdf(file.url);
          if(await digest(blob)!==file.sha)throw Error('PDF sai mã kiểm tra.');
          await local('portfolio',{op:'add',ticket,name:row.file_name,pdf:await base64(blob),
            sha:file.sha,week:row.week,term:row.term,createdAt:row.created_at});
          payload.sources.push({id:row.id,sha:file.sha});
        }catch(err){throw Error(row.file_name+' · '+err.message);}
      }
      const subject=types[first.book_type]+' · '+first.class_name+' · '+first.school_year+' · '+terms[period];
      pdf=await (await local('portfolio',{op:'finish',ticket,subject,selectionOrder})).blob();
      ticket='';
      if(pdf.size>limit)throw Error('Bản ráp vượt 50 MB. Hãy ráp theo học kỳ hoặc dùng PDF nguồn nhỏ hơn.');
      await persist();
    }catch(e){
      if(ticket)await local('portfolio',{op:'release',ticket}).catch(()=>{});
      report.textContent=e.message;
      if(pdf&&pdf.size<=limit){
        const retry=btn('Thử lưu bản ráp lại');
        const entry=log('Bản ráp đã tạo · '+scope.className+' · '+terms[period]);
        entry.append(retry);
        retry.onclick=async()=>{
          if(busy)return;
          retry.disabled=true;
          setBusy(true,'Đang lưu lại bản ráp…');
          try{await persist();entry.remove();}
          catch(err){report.textContent=err.message;}
          finally{retry.disabled=false;setBusy(false);}
        };
      }
    }
    finally{setBusy(false);}
  };

  const mobileMenu=document.getElementById('mobileMoreMenuV54');
  let imageOwner='';
  function sync(){
    const login=roles();
    if(imageOwner!==login.BGH){
      imageOwner=login.BGH;
      imageSource.value='windows';signatureFile.value='';
      signatureField.hidden=true;
      clearPreview();
    }
    navItem.classList.toggle('d-none',!login.ADMIN&&!login.BGH);
    if(mobileMenu){
      const mobile=mobileMenu.querySelector('[data-sodb-pdf-mobile]');
      if((login.ADMIN||login.BGH)&&!mobile){
        const open=btn('Ký số','');
        open.dataset.sodbPdfMobile='1';
        open.onclick=()=>typeof openRoleTabV54==='function'?openRoleTabV54(menu.id):menu.click();
        mobileMenu.append(open);
      }else if(!login.ADMIN&&!login.BGH)mobile?.remove();
    }
    if(!login.ADMIN&&!login.BGH){
      weeklyReport=false;profileAccount='';restorePosition();
      usbStatus.textContent='';usbRequests.replaceChildren();usbManager.open=false;
      if(infoToken){++queryVersion;infoToken='';clearPreview();chosen.clear();uploadIds.clear();transfers.clear();listRows=[];resultLog.replaceChildren();clearUploadSelection();render();}
      return;
    }
    selectRoleOptions();
    usbManager.hidden=!login.ADMIN;
  }
  menu.addEventListener('shown.bs.tab',async()=>{
    sync();
    const role=roles().ADMIN?'ADMIN':'BGH',token=roles()[role];
    if(!token)return;
    try{
      if(infoToken!==token){
        const info=await rpc({op:'info'},role);
        if(roles()[role]!==token)return;
        if(infoToken){uploadIds.clear();clearUploadSelection();resultLog.replaceChildren();}
        infoToken=token;weeklyReport=info.weeklyReport===true;profileAccount=info.account||'';year.value=info.year;term.value='HK1';changeTab('library');
      }else reload();
    }catch(e){report.textContent=e.message;}
  });
  const shell=document.getElementById('appShellV4');
  const admin=document.getElementById('admin-tab'),bgh=document.getElementById('bgh-workflow-tab-v698');
  const observer=new MutationObserver(sync);
  for(const target of [shell,admin,admin?.parentElement,bgh,bgh?.parentElement])if(target)observer.observe(target,{attributes:true,attributeFilter:['class','hidden']});
  if(mobileMenu)observer.observe(mobileMenu,{childList:true});
  sync();selectRoleOptions();libraryTab.classList.add('active');signing.hidden=true;
  upload.hidden=!roles().ADMIN;
  updateUploadBatch();
})();
