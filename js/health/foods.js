// Ingredients, everyday foods and recipes. Nutrition is rough (per 100 g, close to the
// Japanese food tables) and prices are guesses, so screens always say "about".

// id: [name, Japanese name, kcal, protein g, counts as vegetable/fruit, yen, shop section, one piece in g, piece name]
const I = {
  rice: ['Cooked rice', 'ご飯', 156, 2.5, 0, 20, 'home'],
  udon: ['Frozen udon', '冷凍うどん', 95, 2.6, 0, 25, 'dry', 200, 'pack'],
  pasta: ['Pasta', 'パスタ', 347, 12.9, 0, 35, 'dry'],
  yakisoba: ['Yakisoba noodles', '焼きそば麺', 184, 4.9, 0, 22, 'dry', 150, 'pack'],
  bread: ['Bread', '食パン', 248, 8.9, 0, 25, 'dry', 60, 'slice'],
  oats: ['Oatmeal', 'オートミール', 350, 13.7, 0, 50, 'dry'],
  roux: ['Curry roux', 'カレールウ', 474, 6.5, 0, 90, 'dry', 20, 'block'],
  tomatocan: ['Canned tomatoes', 'トマト缶', 21, 0.9, 1, 28, 'dry', 400, 'can'],
  coconut: ['Coconut milk', 'ココナッツミルク', 157, 1.9, 0, 50, 'dry', 400, 'can'],
  tuna: ['Canned tuna', 'ツナ缶', 265, 17.7, 0, 160, 'dry', 70, 'can'],
  sabacan: ['Canned mackerel', 'さば水煮缶', 174, 20.9, 0, 110, 'dry', 190, 'can'],
  egg: ['Eggs', '卵', 142, 12.2, 0, 50, 'meat', 50, 'egg'],
  thigh: ['Chicken thigh', '鶏もも肉', 190, 16.6, 0, 100, 'meat'],
  breast: ['Chicken breast', '鶏むね肉', 133, 21.3, 0, 75, 'meat'],
  chickenmince: ['Minced chicken', '鶏ひき肉', 171, 17.5, 0, 90, 'meat'],
  pork: ['Thin-sliced pork', '豚こま切れ肉', 216, 18, 0, 130, 'meat'],
  porkmince: ['Minced pork', '豚ひき肉', 209, 17.7, 0, 110, 'meat'],
  bacon: ['Bacon', 'ベーコン', 400, 12.9, 0, 180, 'meat', 17, 'slice'],
  salmon: ['Salmon', '生鮭', 124, 22.3, 0, 220, 'meat', 80, 'piece'],
  saba: ['Salted mackerel', '塩さば', 263, 26.2, 0, 150, 'meat', 100, 'piece'],
  tofu: ['Firm tofu', '木綿豆腐', 73, 7, 0, 20, 'cold', 300, 'block'],
  natto: ['Natto', '納豆', 184, 16.5, 0, 60, 'cold', 45, 'pack'],
  kimchi: ['Kimchi', 'キムチ', 27, 2.3, 1, 80, 'cold'],
  milk: ['Milk', '牛乳', 61, 3.3, 0, 22, 'cold'],
  cheese: ['Sliced cheese', 'スライスチーズ', 313, 22.7, 0, 130, 'cold', 18, 'slice'],
  cabbage: ['Cabbage', 'キャベツ', 21, 1.3, 1, 20, 'veg'],
  napa: ['Chinese cabbage', '白菜', 13, 0.8, 1, 20, 'veg'],
  onion: ['Onion', '玉ねぎ', 33, 1, 1, 25, 'veg', 200, 'onion'],
  negi: ['Green onion', 'ねぎ', 35, 1.4, 1, 60, 'veg'],
  sprouts: ['Bean sprouts', 'もやし', 15, 1.7, 1, 18, 'veg', 200, 'bag'],
  tomato: ['Tomato', 'トマト', 20, 0.7, 1, 70, 'veg', 150, 'tomato'],
  cucumber: ['Cucumber', 'きゅうり', 13, 1, 1, 55, 'veg', 100, 'cucumber'],
  shimeji: ['Shimeji mushrooms', 'しめじ', 22, 2.7, 1, 90, 'veg', 100, 'pack'],
  komatsuna: ['Komatsuna greens', '小松菜', 13, 1.5, 1, 60, 'veg'],
  piman: ['Green pepper', 'ピーマン', 20, 0.9, 1, 90, 'veg', 35, 'pepper'],
  daikon: ['Daikon', '大根', 15, 0.4, 1, 18, 'veg'],
  potato: ['Potato', 'じゃがいも', 59, 1.8, 0, 30, 'veg', 150, 'potato'],
  banana: ['Banana', 'バナナ', 93, 1.1, 1, 25, 'veg', 100, 'banana'],
  spinach: ['Frozen spinach', '冷凍ほうれん草', 22, 3.7, 1, 50, 'frozen'],
  broccoli: ['Frozen broccoli', '冷凍ブロッコリー', 37, 5.4, 1, 55, 'frozen'],
  kabocha: ['Frozen kabocha', '冷凍かぼちゃ', 78, 1.9, 1, 45, 'frozen'],
  oil: ['Cooking oil', 'サラダ油', 887, 0, 0, 40, 'home'],
  sesame: ['Sesame oil', 'ごま油', 890, 0, 0, 120, 'home'],
  soy: ['Soy sauce', 'しょうゆ', 76, 7.7, 0, 30, 'home'],
  mirin: ['Mirin', 'みりん', 241, 0.3, 0, 40, 'home'],
  sugar: ['Sugar', '砂糖', 391, 0, 0, 25, 'home'],
  miso: ['Miso', 'みそ', 182, 12.5, 0, 50, 'home'],
  mayo: ['Mayonnaise', 'マヨネーズ', 668, 1.4, 0, 70, 'home'],
  ketchup: ['Ketchup', 'ケチャップ', 104, 1.6, 0, 50, 'home'],
  sauce: ['Yakisoba / okonomi sauce', '焼きそばソース', 133, 0.9, 0, 60, 'home'],
  stock: ['Chicken stock powder', '鶏ガラスープの素', 224, 24, 0, 200, 'home'],
  dashi: ['Dashi powder', 'だしの素', 223, 24.2, 0, 200, 'home'],
  starch: ['Potato starch', '片栗粉', 338, 0.1, 0, 40, 'home'],
  garlic: ['Garlic (tube is fine)', 'にんにく', 129, 6.4, 0, 150, 'home'],
  ginger: ['Ginger (tube is fine)', 'しょうが', 28, 0.9, 0, 150, 'home'],
  chili: ['Chili flakes', '一味唐辛子', 412, 16.2, 0, 400, 'home'],
};
export const SECTIONS = { veg: 'Vegetables & fruit', meat: 'Meat, fish & eggs', cold: 'Tofu, dairy & fridge', frozen: 'Frozen', dry: 'Noodles, bread & cans', home: 'Check you still have these at home' };
export const ING = Object.fromEntries(Object.entries(I).map(([id, [name, jp, kcal, p, veg, yen, section, piece, pieceName]]) =>
  [id, { id, name, jp, kcal, p, veg: !!veg, yen, section, ...(piece ? { piece, pieceName } : {}) }]));

