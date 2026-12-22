import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localApp} from '../scripts/local.mjs';

test('demo checkout, Khata, tax, inventory, isolation, export and reset', async () => {
const handle = localApp();
const base = 'https://demo.invalid';
const cookies={};
async function call(path,payload,session='a',expected=200){
 const request=new Request(base+path,{method:payload?'POST':'GET',headers:{cookie:cookies[session]||'','content-type':'application/json'},body:JSON.stringify(payload)});
 const r=await handle(request);
 assert.equal(r.status,expected,path);
 const cookie=r.headers.getSetCookie().find(c=>c.startsWith('sl_demo='));
 if(cookie)cookies[session]=cookie.split(';')[0];
 return r.headers.get('content-type').includes('application/json')?r.json():r.text();
}
assert.match(await call('/'),/ShopLedger/);
assert.equal((await call('/api/products')).length,12);
assert.equal((await call('/api/orders')).length,4);
assert.equal((await call('/api/reports/gst-reconciliation')).mismatchCount,0);
assert.equal((await call('/api/customers')).customers.length,3);
assert.equal((await call('/api/reports/dashboard')).summary.totalOrders,4);
assert.ok((await call('/api/coupons')).length);
const basket={items:[{id:1,qty:7}],paymentMode:'khata',customerId:2,coupon:'SAVE10'};
const preview=await call('/api/pricing/preview',basket);
assert.equal(preview.totals.discount,150);
const sale=await call('/api/orders',basket,'a',201);
assert.equal(sale.total,2194.5);
assert.equal((await call('/api/orders?search=1005')).length,1);
assert.equal((await call('/api/products'))[0].stock,64);
assert.match(await call('/orders/1005/invoice'),/2194.50/);
assert.equal((await call('/api/orders',undefined,'b')).length,4);
assert.equal((await call('/api/customers/2/settle',{amount:'50'},'a',201)).customer.totalSettled,50);
assert.equal((await call('/api/orders/1005/cancel',{})).status,'cancelled');
assert.equal((await call('/api/products'))[0].stock,71);
assert.equal((await call('/demo-export')).orders.length,5);
await call('/demo-reset',{});
assert.equal((await call('/api/orders')).length,4);
await call('/api/admin/export',undefined,'a',404);
await call('/api/orders',{...basket,customer:'<invalid>'},'a',400);
});
