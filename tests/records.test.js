'use strict';

const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const window = {};
vm.runInNewContext(readFileSync(join(__dirname, '../dist/records.js'), 'utf8'), {
  window,
  byId: new Map([
    ['chair-curl', {name: '坐姿哑铃弯举'}],
    ['seated-scapula-stretch', {name: '侧向肩胛拉伸'}],
    ['seated-neck-stretch', {name: '双侧肩颈拉伸'}]
  ]),
  valid(day) {
    const date = new Date(day + 'T12:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
  }
});
const {exportRecords, importRecords} = window.diaryBackup;
const archived = 'lianji-v1/2024-02-29/chair-curl';
const shoulder = 'lianji-v1/2024-03-03/seated-scapula-stretch';
const neck = 'lianji-v1/2024-03-04/seated-neck-stretch';
const backup = records => JSON.stringify({format: 'fit-diary-v1', records});

class Storage {
  constructor(items = {}) { this.items = new Map(Object.entries(items)); }
  get length() { return this.items.size; }
  key(index) { return [...this.items.keys()][index] ?? null; }
  getItem(key) { return this.items.get(key) ?? null; }
  setItem(key, value) { this.items.set(key, value); }
  removeItem(key) { this.items.delete(key); }
}

test('导出只包含训练记录，归档动作、闰日和每侧秒数均可原样迁移', () => {
  const source = new Storage({[archived]: '[8,9]', [shoulder]: '[12,15]', theme: 'light'});
  const file = exportRecords(source);
  assert.deepEqual(JSON.parse(file), {format: 'fit-diary-v1', records: {[archived]: [8,9], [shoulder]: [12,15]}});
  const target = new Storage({[archived]: '[8, 9]', [neck]: '[20]'});
  assert.deepEqual({...importRecords(target, file)}, {added: 1, skipped: 1});
  assert.deepEqual({...importRecords(target, file)}, {added: 0, skipped: 2});
  assert.deepEqual(Object.fromEntries(target.items), {[archived]: '[8, 9]', [neck]: '[20]', [shoulder]: '[12,15]'});
});

test('全量校验备份版本、键名、日期、动作和每一组，失败前不写入', () => {
  const target = new Storage();
  let writes = 0;
  target.setItem = () => { writes++; };
  const badFiles = ['{', 'null', '{"format":"unknown","records":{}}', backup(null), backup([])];
  for (const key of ['other/2024-03-04/chair-curl', 'lianji-v1/2023-02-29/chair-curl',
                     'lianji-v1/2024-03-04/unknown', archived + '/more', '__proto__']) {
    badFiles.push(backup({[shoulder]: [10], [key]: [5]}));
  }
  for (const sets of [null, [], '10', [1, '2'], [0], [-1], [1.5], [1000]]) {
    badFiles.push(backup({[shoulder]: [10], [archived]: sets}));
  }
  for (const file of badFiles) assert.throws(() => importRecords(target, file), /备份|记录/);
  assert.equal(writes, 0);
});

test('同一日同一动作组数不同会拒绝整份导入，受损的本地记录也不会被覆盖', () => {
  const target = new Storage({[archived]: '[5,8]'});
  const file = backup({[shoulder]: [15], [archived]: [8,5]});
  assert.throws(() => importRecords(target, file), /2024-02-29.*坐姿哑铃弯举.*冲突/);
  assert.deepEqual(Object.fromEntries(target.items), {[archived]: '[5,8]'});
  target.setItem(archived, 'invalid');
  assert.throws(() => importRecords(target, file), /本地训练记录/);
  assert.throws(() => exportRecords(target), /本地训练记录/);
  assert.deepEqual(Object.fromEntries(target.items), {[archived]: 'invalid'});
});

test('写入中断时只撤回本次新增项，保留已存在的记录', () => {
  const target = new Storage({[archived]: '[6]', theme: 'dark'});
  target.setItem = (key, value) => {
    if (key === neck) throw new Error('quota exceeded');
    target.items.set(key, value);
  };
  const file = backup({[archived]: [6], [shoulder]: [1], [neck]: [999]});
  assert.throws(() => importRecords(target, file), /导入已取消/);
  assert.deepEqual(Object.fromEntries(target.items), {[archived]: '[6]', theme: 'dark'});
});

test('写入过程中其他页面保存的记录不会被覆盖或回滚', () => {
  const target = new Storage();
  target.setItem = (key, value) => {
    target.items.set(key, value);
    target.items.set(neck, '[13]');
  };
  assert.throws(() => importRecords(target, backup({[shoulder]: [10], [neck]: [20]})), /导入已取消/);
  assert.deepEqual(Object.fromEntries(target.items), {[neck]: '[13]'});
});