const VEG_PORTION = 70; // g; five a day is the usual 350 g goal

// Totals for ONE serving, worked out from the ingredients.
export function nutrition(ing, serves) {
  let kcal = 0, p = 0, veg = 0, yen = 0;
  for (const [id, g] of ing) {
    const x = ING[id];
    kcal += x.kcal * g / 100; p += x.p * g / 100; yen += x.yen * g / 100;
    if (x.veg) veg += g;
  }
  return { kcal: Math.round(kcal / serves / 10) * 10, p: Math.round(p / serves), v: Math.round(veg / serves / VEG_PORTION * 2) / 2, yen: Math.round(yen / serves / 10) * 10 };
}

// Each recipe: id, name, kind (breakfast | main | batch), min (total minutes), serves, main protein, ingredients in g, steps.
const R = [
  ['egg-bacon-bowl', 'Egg, bacon & spinach rice', 'breakfast', 10, 1, 'egg', [['rice', 180], ['egg', 100], ['bacon', 34], ['spinach', 70], ['negi', 10], ['soy', 5]],
    ['Fry the bacon in a pan on medium. No oil needed.', 'Push it aside, add the frozen spinach and cook until the water is gone.', 'Crack in the eggs, put a lid on and cook until set how you like.', 'Put it on rice with green onion and a little soy sauce.'], 'Your usual, plus a vegetable.'],
  ['natto-egg-rice', 'Natto & egg rice with kimchi', 'breakfast', 5, 1, 'egg', [['rice', 180], ['natto', 45], ['egg', 50], ['kimchi', 50], ['soy', 3]],
    ['Mix the natto with its sauce.', 'Put natto, egg and kimchi on hot rice. Boil or fry the egg if you don\'t like it raw.'], 'No cooking when you are in a hurry.'],
  ['banana-oats', 'Warm banana oatmeal', 'breakfast', 5, 1, 'milk', [['oats', 45], ['milk', 250], ['banana', 100]],
    ['Put oats and milk in a big bowl (it bubbles up).', 'Microwave at 600 W for about 2 minutes, then stir.', 'Slice the banana on top.'], 'Good for cold mornings.'],
  ['egg-cheese-sandwich', 'Egg & cheese pan sandwich', 'breakfast', 10, 1, 'egg', [['bread', 120], ['egg', 100], ['cheese', 18], ['tomato', 75], ['oil', 4]],
    ['Fry the eggs in a little oil until set, then take them out.', 'Toast the bread in the same pan, both sides.', 'Fill with egg, cheese and sliced tomato.'], 'You can eat it on the way.'],
  ['miso-tofu-egg', 'Rice with egg & tofu miso soup', 'breakfast', 10, 1, 'egg', [['rice', 150], ['tofu', 150], ['egg', 50], ['komatsuna', 70], ['miso', 15], ['dashi', 2]],
    ['Boil 250 ml water with the dashi powder.', 'Add chopped greens and tofu cubes, cook 2 minutes.', 'Drop in the egg, lid on, 3 minutes.', 'Turn off the heat and stir in the miso. Eat with rice.'], ''],
  ['oyakodon', 'Chicken & egg bowl (oyakodon)', 'main', 20, 1, 'chicken', [['rice', 200], ['thigh', 120], ['egg', 100], ['onion', 100], ['soy', 15], ['mirin', 15], ['dashi', 1]],
    ['Simmer sliced onion in 80 ml water, soy sauce, mirin and dashi for 3 minutes.', 'Add chicken in small pieces and cook 6-7 minutes, until no pink is left.', 'Pour in the beaten eggs, lid on, 1 minute.', 'Slide it onto rice.'], ''],
  ['ginger-pork', 'Ginger pork with cabbage', 'main', 15, 1, 'pork', [['rice', 200], ['pork', 130], ['onion', 70], ['cabbage', 100], ['soy', 15], ['mirin', 15], ['ginger', 8], ['oil', 5]],
    ['Slice the cabbage thin and put it on a plate.', 'Fry the pork and sliced onion in oil until the pork is fully cooked.', 'Add soy sauce, mirin and ginger, cook 1 minute.', 'Put it on the cabbage and eat with rice.'], ''],
  ['nasi-goreng', 'Nasi goreng with egg', 'main', 15, 1, 'egg', [['rice', 200], ['egg', 100], ['breast', 60], ['komatsuna', 80], ['negi', 20], ['cucumber', 50], ['soy', 12], ['sugar', 5], ['garlic', 5], ['chili', 1], ['oil', 8]],
    ['Fry one egg and take it out.', 'Fry garlic, chili and small pieces of chicken until cooked through.', 'Add the other egg and scramble, then add rice and chopped greens on high heat.', 'Add soy sauce and sugar (or kecap manis if you have it). Top with the fried egg and cucumber.'], 'Best with leftover cold rice.'],
  ['mapo-tofu', 'Easy mapo tofu', 'main', 20, 1, 'pork', [['rice', 180], ['tofu', 200], ['porkmince', 80], ['negi', 40], ['miso', 12], ['soy', 6], ['sugar', 3], ['garlic', 5], ['ginger', 5], ['chili', 1], ['starch', 5], ['sesame', 4]],
    ['Fry garlic, ginger, chili and minced pork until brown.', 'Add 120 ml water, miso, soy sauce and sugar.', 'Add tofu cubes and green onion, simmer 4 minutes.', 'Mix the starch with a spoon of water, stir it in until thick. Finish with sesame oil.'], ''],
  ['pork-kimchi-udon', 'Pork kimchi udon', 'main', 10, 1, 'pork', [['udon', 200], ['pork', 100], ['kimchi', 80], ['sprouts', 100], ['egg', 50], ['soy', 6], ['sesame', 4]],
    ['Microwave the frozen udon as the pack says.', 'Fry the pork in sesame oil until fully cooked.', 'Add kimchi, bean sprouts and udon, fry 2 minutes, then add soy sauce.', 'Top with an egg.'], ''],
  ['kimchi-tofu-soup', 'Kimchi tofu soup', 'main', 15, 1, 'pork', [['rice', 150], ['tofu', 200], ['pork', 70], ['kimchi', 100], ['shimeji', 50], ['egg', 50], ['miso', 10], ['stock', 3], ['sesame', 4]],
    ['Fry pork and kimchi in sesame oil until the pork is cooked.', 'Add 300 ml water, stock powder and mushrooms, and boil.', 'Add tofu and simmer 5 minutes, then stir in the miso.', 'Drop in the egg. Eat with rice.'], 'Warm for winter.'],
  ['tuna-tomato-pasta', 'Tuna tomato pasta', 'main', 20, 1, 'fish', [['pasta', 100], ['tuna', 70], ['tomatocan', 200], ['onion', 60], ['spinach', 60], ['garlic', 5], ['oil', 4]],
    ['Boil the pasta.', 'Fry garlic and chopped onion, add the tomatoes, simmer 8 minutes.', 'Add drained tuna and spinach. Salt and pepper.', 'Mix with the pasta.'], 'The other half of the tomato can keeps 2 days in a box in the fridge.'],
  ['cabbage-bacon-pasta', 'One-pan cabbage & bacon pasta', 'main', 15, 1, 'bacon', [['pasta', 100], ['bacon', 34], ['cabbage', 150], ['shimeji', 50], ['egg', 50], ['garlic', 5], ['stock', 3], ['oil', 4]],
    ['Fry bacon, garlic and mushrooms in a deep pan.', 'Add 350 ml water, stock powder and the pasta. Lid on, medium heat.', 'Add the cabbage for the last 3 minutes.', 'When the water is almost gone, stir in the beaten egg.'], 'Only one pan to wash.'],
  ['saba-can-bowl', 'Mackerel can bowl', 'main', 10, 1, 'fish', [['rice', 200], ['sabacan', 95], ['spinach', 80], ['egg', 50], ['negi', 10], ['mayo', 8], ['soy', 5]],
    ['Microwave the spinach and squeeze out the water.', 'Put spinach and drained mackerel on rice.', 'Add a fried or boiled egg, green onion, soy sauce and a little mayonnaise.'], 'Almost no cooking.'],
  ['steamed-salmon', 'Microwave salmon & mushrooms', 'main', 15, 1, 'fish', [['rice', 200], ['salmon', 100], ['shimeji', 70], ['cabbage', 100], ['soy', 8], ['sesame', 4]],
    ['Put cabbage, mushrooms and salmon in a deep dish.', 'Cover loosely with wrap. Microwave at 600 W for 5-6 minutes.', 'Check the thickest part of the fish. If it is still see-through, give it 1 more minute.', 'Add soy sauce and sesame oil. Eat with rice.'], ''],
  ['bangbang-chicken', 'Cold chicken, cucumber & sprouts', 'main', 15, 1, 'chicken', [['rice', 180], ['breast', 150], ['cucumber', 100], ['sprouts', 100], ['miso', 10], ['mayo', 8], ['soy', 5], ['sugar', 3], ['sesame', 3]],
    ['Slice the chicken thin. Put it in a dish with the bean sprouts and 1 spoon of water.', 'Cover loosely and microwave at 600 W for 4 minutes. Turn it over, 1-2 more minutes until no pink is left.', 'Cut the cucumber thin.', 'Mix miso, mayonnaise, soy sauce, sugar and sesame oil and pour it over.'], ''],
  ['pork-sprouts', 'Steamed pork & bean sprouts', 'main', 10, 1, 'pork', [['rice', 200], ['pork', 120], ['sprouts', 200], ['negi', 20], ['soy', 12], ['sesame', 3]],
    ['Put bean sprouts in a deep dish and lay the pork flat on top.', 'Cover loosely, microwave at 600 W for 5-6 minutes until the pork is fully cooked.', 'Add green onion, soy sauce and sesame oil. Eat with rice.'], 'Cheap, and only one dish to wash.'],
  ['yakisoba', 'Pork & cabbage yakisoba', 'main', 15, 1, 'pork', [['yakisoba', 150], ['pork', 90], ['cabbage', 120], ['sprouts', 80], ['piman', 35], ['sauce', 30], ['egg', 50], ['oil', 5]],
    ['Fry the pork until cooked, then add the vegetables for 2 minutes.', 'Add noodles and a splash of water to loosen them.', 'Stir in the sauce. Top with a fried egg.'], ''],
  ['ayam-kecap', 'Sweet soy chicken with broccoli', 'main', 25, 1, 'chicken', [['rice', 200], ['thigh', 150], ['broccoli', 100], ['onion', 50], ['soy', 15], ['sugar', 8], ['garlic', 5], ['ginger', 5], ['oil', 3]],
    ['Brown the chicken pieces in a pan.', 'Add onion, garlic and ginger, 2 minutes.', 'Add soy sauce, sugar and 80 ml water. Simmer 10 minutes until sticky and cooked through.', 'Heat the broccoli in the microwave. Eat with rice.'], 'Like ayam kecap.'],
  ['grilled-saba', 'Pan-grilled mackerel & greens', 'main', 15, 1, 'fish', [['rice', 180], ['saba', 100], ['komatsuna', 100], ['daikon', 70], ['soy', 6], ['sesame', 3]],
    ['Put baking paper in the pan. Cook the fish skin side down 5 minutes, turn, 4 more minutes.', 'Microwave the chopped greens for 2 minutes, add soy sauce and sesame oil.', 'Grate the daikon and put it on the fish. Eat with rice.'], ''],
  ['mince-cabbage-bowl', 'Minced pork & cabbage bowl', 'main', 15, 1, 'pork', [['rice', 200], ['porkmince', 110], ['cabbage', 150], ['garlic', 5], ['soy', 12], ['mirin', 8], ['chili', 1], ['sesame', 3]],
    ['Fry the pork with garlic and chili until brown.', 'Add chopped cabbage, 3 minutes.', 'Add soy sauce and mirin, then sesame oil. Put it on rice.'], ''],
  ['pork-napa-hotpot', 'Pork & Chinese cabbage hotpot', 'main', 20, 1, 'pork', [['rice', 150], ['pork', 120], ['napa', 200], ['tofu', 150], ['shimeji', 50], ['dashi', 3], ['soy', 15], ['ginger', 5]],
    ['Layer cabbage, pork, tofu and mushrooms in a pot.', 'Add 300 ml water, dashi and ginger. Lid on, simmer 10-12 minutes.', 'Check the pork is cooked. Dip in soy sauce or ponzu.'], 'Warm for winter.'],
  ['tomato-chicken-stew', 'Chicken tomato stew', 'batch', 35, 3, 'chicken', [['rice', 540], ['thigh', 400], ['tomatocan', 400], ['onion', 200], ['shimeji', 100], ['cabbage', 200], ['ketchup', 30], ['stock', 6], ['garlic', 10], ['oil', 8]],
    ['Brown the chicken pieces, then add onion and garlic.', 'Add tomatoes, mushrooms, cabbage, ketchup, stock and 150 ml water.', 'Lid on, simmer 20 minutes. Salt and pepper.', 'Eat one portion with rice. Cool the rest quickly and put it in the fridge.'], ''],
  ['no-carrot-curry', 'Japanese curry (no carrots)', 'batch', 40, 4, 'pork', [['rice', 800], ['pork', 350], ['onion', 400], ['potato', 300], ['spinach', 200], ['kabocha', 150], ['roux', 100], ['oil', 8]],
    ['Fry the onion until soft, then the pork.', 'Add potato and 700 ml water, simmer 12 minutes.', 'Add kabocha and spinach, 5 more minutes.', 'Turn off the heat, melt in the roux, then simmer 5 minutes.', 'Cool the rest quickly in small boxes and put it in the fridge.'], 'Take the potatoes out before freezing. They get mushy.'],
  ['chicken-rice-cooker', 'Rice cooker chicken rice', 'batch', 60, 2, 'chicken', [['rice', 400], ['thigh', 300], ['cucumber', 100], ['tomato', 150], ['stock', 5], ['ginger', 10], ['garlic', 5], ['soy', 15], ['sesame', 5]],
    ['Wash 180 g of dry rice (1 rice cup is about 150 g). Add water to the normal line, then the stock, ginger and garlic.', 'Lay the chicken flat on top and press start.', 'When it is done, check the thickest part has no pink. If it does, microwave the chicken 1-2 minutes.', 'Slice it. Eat with cucumber, tomato, soy sauce and sesame oil.'], 'About 10 minutes of work. The rice cooker does the rest.'],
  ['tonjiru', 'Pork miso soup, big pot', 'batch', 30, 3, 'pork', [['rice', 450], ['pork', 270], ['daikon', 200], ['onion', 150], ['tofu', 300], ['negi', 50], ['shimeji', 100], ['miso', 45], ['dashi', 6], ['sesame', 6]],
    ['Fry the pork in sesame oil, then add daikon and onion.', 'Add 800 ml water and dashi, simmer 12 minutes.', 'Add tofu, mushrooms and green onion, 5 minutes.', 'Turn off the heat and stir in the miso.', 'Cool the rest quickly and put it in the fridge.'], 'Warm for winter.'],
  ['three-colour-bowl', 'Chicken mince, egg & spinach bowls', 'batch', 25, 3, 'chicken', [['rice', 600], ['chickenmince', 300], ['egg', 200], ['spinach', 250], ['soy', 40], ['mirin', 30], ['sugar', 15], ['ginger', 8], ['sesame', 5]],
    ['Cook the mince with soy sauce, mirin, sugar and ginger, stirring, until dry and cooked through.', 'Scramble the eggs until fully set.', 'Heat the spinach, squeeze it, add sesame oil.', 'Put all three on rice. Pack the rest in boxes for lunch.'], 'Good for lunch boxes.'],
  ['coconut-chicken', 'Coconut chicken curry', 'batch', 35, 3, 'chicken', [['rice', 540], ['thigh', 350], ['coconut', 300], ['onion', 200], ['potato', 150], ['spinach', 200], ['garlic', 10], ['ginger', 10], ['roux', 40], ['stock', 5], ['oil', 5]],
    ['Fry onion, garlic and ginger, then brown the chicken.', 'Add coconut milk, potato, stock and 250 ml water. Simmer 18 minutes.', 'Add spinach. Turn off the heat, melt in the curry roux, 3 more minutes.', 'Cool the rest quickly and put it in the fridge.'], ''],
];
export const RECIPES = R.map(([id, name, kind, min, serves, main, ing, steps, note]) => ({ id, name, kind, min, serves, main, ing, steps, note, ...nutrition(ing, serves) }));

