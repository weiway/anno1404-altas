// The roads bound six-tile strips. Every house faces one of the long roads.
(() => {
  const cities = [];
  function town(id,title,stage,region,cols,core,description,services,steps) {
    const items = [], w = cols*3+2;
    const gap = core.reduce((n,a)=>Math.max(n, a[4]+a[2]),0);
    const middle = core.reduce((n,a)=>Math.max(n,a[5]+a[3]),0);
    const h = middle+16;
    const side = (w-2-gap)/2;
    const put = (name,kind,w,h,x,y) => items.push({name,kind,w,h,x,y});
    const road = (x,y,w,h) => put('Road','road',w,h,x,y);
    const home = (x,y) => put(region==='Orient'?'Oriental house':'Occidental house','house',3,3,x,y);
    for (const y of [0,7,h-8,h-1]) road(0,y,w,1);
    for (const x of [0,w-1]) for (const y of [1,8,h-7]) road(x,y,1,y===8?middle:6);
    for(let x=1;x<w-1;x+=3){
      for(const y of [1,4,h-7,h-4]) home(x,y);
      if(x<=side || x>=side+gap+1) {
        home(x,8);
        home(x,h-11);
        if(middle===11) home(x,12);
      }
    }
    if(middle>6) for(const x of [1,w-1-side]){
      road(x,11,side,1);
      if(middle===11) road(x,15,side,1);
      if(middle===10) road(x,14,side,1);
    }
    for (const [name,kind,width,height,dx,dy] of core) put(name,kind,width,height,side+1+dx,8+dy);
    const houses = items.filter(i=>i.kind==='house').length;
    cities.push({id,title,stage,region,type:'Residential',goods:[],houses,summary:description,steps,items,w,h,services});
  }
  town('starter','Starter Town','Early','Occident',8,[
    ['Marketplace','square',6,5,0,0],['Chapel','chapel',3,5,6,0],
    ["Carpenter’s house",'workshop',3,3,9,0],['Garden reserve','garden',3,3,9,3]
  ],'A 40-house starter block for up to 320 peasants. One marketplace and a chapel anchor the two central streets.','Peasants, citizens, fish, cider, first settlement',[
    'Mark out a 26 × 22 block. Build the two middle roads seven tiles apart, then connect their ends.',
    'Place the marketplace and the rotated chapel on the north side of the central strip. Connect your main road to the warehouse.',
    'Fill the double rows with 3 × 3 houses. Leave the carpenter’s plot empty until it unlocks.',
    'At 320 peasants, plan for two fishing lodges and one cider farm. Recalculate supplies as the houses advance.'
  ]);
  town('patrician','Patrician Quarter','Mid','Occident',10,[
    ['Church','church',8,6,0,0],['Marketplace','square',6,5,8,0],
    ['Tavern','tavern',4,3,14,0],['Fire station','fire',4,3,14,3]
  ],'A 48-house neighborhood with a church, tavern and fire station on one central block.','Citizens, Patricians, church, tavern',[
    'Start with the long market road. Reserve the eight tiles immediately west of the marketplace for the church.',
    'Face the tavern north and the fire station south. Link all four streets at both ends so service carts can reach each row.',
    'Fill the inner houses first. Check the tavern overlay at the west corners and extend service from the next district if needed.',
    'Keep grain for bread separate from grain for beer. Add book imports as your patrician population grows.'
  ]);
  town('nomads','Nomad Settlement','Early','Orient',6,[
    ['Bazaar','square',6,5,0,0],['Mosque','mosque',6,6,6,0]
  ],'A compact bazaar with 28 house plots and a permanent site for a mosque.','Nomads, spices, dates, milk',[
    'Connect the bazaar to your Oriental warehouse. Keep its eastern side free for a 6 × 6 mosque.',
    'Place houses in pairs facing the four long streets. Add the mosque when it becomes available.',
    'Use irrigated land outside this block for dates and goat farms. Reserve a ship for the return trip with spices.'
  ]);
  town('envoys','Envoy District','Mid','Orient',10,[
    ['Bath house','bath',5,4,0,0],['Bazaar','square',6,5,5,0],['Mosque','mosque',6,6,11,0],
    ['Palm garden','garden',1,6,17,0]
  ],'A wider bazaar district for 48 homes with dedicated faith and bath facilities.','Nomads, envoys, bathhouse, mosque',[
    'Lay out the bazaar, leaving five columns for the bath house on the west and six for the mosque on the east.',
    'Use the south road to reach the lower houses. The two spare tiles below the bath house can stay open.',
    'Upgrade in stages. Check dates, milk, carpets and coffee before advancing additional homes.'
  ]);
  town('cathedral','Imperial Cathedral','Late','Occident',12,[
    ['Imperial Cathedral','cathedral',18,11,0,0]
  ],'Reserve an 18 × 11 construction site now and fit 66 residences around the completed cathedral.','Noblemen, nobles, monument, endgame',[
    'Mark the 18 × 11 footprint before building permanent housing. Keep the adjacent long streets connected to your construction supply route.',
    'Use temporary markets and services during construction. This plan shows the completed monument and is one district of a larger city.',
    'Build three rows on each flank and two double rows along the long sides. Check the finished monument’s coverage before retiring older services.',
    'Keep nearby fire, repair and health services. The cathedral does not replace emergency response.'
  ]);
  town('sultan','Sultan’s Mosque','Late','Orient',11,[
    ['Sultan’s Mosque','sultan',15,10,0,0]
  ],'A 15 × 10 mosque site with courtyard wings and 56 house plots for an established Oriental capital.','Envoys, monument, endgame, Sultan',[
    'Keep a 15 × 10 rectangle clear along the central road. Maintain the bazaar and other services elsewhere while building.',
    'Supply the construction site from a nearby storage hub and avoid routing all imports through the residential streets.',
    'Once the mosque is complete, verify house coverage, then reclaim redundant services. The open strips on the flanks can hold gardens.'
  ]);
  cities.push({
    id:'fish', title:'Fishing Harbor', stage:'Early',region:'Occident',type:'Production',goods:['Fish'],w:22,h:12,
    summary:'A coastal supply line for up to 400 peasants. The shoreline is illustrative and must follow your island.',
    items:[
      {kind:'market',name:'Market building',x:9,y:0,w:4,h:4},
      {kind:'road',name:'Road',x:0,y:4,w:22,h:1},
      {kind:'fish',name:'Fishing lodge',x:0,y:5,w:3,h:4},
      {kind:'fish',name:'Fishing lodge',x:19,y:5,w:3,h:4},
      {kind:'water',name:'Fishing grounds',x:0,y:9,w:22,h:3}
    ],
    steps:['Find two valid stretches of coast, then use the placement preview to keep their fishing grounds separate. Shift the lodges to follow the shore.',
      'Connect the landward side of each lodge to the same market road. The water strip marks the sea direction, not the required fishing radius.',
      'Check that both lodges run at full productivity. Two cover 320 starter peasants with room for 80 more.']
  });
  window.cities=cities;
})();
