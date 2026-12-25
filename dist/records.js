(() => {
  'use strict';

  const format = 'fit-diary-v1';
  const recordPrefix = 'lianji-v1/';

  function parse(text, message) {
    try { return JSON.parse(text); }
    catch { throw new Error(message); }
  }

  function validate(key, sets) {
    const parts = key.split('/');
    const [, day, id] = parts;
    if (!key.startsWith(recordPrefix) || parts.length !== 3 || !valid(day)) {
      throw new Error('训练记录的日期或键名无效。');
    }
    if (!byId.has(id)) throw new Error('记录中有当前版本不支持的动作，请先更新打卡啦。');
    if (!Array.isArray(sets) || !sets.length || !sets.every(n => Number.isInteger(n) && n >= 1 && n <= 999)) {
      throw new Error('训练记录至少需要一组，每组应为 1 至 999 的整数。');
    }
    return day + ' 的' + byId.get(id).name;
  }

  function exportRecords(storage) {
    const records = {};
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(recordPrefix)) continue;
      const sets = parse(storage.getItem(key), '本地训练记录格式异常，无法导出。');
      validate(key, sets);
      records[key] = sets;
    }
    return JSON.stringify({format, records});
  }

  function importRecords(storage, text) {
    const backup = parse(text, '无法读取备份，请选择打卡啦导出的 JSON 文件。');
    const records = backup?.records;
    if (backup?.format !== format || !records || typeof records !== 'object' || Array.isArray(records)) {
      throw new Error('备份文件格式或版本不受支持。');
    }

    const pending = [];
    let skipped = 0;
    for (const [key, sets] of Object.entries(records)) {
      const label = validate(key, sets);
      const value = JSON.stringify(sets);
      const current = storage.getItem(key);
      if (current === null) {
        pending.push([key, value]);
      } else {
        const saved = parse(current, '本地训练记录格式异常，已取消导入。');
        if (JSON.stringify(saved) !== value) throw new Error(label + '与本地记录冲突，已取消导入。');
        skipped++;
      }
    }

    // Web Storage has no transactions. Only undo entries written by this import.
    const written = [];
    try {
      for (const [key, value] of pending) {
        if (storage.getItem(key) !== null) throw new Error();
        storage.setItem(key, value);
        written.push([key, value]);
      }
    } catch {
      let incomplete = false;
      for (const [key, value] of written) {
        try {
          if (storage.getItem(key) === value) storage.removeItem(key);
        } catch { incomplete = true; }
      }
      if (incomplete) throw new Error('导入失败，部分新增记录无法撤回，请检查训练日历。');
      throw new Error('导入已取消，请检查剩余空间或关闭其他训练页面后重试。');
    }
    return {added: written.length, skipped};
  }

  window.diaryBackup = {exportRecords, importRecords};
})();