// Everyday foods for one-tap logging: [name, kcal, protein, vegetable portions]
const F = {
  'Rice, noodles & bread': [['Bowl of rice', 235, 4, 0], ['Big bowl of rice', 345, 6, 0], ['Onigiri', 180, 4, 0], ['Slice of bread', 150, 5, 0], ['Sweet bread', 350, 7, 0], ['Sandwich', 300, 11, 0.5], ['Cup noodles', 360, 10, 0], ['Ramen (shop)', 700, 28, 0.5], ['Udon or soba (shop)', 400, 14, 0]],
  'Protein': [['Egg', 75, 6, 0], ['Natto', 85, 7, 0], ['Tofu, half block', 110, 10, 0], ['Salad chicken', 120, 25, 0], ['Karaage, 3 pieces', 270, 16, 0], ['Grilled fish', 220, 20, 0], ['Yogurt', 90, 5, 0], ['Glass of milk', 130, 7, 0]],
  'Vegetables & fruit': [['Side salad', 40, 1, 1.5], ['Cooked vegetables', 60, 2, 1], ['Miso soup', 45, 3, 0.5], ['Banana', 95, 1, 1.5], ['Apple or mikan', 70, 0, 1.5]],
  'Full meals': [['Gyudon, normal', 700, 21, 0.5], ['Convenience store bento', 750, 25, 0.5], ['School cafeteria set', 750, 27, 1.5], ['Curry rice', 760, 18, 1], ['Burger & fries', 900, 28, 0.5], ['Pizza, 2 slices', 520, 22, 0.5]],
  'Snacks & drinks': [['Sweet drink', 200, 0, 0], ['Milk tea or latte', 160, 4, 0], ['Chocolate or cookies', 250, 3, 0], ['Chips', 330, 3, 0], ['Ice cream', 230, 4, 0], ['Beer', 150, 1, 0]],
};
export const FOODS = Object.fromEntries(Object.entries(F).map(([g, l]) => [g, l.map(([name, kcal, p, v]) => ({ name, kcal, p, v }))]));
export const STAFF_MEAL = { name: 'Staff meal (まかない)', kcal: 750, p: 28, v: 1 };
