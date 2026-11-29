/* Share the existing authenticated admin editors with the assignment tab. */
(() => {
  const byId = id => document.getElementById(id);
  const tab = byId('assignment-tab');
  const source = byId('master-assignments-v696');
  const target = byId('assignment-form');
  const editor = byId('classDirectEditorV70466');
  const marker = document.createComment('class editor');
  editor.before(marker);

  const roster = byId('student-roster-editor');
  const rosterMarker = document.createComment('student roster');
  roster.before(rosterMarker);
  document.body.append(byId('modalAdminStudentV704625'), byId('modalAdminStudentTransferV704626'));
  const management = byId('assignment-class-management');
  management.addEventListener('toggle', () => {
    if (management.open && tab.classList.contains('active')) studentAdminInitV704625(true);
  });

  // Keep a single form instance, including any selections made before switching tabs.
  tab.addEventListener('show.bs.tab', () => {
    target.append(...source.childNodes);
    byId('assignment-roster').append(roster);
    byId('assignment-class-editor').append(editor);
  });
  tab.addEventListener('hide.bs.tab', () => {
    source.append(...target.childNodes);
    marker.after(editor);
    rosterMarker.after(roster);
  });
  tab.addEventListener('shown.bs.tab', async () => {
    if (!masterAuthV696()) return;
    await taiDuLieuGocAdminV696(true);
    if (tab.classList.contains('active')) await taoSheetLopV23Ui();
    if (tab.classList.contains('active') && management.open) await studentAdminInitV704625();
  });

  const select = byId('classDirectExistingV70466');
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn btn-outline-danger';
  remove.textContent = 'Xóa khỏi danh mục đang dùng';
  byId('classDirectStatusTextV70466').before(remove);
  remove.addEventListener('click', async () => {
    const auth = masterAuthV696();
    if (!auth) return;
    const row = classRowsForDirectEditorV70466().find(item => item.lop === select.value);
    if (!row) return showToastV9('Chọn lớp hiện có để xóa.', 'warning');
    if (!await confirmV13('Chuyển lớp ' + row.lop + ' sang trạng thái Ngừng? Các phân công cũ và tiết đã ghi được giữ lại.', { title: 'Xóa lớp khỏi danh mục đang dùng', confirmText: 'Ngừng dùng lớp' })) return;
    const type = row.nhomSo || row.nhom_so || ({ CHUYEN_DE: 'Chuyên đề', GDTC: 'GDTC', LOP_CHINH: 'Lớp chính' })[row.type];
    const saved = [row.khoi, row.lop, type, row.monKhbd || row.subject || '', 'Ngừng', row.thuTu ?? row.thu_tu ?? row.order ?? 999];
    try {
      remove.disabled = true;
      setBusyV13(true, 'Đang cập nhật lớp...');
      const result = await callSodbEdgeRpcV67('capNhatDanhSachLopV701', [[saved], 'UPSERT', auth]);
      if (!result?.success) throw new Error(result?.message || 'Không cập nhật được lớp.');
      applyClassCatalogV23(result);
      clearClassDirectEditorV70466();
      masterLoadedV696 = false;
      await taiDuLieuGocAdminV696(true);
      await taiQuanHeLopNhomV7031(true);
      showToastV9('Đã ngừng dùng lớp ' + row.lop + '.', 'success');
    } catch (error) {
      alertV13(error.message || String(error));
    } finally {
      remove.disabled = false;
      setBusyV13(false);
    }
  });
})();
