// Standard Anno 1404 / Venice production, without boosts.
// In order: peasants, citizens, patricians, noblemen, nomads, envoys.
// A positive rate is the approximate number of residents one fully supplied
// finishing building can serve when that class is its only consumer.
// chain[0] is always that building. Share intermediate capacity before
// rounding within a chain. A separate chain may reuse some of its inputs.
(() => {
  const source = 'https://anno1404-rechner.de/versorgung?lang=en';
  const chainSource = 'https://anno1404-rechner.de/produktionsketten.php?lang=en';

  function need(name, rates, chain, note, threshold = 1) {
    const first = rates.findIndex(rate => rate > 0);
    // Patricians start using candlesticks when noblemen unlock them.
    const tier = name === 'Candlesticks' ? 3 : first;
    const active = pop => rates.some((rate, i) => rate && (
      (i === tier && pop[i] >= threshold) || (i > tier && pop[i] > 0)
    ));
    return {name, rates, chain, note, source, chainSource, active, tier, threshold};
  }

  const charcoal = "Charcoal burner's hut";
  const wood = "Lumberjack's hut";
  const salt = ratio => [['Saltworks', ratio], ['Salt mine', ratio], [charcoal, ratio]];
  const brass = [['Copper smelter', 3/4], ['Copper mine', 3/4], [charcoal, 1/2]];

  window.supply = [
    need('Fish', [200, 500, 909, 1250, 0, 0],
      [['Fishing lodge', 1]],
      'Use separate fishing grounds and give each lodge a road to storage.'),
    need('Cider', [340, 340, 652, 1153, 0, 0],
      [['Cider farm', 1]],
      'Allow room for orchards when you place each farm.', 60),
    need('Linen garments', [0, 476, 1052, 2500, 0, 0],
      [["Weaver's hut", 1], ['Hemp plantation', 2]],
      'Reserve two hemp plantations per weaver. Ropeyards need their own hemp.'),
    need('Spices', [0, 500, 909, 1250, 0, 0],
      [['Spice farm', 1]],
      'Grow spices in the Orient and ship them to the Occident.'),
    need('Bread', [0, 0, 727, 1025, 0, 0],
      [['Bakery', 1], ['Mill', 1], ['Crop farm', 2]],
      'Keep both grain farms supplying the mill. A brewery needs extra grain.'),
    need('Beer', [0, 0, 625, 1071, 0, 0],
      [['Monastery brewery', 1], ['Crop farm', 1], ['Monastery garden', 1]],
      'Each brewery needs both grain and herbs.', 510),
    need('Leather jerkins', [0, 0, 1428, 2500, 0, 0],
      [['Tannery', 1], ['Pig farm', 2], ...salt(1/2)],
      'A pair of tanneries shares one saltworks.', 690),
    need('Books', [0, 0, 1875, 3333, 0, 0],
      [['Printing house', 1], ['Indigo farm', 2], ['Paper mill', 1/2], [wood, 1]],
      'Two printing houses can share a river paper mill. Import indigo from the Orient.', 940),
    need('Meat', [0, 0, 0, 1136, 0, 0],
      [['Butchery', 1], ['Cattle farm', 2], ...salt(1/2)],
      'Two butcheries can share one saltworks.'),
    need('Fur coats', [0, 0, 0, 1562, 0, 0],
      [["Furrier's workshop", 1], ["Trapper's lodge", 1], ...salt(1/3)],
      'One saltworks can supply three furriers.', 950),
    need('Wine', [0, 0, 0, 1000, 0, 0],
      [['Wine press', 1], ['Vineyard', 3], ['Barrel cooperage', 1], [wood, 2/3],
        ['Iron smelter', 1/2], ['Iron mine', 1/2], [charcoal, 1/2]],
      'Each press needs barrels as well as grapes. Two cooperages can share one iron smelter.', 1500),
    need('Glasses', [0, 0, 0, 1709, 0, 0],
      [["Optician's workshop", 1], ['Quartz quarry', 3/4], ...brass],
      'Ship quartz from the Orient and reserve brass for the opticians.', 2200),
    need('Candlesticks', [0, 0, 2500, 3333, 0, 0],
      [["Redsmith's workshop", 1], ["Candlemaker's workshop", 3/2],
        ['Apiary', 3], ['Hemp plantation', 3/2], ...brass],
      'At 3,000 noblemen, patricians start using candlesticks too.', 3000),
    need('Brocade robes', [0, 0, 0, 2112, 0, 0],
      [['Silk weaving mill', 1], ['Silk plantation', 2], ['Gold smelter', 1],
        ['Gold mine', 1], [charcoal, 3/4]],
      'Bring silk and gold to the weaving mill. The estimate assumes output of 3 tons per minute.', 4000),
    need('Dates', [0, 0, 0, 0, 450, 600],
      [['Date plantation', 1]],
      'Keep the date fields on fertile ground.'),
    need('Milk', [0, 0, 0, 0, 436, 666],
      [['Goat farm', 1]],
      'Leave space around the farm for goat pastures.', 145),
    need('Carpets', [0, 0, 0, 0, 909, 1500],
      [['Carpet workshop', 1], ['Silk plantation', 1], ['Indigo farm', 1]],
      'Set aside indigo for carpets before exporting the surplus for books.', 295),
    need('Coffee', [0, 0, 0, 0, 0, 1000],
      [['Roasting house', 1], ['Coffee plantation', 2]],
      'Two plantations supply one roasting house.'),
    need('Pearl necklaces', [0, 0, 0, 0, 0, 751],
      [['Pearl workshop', 1], ["Pearl fisher's hut", 1]],
      'Reserve a coastal pearl site for the fishing hut.', 1040),
    need('Perfume', [0, 0, 0, 0, 0, 1250],
      [['Perfumery', 1], ['Rose nursery', 3]],
      'Allow space for three rose nurseries per perfumery.', 2600),
    need('Marzipan', [0, 0, 0, 0, 0, 2453],
      [["Confectioner's workshop", 1], ['Almond plantation', 2],
        ['Sugar mill', 1], ['Sugarcane plantation', 2]],
      'Mill sugarcane into sugar and bring it to the confectioner with almonds.', 4360)
  ];
})();
