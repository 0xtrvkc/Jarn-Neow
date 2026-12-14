// Thai trader questions (wording checked by a Thai speaker): each phrasing reaches the right topic,
// "lost everything" asks how the person is before any numbers, and "can't withdraw" asks which kind first.
const { test, expect } = require('@playwright/test');
const { watchErrors } = require('./helpers');

const CASES=[
['เทรดเสียหมดตัวในคืนเดียว จะผ่านช่วงเวลานี้ไปยังไง','card:wipe'],
['พอร์ตแตก หมดตัวเลย','card:wipe'],
['พอร์ตแตกรอบที่ 3','f:blow'],
['พอร์ตบึ้ม','f:blow'],
['โบรกบอกให้เทรดเพิ่มก่อน ถึงจะถอนได้','card:scammed'],
['แอดมินบอกให้เทรดเพิ่มก่อนถอน','card:scammed'],
['ถอนเงินไม่ได้ รอมา 3 วันแล้ว','card:wd'],
['ต้องจ่ายภาษี 6% ก่อนถึงจะถอนได้','card:scammed'],
['มีคนทักมาบอกว่าช่วยตามเงินคืนได้','card:recov'],
['บัญชีธนาคารโดนอายัด หลังถอนเงินจากโบรก','card:freeze'],
['เงินหมุนในบัญชี','card:freeze'],
['exness โดนแฮ็ก มีคนถอนเงินออก','card:hacked'],
['เทรด forex ผิดกฎหมายไหม','card:legal'],
['กำไรจาก forex ต้องเสียภาษีไหม','card:tax'],
['ทุนน้อยเทรดทองได้ไหม','card:cent'],
['บัญชีเซ็นต์ดีกว่าบัญชีปกติไหม','card:cent'],
['โดนมาร์จิ้นคอล ต้องเติมเงินไหม','card:mcall'],
['ยอดติดลบ ต้องจ่ายคืนโบรกไหม','card:neg'],
['เปิดไม้ sell ค้ำไว้ รอแก้ไม้','card:lock'],
['ถือ buy ทองติดดอย รอกลับมาได้ไหม','card:stuck'],
['ซื้อทองแท่งเก็บ กับเทรดทองออนไลน์ ต่างกันยังไง','card:bargold'],
['คอร์สเทรดราคา 2 หมื่น คุ้มไหม','card:course'],
['มีคนรับเทรดให้ ปันผลเดือนละ 10%','card:scam'],
['ก๊อปปีเทรดปลอดภัยไหม','card:sigs'],
['is copy trading safe','card:sigs'],
['อยากลาออกมาเทรดเต็มเวลา','card:fulltime'],
['เจอคนใน tiktok ชวนเทรดทองผ่านแอป','card:online'],
['ได้นิดเดียว แต่เสียทีเยอะ','card:rr'],
['เทรดต่อจะได้ทุนคืนไหม','card:chase'],
['กดบัตรมาเทรด','card:debt'],
['ยืมเงินแม่มาเทรด หมดแล้ว','card:debt'],
['ไม่กล้าบอกพ่อแม่','card:stress'],
['EA ทบไม้','card:mart'],
['หัวร้อนเปิดลอตใหญ่','card:disc'],
['can\'t withdraw my money','card:wd'],
['I lost everything','card:wipe'],
];

async function fresh(page, lang = 'th') {
  await page.addInitScript(() => { try { localStorage.setItem('jn_anim', '0'); localStorage.setItem('jn_tour', '1'); } catch (e) {} });
  await page.goto(`/#l=${lang}`);
  await page.waitForFunction(() => window.JNChat && JNChat.state() === 'full');
}

test('each Thai trader question reaches its topic', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'routing is the same on every screen');
  await fresh(page);
  const miss = [];
  for (const [q, want] of CASES) {
    const top = await page.evaluate(q => (JNChat.score(q)[0] || {}).id, q);
    if (top !== want) miss.push(`${q} → ${top} (want ${want})`);
  }
  expect(miss).toEqual([]);
});

test('lost everything: a check-in first, then can\'t withdraw asks which kind', async ({ page }) => {
  const e = watchErrors(page);
  await fresh(page);
  const say = async t => { await page.fill('#cx-q', t); await page.press('#cx-q', 'Enter'); };
  const last = () => page.locator('#cx-log .cx-bot').last();
  await say('เทรดเสียหมดตัวในคืนเดียว');
  await expect(page.locator('#cx-log')).toContainText('ตอนนี้เจ้าเป็นยังไงบ้าง');
  await expect(page.locator('#cx-log')).toContainText('1323');
  await say('ถอนเงินไม่ได้ รอมา 3 วันแล้ว');
  await expect(last()).toContainText('เทรดเพิ่มก่อนถึงจะถอนได้ใช่ไหม');
  await page.locator('#cx-ch .cx-chip', { hasText: 'เขาให้จ่ายหรือเทรดเพิ่มก่อน' }).click();
  await expect(page.locator('#cx-log')).toContainText('1441');
  await say('ลุกจากเตียงไม่ได้เลย');
  await expect(page.locator('#cx-log')).toContainText('1323');
  e.check();
});
