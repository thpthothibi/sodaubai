(() => {
  const el = key => document.getElementById('gdtc-' + key);
  const dialog = el('dialog'), old = el('old'), target = el('new'), day = el('day');
  let context, data, saving = false;

  function fillTargets() {
    const group = data.groups.find(g => String(g.id) === old.value);
    const choices = data.targets.filter(name => !data.groups.some(g => g.lop_nhom === name));
    target.replaceChildren(new Option('Chọn nhóm mới', ''), ...choices.map(name => new Option(name, name)));
    day.min = group?.tu_ngay || '';
    day.max = group?.den_ngay || '';
    el('save').disabled = !group || !choices.length;
    el('message').textContent = !group ? 'Học sinh chưa có nhóm GDTC đang hiệu lực.' :
      !choices.length ? 'Chưa có nhóm GDTC đích khả dụng cùng khối. Kiểm tra Danh mục lớp.' : '';
  }

  document.getElementById('studentAdminBodyV704625').addEventListener('click', async event => {
    const button = event.target.closest('[data-gdtc-id]');
    if (!button || dialog.open) return;
    const request = {id:button.dataset.gdtcId, home:button.dataset.home};
    context = request;
    data = null;
    old.replaceChildren(); target.replaceChildren(); day.value = '';
    el('student').textContent = button.dataset.label + ' · Lớp chủ nhiệm ' + request.home;
    el('message').textContent = 'Đang tải nhóm GDTC…';
    el('save').disabled = true;
    dialog.showModal();
    try {
      const res = await masterRpcV696('optionsGdtc', [request]);
      if (context !== request || !dialog.open) return;
      if (!res?.success) throw Error(res?.message || 'Không tải được nhóm GDTC.');
      data = res;
      old.replaceChildren(...res.groups.map(g => new Option(g.lop_nhom, g.id)));
      day.value = res.today;
      fillTargets();
    } catch (e) {
      if (context === request) el('message').textContent = e.message || String(e);
    }
  });
  old.addEventListener('change', fillTargets);
  el('cancel').onclick = () => dialog.close();
  dialog.addEventListener('cancel', e => { if (saving) e.preventDefault(); });
  el('form').onsubmit = async event => {
    event.preventDefault();
    if (saving || !data || !target.value || !old.value) return;
    saving = true;
    for (const control of [el('save'), el('cancel'), old, target, day]) control.disabled = true;
    try {
      const res = await masterRpcV696('transferGdtc', [{...context, membership:old.value, target:target.value, day:day.value}]);
      if (!res?.success) throw Error(res?.message || 'Không chuyển được nhóm.');
      dialog.close();
      showToastV9(res.message, 'success');
      await studentAdminLoadV704625(true);
    } catch (e) {
      el('message').textContent = e.message || String(e);
    } finally {
      saving = false;
      for (const control of [el('save'), el('cancel'), old, target, day]) control.disabled = false;
    }
  };
})();
