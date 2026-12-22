module.exports = function seedDemo(dispatch, setDatabase) {
 const categories=['Staples & Grains','Oils & Spices','Dairy & Ghee','Beverages & Packaged'];
 const products=[
 ['Everyday rice','1006',320,0,'5 kg'],['Toor dal','0713',145,0,'kg'],['Poha','1104',68,0,'kg'],
 ['Sunflower oil','1512',175,1,'litre'],['Groundnut oil','1508',225,1,'litre'],['Chilli powder','0904',80,1,'200 g'],
 ['Pure ghee','0405',580,2,'litre'],['Salted butter','0405',125,2,'200 g'],
 ['Breakfast tea','0902',210,3,'500 g'],['Filter coffee','0901',260,3,'250 g'],['Fruit syrup','2106',125,3,'bottle'],['Jaggery','1701',90,0,'kg']
 ].map(([name,hsn,price,c,unit],i)=>({id:i+1,sku:'SAMPLE-'+(101+i),name,hsn,price,category:categories[c],unit,stock:i===10?0:i===7?2:80,reserved:i===0?4:0,reorderLevel:8}));
 const customers=['Sample Retailer','Demo Cafe','Practice Wholesale'].map((name,i)=>({id:i+1,name,phone:'Demo only',type:i?'Wholesale':'Retail',gstin:'',creditLimit:25000,openingBalance:i*350,totalBilled:0,totalSettled:0,balance:i*350}));
 setDatabase({products,customers,orders:[],settlements:[],auditLog:[],nextOrderId:1001,nextSettlementId:501});
 function seed(path,body){const result=dispatch('POST',new URL('https://example.invalid/api/'+path),body);if(result.status!==201)throw Error('Seed error')}
 seed('orders',{items:[{id:2,qty:2},{id:7,qty:1}],paymentMode:'cash'});
 seed('orders',{items:[{id:1,qty:2},{id:4,qty:2}],coupon:'SAVE10',customerId:1,paymentMode:'khata'});
 seed('orders',{items:[{id:9,qty:2},{id:10,qty:1}],status:'pending',paymentMode:'upi'});
 seed('orders',{items:[{id:1,qty:7}],customerId:3,paymentMode:'khata',coupon:'SAVE10'});
 seed('customers/1/settle',{amount:150,mode:'upi',note:'Demo payment'});
};
