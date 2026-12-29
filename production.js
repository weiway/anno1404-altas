// Coordinates count whole Anno tiles from the north-west corner.
// Ratio reference: https://anno1404-rechner.de/produktionsketten.php?lang=en
// Footprints: Anno Designer presets. Field counts: https://blog.nn2k.de/2010/05/01/anno-fibel-felder-platzieren/
(() => {
  const plans = [];
  function plan(id, title, stage, region, type, goods, summary, steps, build) {
    const items = [];
    const add = (kind, name, x, y, w=3, h=3) => items.push({kind,name,x,y,w,h});
    const workshop = (x,y,name,w,h) => add('workshop',name,x,y,w,h);
    const market = (x,y) => add('market',region==='Orient'?'Oriental market building':'Market building',x,y,4,4);
    const noria = (x,y) => add('noria','Small noria',x,y);
    const road = (x,y,w,h=1) => add('road','Road',x,y,w,h);
    const river = (x,y,w) => add('water','River',x,y,w,2);

    // Every module faces the main road. Reflect all footprints together for the opposite bank.
    function farm(x,y,crop,reverse=false) {
      const [name,field,template] = farms[crop];
      const [fx,fy,depth,fields] = templates[template];
      const row = (dy,h) => y+(reverse ? depth-dy-h : dy);
      const px=x+fx, py=row(fy,3);
      add('farm',name,px,py);
      for (const [dx,dy,w,h] of fields) {
        items.push({kind:'field',name:field,crop,parent:px+','+py,x:x+dx,y:row(dy,h),w,h});
      }
      const spur=depth-fy-3;
      if (spur) road(px+1,row(fy+3,spur),1,spur);
    }

    build({farm,road,add,market,workshop,noria,river});
    const w=Math.max(...items.map(t=>t.x+t.w)), h=Math.max(...items.map(t=>t.y+t.h));
    plans.push({id,title,stage,region,type,goods,summary,steps,w,h,items});
  }
  const farms = {
    cider:['Cider farm','Apple orchard','four'],
    hemp:['Hemp plantation','Hemp field','four'],
    spice:['Spice farm','Spice field','four'],
    wheat:['Crop farm','Wheat field','grain'],
    herbs:['Monastery garden','Herb bed','garden'],
    date:['Date plantation','Date grove','five'],
    goat:['Goat farm','Goat pasture','grain'],
    indigo:['Indigo farm','Indigo field','five'],
    silk:['Silk plantation','Mulberry grove','five'],
    coffee:['Coffee plantation','Coffee field','five'],
    sugarcane:['Sugarcane plantation','Sugarcane field','five'],
    grape:['Vineyard','Grape vines','five'],
    rose:['Rose nursery','Rose bed','six'],
    pig:['Pig farm','Pig pasture','pig'],
    cattle:['Cattle farm','Cattle pasture','cattle']
  };
  const pastures=[[1,0,4,4],[6,0,4,4],[0,4,4,4],[7,4,4,4]];
  const templates = {
    // farmhouse x, farmhouse y, module depth, individual field footprints
    four:[3,3,7,[[0,0,4,3],[5,0,4,3],[0,3,3,4],[6,3,3,4]]],
    five:[3,4,8,[[0,0,3,4],[3,0,3,4],[6,0,3,4],[0,4,3,4],[6,4,3,4]]],
    six:[4,3,9,[[1,0,4,3],[6,0,4,3],[0,3,4,3],[7,3,4,3],[0,6,4,3],[7,6,4,3]]],
    grain:[4,4,8,[[0,0,4,4],[4,0,4,4],[0,4,4,4]]],
    garden:[3,4,7,[[0,0,3,2],[3,0,3,2],[6,0,3,2],[0,2,3,2],[3,2,3,2],[6,2,3,2],[1,4,2,3],[6,4,2,3]]],
    pig:[4,4,8,pastures],
    cattle:[4,4,12,[...pastures,[0,8,4,4]]]
  };

  plan('cider','Cider Orchards','Early','Occident','Farming',['Cider'],
    'Four orchards share one collection road. A single farm can supply about 340 peasants or citizens.', [
      'Choose an island with cider fertility. Set the market beside the central road.',
      'Start with one farm and place its four fields by hand. Rotate the two fields that flank the farmhouse.',
      'Mirror the farm across the road as demand grows. All four can supply about 1,360 peasants or citizens.'
    ],({farm,market,road})=>{
      farm(0,0,'cider'); farm(13,0,'cider');
      farm(0,8,'cider',true); farm(13,8,'cider',true);
      market(9,3); road(0,7,22);
    });

  plan('linen','Linen Garments','Early','Occident','Production',['Linen garments'],
    'Two hemp plantations keep one weaver supplied for roughly 476 citizens.', [
      'Find hemp fertility and run a road along the market building.',
      'Place a plantation on each side of the road. Give each four fields and connect the short side paths.',
      'Build the weaver opposite the market. Grow separate hemp for ropes so both chains can run at full speed.'
    ],({farm,road,market,workshop})=>{
      farm(0,0,'hemp'); farm(0,8,'hemp',true);
      market(9,3); workshop(9,8,"Weaver's hut"); road(0,7,13);
    });

  plan('ropes','Ropeyard','Early','Occident','Production',['Ropes'],
    'One dedicated hemp plantation feeds one ropeyard for shipbuilding.', [
      'Place the market and ropeyard side by side on a hemp island.',
      'Plant four hemp fields across the road. Leave a one-tile path to the farmhouse.',
      'Keep ropes in island storage for your shipyard, or ship them to the island where you build vessels.'
    ],({farm,road,market,workshop})=>{
      farm(0,0,'hemp'); road(0,7,9); market(0,8); workshop(5,8,'Ropeyard',4,3);
    });

  plan('tools','Toolmakers’ Yard','Early','Occident','Production',['Tools'],
    'One iron smelter feeds two toolmakers. Ore and coal arrive from outside this block.', [
      'Connect one iron mine at a deposit and one charcoal burner in a separate woodland to island storage.',
      'Set the smelter next to the market. Let iron accumulate before starting the two workshops across the road.',
      'Reserve this iron for tools. Add another smelter or import iron when you begin making weapons or barrels.'
    ],({road,market,workshop})=>{
      workshop(0,0,"Toolmaker's workshop"); workshop(4,0,"Toolmaker's workshop");
      road(0,3,7); market(0,4); workshop(4,4,'Iron smelter');
    });

  plan('spices','Spice Farms','Early','Orient','Farming',['Spices'],
    'Two irrigated farms grow spices for about 1,000 citizens in the Occident.', [
      'Settle an Oriental island with spice fertility. Place the noria first and check that all eight fields are green.',
      'Start one four-field farm for the first 500 citizens. Mirror it across the road for the next 500.',
      'Load spices at the Oriental warehouse and unload at your main settlement. Refill the noria before it runs dry.'
    ],({farm,road,market,noria})=>{
      farm(0,0,'spice'); farm(0,8,'spice',true);
      market(9,3); noria(9,8); road(0,7,13);
    });

  plan('bread','Bread & Grain','Mid','Occident','Production',['Bread'],
    'Two crop farms, one mill and one bakery supply about 727 patricians.', [
      'Choose wheat fertility and place two crop farms along the road. Give each farm three 4 × 4 fields.',
      'Put the mill across from the farms and the bakery beside it. The mill takes grain and the bakery takes flour.',
      'Check for flour in storage before adding a second bakery. Each extra chain needs two more farms and another mill.'
    ],({farm,road,market,add,workshop})=>{
      farm(0,0,'wheat'); farm(8,0,'wheat'); road(0,8,16);
      add('mill','Mill',6,9); workshop(9,9,'Bakery'); market(2,9);
    });

  plan('beer','Monastery Brewery','Mid','Occident','Production',['Beer'],
    'One crop farm and one monastery garden supply a brewery for about 625 patricians.', [
      'Check wheat and herb fertility. If your island lacks either, grow that crop elsewhere and deliver it by ship.',
      'Place the garden’s eight herb beds manually. Rotate the two beds on either side of the garden building.',
      'Build the brewery between the two suppliers across the road. Keep this grain separate from bread production.'
    ],({farm,road,market,workshop})=>{
      farm(0,0,'wheat'); farm(8,1,'herbs'); road(0,8,17);
      market(4,9); workshop(8,9,'Monastery brewery');
    });

  plan('books','Riverside Printing','Mid','Occident','Production',['Books'],
    'One river paper mill supplies two printing houses for about 3,750 patricians.', [
      'Find an available river building site. Fit the mill to the actual bank, then align the road and market on the inland side.',
      'Reserve two lumberjack’s huts in nearby woodland for paper. Bring indigo from four dedicated farms in the Orient.',
      'Add one printing house at a time. Two indigo farms and half the mill’s paper output support each press.'
    ],({road,market,river,workshop})=>{
      river(0,0,9); workshop(0,2,'Paper mill',5,3); market(5,2);
      road(0,6,9); road(2,5,1); workshop(1,7,'Printing house'); workshop(5,7,'Printing house');
    });

  plan('carpets','Carpet Weaving','Mid','Orient','Production',['Carpets'],
    'One silk plantation and one indigo farm supply a carpet workshop for about 909 nomads.', [
      'Find an island with silk and indigo fertility, or import the missing crop and omit its farm.',
      'Place the noria near the middle of the road and check the irrigated area. Each plantation needs five fields.',
      'Give the workshop first access to both goods. Plant extra indigo for books and extra silk for brocade.'
    ],({farm,road,market,noria,workshop})=>{
      farm(0,0,'silk'); farm(9,0,'indigo'); road(0,8,18);
      market(4,9); noria(8,9); workshop(11,9,'Carpet workshop');
    });

  plan('dates','Dates & Goat Milk','Mid','Orient','Farming',['Dates','Milk'],
    'One date plantation and one goat farm meet both food needs for about 436 nomads.', [
      'Check date fertility and place the noria so the grove and pastures fall on green land.',
      'Start with five date fields. Add the goat farm and three 4 × 4 pastures as milk demand appears.',
      'Scale the farms separately. One plantation supplies about 450 nomads with dates and one goat farm supplies about 436 with milk.'
    ],({farm,road,market,noria})=>{
      farm(0,0,'date'); farm(9,0,'goat'); road(0,8,17);
      noria(7,9); market(10,9);
    });

  plan('leather','Riverside Tannery','Mid','Occident','Production',['Leather jerkins'],
    'Two pig farms supply one tannery for about 1,428 patricians. Bring salt from another district.', [
      'Claim a river site for the tannery first. Adjust the road to the bank and place the market beside it.',
      'Lay out two pig farms with four pastures apiece on the opposite side of the road.',
      'Supply salt from one salt mine, one charcoal burner and one saltworks. This salt chain can support a second tannery.'
    ],({farm,road,market,river,workshop})=>{
      farm(0,0,'pig'); farm(11,0,'pig'); road(0,8,22);
      market(5,9); road(11,9,1); workshop(9,10,'Tannery',5,3); river(0,13,22);
    });

  plan('coffee','Coffee Roastery','Late','Orient','Production',['Coffee'],
    'Ten coffee fields and a roasting house serve about 1,000 envoys.', [
      'Select an island with coffee fertility. Place the noria and check irrigation at the far corners of both plantations.',
      'Give each plantation five fields and a short path to the main road.',
      'Build one roasting house for both plantations. If your envoys live elsewhere, ship the roasted coffee to them.'
    ],({farm,road,market,noria,workshop})=>{
      farm(0,0,'coffee'); farm(9,0,'coffee'); road(0,8,18);
      workshop(4,9,'Roasting house'); noria(7,9); market(10,9);
    });

  plan('wine','Vineyards & Wine Press','Late','Occident','Production',['Wine'],
    'Three vineyards and one cooperage keep a wine press supplied for about 1,000 noblemen.', [
      'Find grape fertility. Place two vineyards above the road and a third below it, with five fields each.',
      'Position the press in the gap beside the third vineyard. Extend the side road to the barrel cooperage.',
      'Deliver wood and iron for barrels. An entire iron smelter can supply two cooperages, and two lumberjacks can supply three.'
    ],({farm,road,market,workshop})=>{
      farm(0,0,'grape'); farm(9,0,'grape'); farm(0,9,'grape',true);
      road(0,8,18); road(13,9,1,5); market(14,9);
      workshop(9,9,'Wine press'); workshop(10,12,'Barrel cooperage');
    });

  plan('brocade','Brocade Weavers','Late','Occident','Production',['Brocade robes'],
    'Two gold smelters and two silk weaving mills turn imported silk into robes for the nobility.', [
      'Reserve four silk plantations in the Orient, two per weaving mill. Deliver silk to this island by trade route.',
      'Connect two gold mines and enough coal for two gold smelters. Two dedicated charcoal burners provide a margin.',
      'Run one smelter and one mill first. Start the second pair when silk and gold ore arrive reliably.'
    ],({market,road,workshop})=>{
      market(3,0); road(0,4,10);
      for (const x of [0,7]) {
        workshop(x,1,'Gold smelter'); workshop(x,5,'Silk weaving mill');
      }
    });

  plan('perfume','Rose Gardens','Late','Orient','Production',['Perfume'],
    'Three rose nurseries supply one perfumery for about 1,250 envoys.', [
      'Check rose fertility and set the large noria at the end of the road. Verify irrigation at each corner.',
      'Build two nurseries above the road and a third below. Set six rose beds manually around each nursery.',
      'Place the perfumery beside the market. Refill the noria regularly to keep all eighteen beds productive.'
    ],({farm,road,market,add,workshop})=>{
      farm(0,0,'rose'); farm(11,0,'rose'); farm(0,10,'rose',true);
      road(0,9,22); workshop(11,10,'Perfumery'); market(14,10);
      add('noria','Large noria',18,10,4,6);
    });

  plan('meat','Cattle & Butchery','Late','Occident','Production',['Meat'],
    'Two cattle farms and a butchery supply meat for about 1,136 noblemen when salt is available.', [
      'Reserve two groups of five 4 × 4 pastures. Keep a straight lane from each farmhouse to the market road.',
      'Build the butchery across the road between the farms. Deliver salt from a separate mining district.',
      'One salt mine, one charcoal burner and one saltworks can supply two butcheries. Add two more cattle farms for the second.'
    ],({farm,road,market,workshop})=>{
      farm(0,0,'cattle'); farm(11,0,'cattle'); road(0,12,22);
      market(5,13); workshop(9,13,'Butchery');
    });

  plan('glasses','Opticians’ Quarter','Late','Occident','Production',['Glasses'],
    'Three copper smelters produce the brass for four opticians, enough for about 6,836 noblemen.', [
      'Send quartz from three quarries in the Orient. Reserve three copper mines and two charcoal burners for the smelters.',
      'Set the market between the smelters and place the opticians across the road. Check both quartz and brass stocks.',
      'Start with one optician for about 1,709 noblemen. Add the others as demand rises and keep brass for candlesticks separate.'
    ],({market,road,workshop})=>{
      market(6,0); road(0,4,13);
      for (const x of [0,3,10]) workshop(x,1,'Copper smelter');
      for (const x of [0,3,7,10]) workshop(x,5,"Optician's workshop");
    });

  plan('candlesticks','Candlemakers & Redsmiths','Late','Occident','Production',['Candlesticks'],
    'Three candlemakers feed two redsmiths. Bring beeswax, hemp and brass from other districts.', [
      'Reserve six apiaries and three hemp plantations. Each candlemaker needs the output of two apiaries and one plantation.',
      'Place the redsmiths beside the market and the candlemakers across the road. Supply brass from two copper smelters.',
      'Duplicate the block for a larger city. Three smelters, three copper mines and two charcoal burners can supply both blocks.'
    ],({market,road,workshop})=>{
      market(3,0); road(0,4,10);
      for (const x of [0,7]) workshop(x,1,"Redsmith's workshop");
      for (const x of [0,3,6]) workshop(x,5,"Candlemaker's workshop");
    });

  plan('pearls','Pearl Fishery','Late','Orient','Production',['Pearl necklaces'],
    'One pearl fisher and one workshop supply necklaces for about 751 envoys.', [
      'Find a valid pearl site on the Oriental coast. Place the hut there first and adjust the road to the shore.',
      'Connect the hut’s landward side to the market and pearl workshop. The water strip marks the direction of the sea.',
      'If your envoys live on another island, ship the finished necklaces. A second workshop needs its own pearl supply.'
    ],({market,road,workshop,add})=>{
      market(0,0); workshop(4,1,'Pearl workshop'); road(0,4,7);
      add('fish',"Pearl fisher's hut",2,5,3,4); add('water','Pearl grounds',0,9,7,3);
    });

  plan('marzipan','Marzipan & Sugar','Late','Orient','Production',['Marzipan'],
    'Two sugarcane plantations feed one river mill. Deliver almonds from two plantations to serve about 2,453 envoys.', [
      'Find a river site on a sugarcane island. Place the mill first, then adjust the inland road to the riverbank.',
      'Place the noria near the middle of the road. Check irrigation and plant five fields for each sugarcane plantation.',
      'Supply almonds from two plantations outside this block. Build the confectioner by the market to combine almonds and sugar.'
    ],({farm,road,market,noria,workshop,river})=>{
      farm(0,0,'sugarcane'); farm(9,0,'sugarcane'); road(0,8,18);
      market(0,9); workshop(4,9,"Confectioner's workshop"); noria(7,9);
      workshop(10,9,'Sugar mill',5,3); river(7,12,11);
    });

  plan('fur','Riverside Furrier','Late','Occident','Production',['Fur coats'],
    'One furrier turns pelts and salt into coats for about 1,562 noblemen.', [
      'Claim a river slot for the furrier. Run the road along its inland side and adapt the block to the bank.',
      'Build one trapper’s lodge at a bear cave elsewhere. Connect it to storage or ship the furs to this island.',
      'Supply the saltworks from a salt mine and a charcoal burner. Share its output with up to two more furriers at separate river sites.'
    ],({market,road,workshop,river})=>{
      market(0,0); workshop(4,1,'Saltworks'); road(0,4,7);
      workshop(1,5,"Furrier's workshop",5,3); river(0,8,7);
    });

  window.production=plans;
})();
