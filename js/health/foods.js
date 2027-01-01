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
  roux: ['Mild curry roux', 'カレールウ 甘口', 474, 6.5, 0, 90, 'dry', 20, 'block'],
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
  beef: ['Thin-sliced beef', '牛バラ薄切り肉', 338, 14.4, 0, 250, 'meat'],
  loin: ['Pork loin', '豚ロース', 248, 19.3, 0, 180, 'meat'],
  sausage: ['Pork sausages', 'あらびきウインナー', 319, 11.5, 0, 160, 'meat', 20, 'sausage'],
  creamcheese: ['Cream cheese', 'クリームチーズ', 313, 8.2, 0, 200, 'cold'],
  parmesan: ['Parmesan cheese', 'パルメザンチーズ', 445, 44, 0, 400, 'cold'],
  butter: ['Butter', 'バター', 700, 0.6, 0, 250, 'cold'],
  flour: ['Flour', '薄力粉', 349, 8.3, 0, 25, 'home'],
  sake: ['Cooking sake', '料理酒', 95, 0.2, 0, 30, 'home'],
  honey: ['Honey', 'はちみつ', 329, 0.3, 0, 120, 'home'],
  vinegar: ['Vinegar', '酢', 46, 0.2, 0, 30, 'home'],
  worcester: ['Worcestershire sauce', 'ウスターソース', 117, 1, 0, 50, 'home'],
  kecap: ['Kecap manis', 'ケチャップマニス', 270, 4, 0, 150, 'home'],
};
export const SECTIONS = { veg: 'Vegetables & fruit', meat: 'Meat, fish & eggs', cold: 'Tofu, dairy & fridge', frozen: 'Frozen', dry: 'Noodles, bread & cans', home: 'Staples: do you still have these?' };
export const ING = Object.fromEntries(Object.entries(I).map(([id, [name, jp, kcal, p, veg, yen, section, piece, pieceName]]) =>
  [id, { id, name, jp, kcal, p, veg: !!veg, yen, section, ...(piece ? { piece, pieceName } : {}) }]));

// Grams in one tablespoon (15 ml); anything not listed is close to 15.
const TBSP = { soy: 18, mirin: 18, miso: 18, honey: 21, kecap: 20, worcester: 18, sauce: 18, oil: 12, sesame: 12, mayo: 12, sugar: 9, starch: 9, flour: 9, stock: 9, dashi: 9 };
for (const [id, g] of Object.entries(TBSP)) ING[id].tbsp = g;

// One big shopping trip: how many days things last in the fridge (not listed = longer than a plan).
export const KEEP = { sprouts: 2, banana: 5, cucumber: 5, tomato: 7, milk: 7, tofu: 8, piman: 9, yakisoba: 9, napa: 12, daikon: 14, cabbage: 21, egg: 21 };
export const FREEZE = ['thigh', 'breast', 'chickenmince', 'pork', 'porkmince', 'beef', 'loin', 'salmon', 'saba'];
export const CHOP = { komatsuna: 4, shimeji: 6, negi: 8 }; // freeze these when they are used after this many days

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
    ['Fry the bacon in a pan on medium. No oil needed.', 'Push it aside, add the frozen spinach and cook until the water is gone.', 'Crack in the eggs, put a lid on and cook until set how you like.', 'Put it on rice with green onion and the soy sauce.'], 'Your usual, plus a vegetable.'],
  ['tuna-egg-rice', 'Tuna mayo & egg rice', 'breakfast', 5, 1, 'egg', [['rice', 180], ['tuna', 70], ['egg', 50], ['spinach', 50], ['mayo', 8], ['soy', 3]],
    ['Microwave the frozen spinach at 500 W for about 1½ minutes until hot, and squeeze out the water.', 'Fry the egg, or use one you boiled the day before.', 'Mix the drained tuna with the mayonnaise. Put everything on hot rice with the soy sauce.'], 'Quick when you are in a hurry.'],
  ['banana-oats', 'Warm banana oatmeal', 'breakfast', 5, 1, 'milk', [['oats', 45], ['milk', 250], ['banana', 100]],
    ['Put oats and milk in a big bowl (it bubbles up).', 'Microwave at 500 W for about 2½ minutes, then stir.', 'Slice the banana on top.'], 'Good for cold mornings.'],
  ['egg-cheese-sandwich', 'Egg & cheese pan sandwich', 'breakfast', 10, 1, 'egg', [['bread', 120], ['egg', 100], ['cheese', 18], ['tomato', 75], ['oil', 4]],
    ['Fry the eggs in the oil until set, then take them out.', 'Toast the bread in the same pan, both sides.', 'Fill with egg, cheese and sliced tomato.'], 'You can eat it on the way.'],
  ['miso-tofu-egg', 'Rice with egg & tofu miso soup', 'breakfast', 10, 1, 'egg', [['rice', 150], ['tofu', 150], ['egg', 50], ['komatsuna', 70], ['miso', 15], ['dashi', 2]],
    ['Boil 250 ml water with the dashi powder.', 'Add chopped greens and tofu cubes, cook 2 minutes.', 'Drop in the egg, lid on, 3 minutes.', 'Turn off the heat and stir in the miso. Eat with rice.'], ''],
  ['bacon-egg-toast', 'Bacon, egg & cheese toast', 'breakfast', 10, 1, 'egg', [['bread', 120], ['bacon', 34], ['egg', 50], ['cheese', 18], ['spinach', 50]],
    ['Toast the bread. It can go in frozen.', 'Fry the bacon and frozen spinach until the water is gone.', 'Crack in the egg, lid on, 3 minutes.', 'Put it all on the toast with the cheese.'], 'Freeze the bread and it keeps for weeks.'],
  ['cabbage-egg-toast', 'Cabbage & egg toast', 'breakfast', 10, 1, 'egg', [['bread', 120], ['egg', 100], ['cabbage', 70], ['ketchup', 10], ['mayo', 8], ['oil', 4]],
    ['Cut the cabbage into thin strips and mix it with the eggs.', 'Fry it in the oil as one flat piece, 3 minutes on each side, until set.', 'Toast the bread, frozen is fine.', 'Put the egg between the bread with ketchup and mayonnaise.'], 'Easy to eat with one hand.'],
  ['egg-rice-soup', 'Egg & rice soup (zosui)', 'breakfast', 5, 1, 'egg', [['rice', 180], ['egg', 100], ['spinach', 50], ['dashi', 2], ['soy', 6]],
    ['Boil 250 ml water with the dashi and frozen spinach.', 'Add the rice and soy sauce, 2 minutes.', 'Pour in the beaten eggs, lid on, 1 minute until set.'], 'Light and warm. Good when you are not very hungry.'],
  ['tuna-melt', 'Tuna & cheese toast', 'breakfast', 10, 1, 'fish', [['bread', 120], ['tuna', 70], ['cheese', 18], ['spinach', 50], ['mayo', 8]],
    ['Microwave the frozen spinach at 500 W for about 1½ minutes and squeeze out the water.', 'Mix it with the drained tuna and mayonnaise.', 'Put it between the bread with the cheese. Frozen bread is fine.', 'Toast in a pan on low, 3 minutes on each side, until the cheese melts.'], ''],
  ['sausage-cabbage-toast', 'Sausage & cabbage sandwich', 'breakfast', 10, 1, 'sausage', [['bread', 120], ['sausage', 60], ['cabbage', 70], ['ketchup', 10], ['oil', 2]],
    ['Slice the sausages and cut the cabbage into thin strips.', 'Fry both in the oil 4-5 minutes until the sausage is hot and brown.', 'Toast the bread, frozen is fine. Fill it and add the ketchup.'], 'Easy to eat with one hand.'],
  ['cheese-bacon-risotto', 'Microwave cheese & bacon risotto', 'breakfast', 5, 1, 'bacon', [['rice', 180], ['bacon', 34], ['cheese', 36], ['spinach', 50], ['stock', 2]],
    ['Cut the bacon small. Put it in a deep bowl with the frozen spinach, rice, stock powder and 100 ml water.', 'Cover loosely and microwave at 500 W for 4 minutes, until steaming hot and the bacon is cooked.', 'Stir in the cheese until it melts.'], 'Only one bowl to wash.'],
  ['saba-spinach-rice', 'Quick mackerel & spinach rice', 'breakfast', 5, 1, 'fish', [['rice', 180], ['sabacan', 95], ['spinach', 50], ['soy', 3]],
    ['Microwave the frozen spinach at 500 W for about 1½ minutes and squeeze out the water.', 'Put it on hot rice with the drained mackerel and the soy sauce.'], 'Half a can. Keep the other half in a box in the fridge and use it within 2 days.'],
  ['nasi-goreng', 'Nasi goreng with egg', 'main', 15, 1, 'egg', [['rice', 200], ['egg', 100], ['breast', 60], ['komatsuna', 80], ['negi', 20], ['cucumber', 50], ['soy', 12], ['sugar', 5], ['garlic', 5], ['oil', 8]],
    ['Fry one egg and take it out.', 'Fry garlic and small pieces of chicken until cooked through.', 'Add the other egg and scramble, then add rice and chopped greens on high heat.', 'Add soy sauce and sugar (or kecap manis if you have it). Top with the fried egg and cucumber.'], 'Best with leftover cold rice.'],
  ['mapo-tofu', 'Mild mapo tofu', 'main', 20, 1, 'pork', [['rice', 180], ['tofu', 200], ['porkmince', 80], ['negi', 40], ['miso', 12], ['soy', 6], ['sugar', 3], ['garlic', 5], ['ginger', 5], ['starch', 5], ['sesame', 4]],
    ['Fry garlic, ginger and minced pork until brown.', 'Add 120 ml water, miso, soy sauce and sugar.', 'Add tofu cubes and green onion, simmer 4 minutes.', 'Mix the starch with 1 tbsp water, stir it in until thick. Finish with sesame oil.'], ''],
  ['pork-yaki-udon', 'Pork & egg fried udon', 'main', 10, 1, 'pork', [['udon', 200], ['pork', 100], ['cabbage', 160], ['egg', 50], ['soy', 12], ['mirin', 6], ['sesame', 4]],
    ['Microwave the frozen udon at 500 W, for the 500 W time on the pack.', 'Fry the pork in sesame oil until fully cooked.', 'Add chopped cabbage, 3 minutes.', 'Add the udon, soy sauce and mirin, 1 minute. Top with a fried egg.'], ''],
  ['niku-dofu', 'Simmered pork & tofu (niku-dofu)', 'main', 15, 1, 'pork', [['rice', 150], ['tofu', 200], ['pork', 100], ['onion', 80], ['shimeji', 50], ['negi', 20], ['soy', 18], ['mirin', 18], ['sugar', 3], ['dashi', 1]],
    ['Boil 120 ml water with dashi, soy sauce, mirin and sugar.', 'Add the sliced onion and mushrooms, lid on, 4 minutes.', 'Add the pork, separating the slices, then the tofu in big pieces. Simmer 5 minutes until the pork is cooked.', 'Add the green onion. Eat with rice.'], 'Sweet and salty. Warm for winter.'],
  ['tuna-tomato-pasta', 'Tuna tomato pasta', 'main', 20, 1, 'fish', [['pasta', 100], ['tuna', 70], ['tomatocan', 200], ['onion', 60], ['spinach', 60], ['garlic', 5], ['oil', 4]],
    ['Boil the pasta.', 'Fry garlic and chopped onion, add the tomatoes, simmer 8 minutes.', 'Add drained tuna and spinach, then a pinch each of salt and pepper (0.5 g).', 'Mix with the pasta.'], 'The other half of the tomato can keeps 2 days in a box in the fridge.'],
  ['cabbage-bacon-pasta', 'One-pan cabbage & bacon pasta', 'main', 15, 1, 'bacon', [['pasta', 100], ['bacon', 34], ['cabbage', 150], ['shimeji', 50], ['egg', 50], ['garlic', 5], ['stock', 3], ['oil', 4]],
    ['Fry bacon, garlic and mushrooms in a deep pan.', 'Add 350 ml water, stock powder and the pasta. Lid on, medium heat.', 'Add the cabbage for the last 3 minutes.', 'When the water is almost gone, stir in the beaten egg.'], 'Only one pan to wash.'],
  ['saba-can-bowl', 'Mackerel can bowl', 'main', 10, 1, 'fish', [['rice', 200], ['sabacan', 95], ['spinach', 80], ['egg', 50], ['negi', 10], ['mayo', 8], ['soy', 5]],
    ['Microwave the spinach at 500 W for about 2 minutes and squeeze out the water.', 'Put spinach and drained mackerel on rice.', 'Add a fried or boiled egg, green onion, soy sauce and the mayonnaise.'], 'Almost no cooking.'],
  ['steamed-salmon', 'Microwave salmon & mushrooms', 'main', 15, 1, 'fish', [['rice', 200], ['salmon', 100], ['shimeji', 70], ['cabbage', 100], ['soy', 8], ['sesame', 4]],
    ['Put cabbage, mushrooms and salmon in a deep dish.', 'Cover loosely with wrap. Microwave at 500 W for 6-7 minutes.', 'Check the thickest part of the fish. If it is still see-through, give it 1 more minute.', 'Add soy sauce and sesame oil. Eat with rice.'], ''],
  ['bangbang-chicken', 'Cold chicken, cucumber & sprouts', 'main', 15, 1, 'chicken', [['rice', 180], ['breast', 150], ['cucumber', 100], ['sprouts', 100], ['miso', 10], ['mayo', 8], ['soy', 5], ['sugar', 3], ['sesame', 3]],
    ['Slice the chicken thin. Put it in a dish with the bean sprouts and 1 tbsp water.', 'Cover loosely and microwave at 500 W for 5 minutes. Turn it over, 2 more minutes, and longer if needed, until no pink is left.', 'Cut the cucumber thin.', 'Mix miso, mayonnaise, soy sauce, sugar and sesame oil and pour it over.'], ''],
  ['pork-sprouts', 'Steamed pork & bean sprouts', 'main', 10, 1, 'pork', [['rice', 200], ['pork', 120], ['sprouts', 200], ['negi', 20], ['soy', 12], ['sesame', 3]],
    ['Put bean sprouts in a deep dish and lay the pork flat on top.', 'Cover loosely, microwave at 500 W for 6-7 minutes until the pork is fully cooked.', 'Add green onion, soy sauce and sesame oil. Eat with rice.'], 'Cheap, and only one dish to wash.'],
  ['yakisoba', 'Pork & cabbage yakisoba', 'main', 15, 1, 'pork', [['yakisoba', 150], ['pork', 90], ['cabbage', 120], ['sprouts', 80], ['piman', 35], ['sauce', 30], ['egg', 50], ['oil', 5]],
    ['Fry the pork until cooked, then add the vegetables for 2 minutes.', 'Add noodles and 2 tbsp water to loosen them.', 'Stir in the sauce. Top with a fried egg.'], ''],
  ['ayam-kecap', 'Sweet soy chicken with broccoli', 'main', 25, 1, 'chicken', [['rice', 200], ['thigh', 150], ['broccoli', 100], ['onion', 50], ['soy', 15], ['sugar', 8], ['garlic', 5], ['ginger', 5], ['oil', 3]],
    ['Brown the chicken pieces in a pan.', 'Add onion, garlic and ginger, 2 minutes.', 'Add soy sauce, sugar and 80 ml water. Simmer 10 minutes until sticky and cooked through.', 'Heat the broccoli in the microwave at 500 W for about 2½ minutes. Eat with rice.'], 'Like ayam kecap.'],
  ['grilled-saba', 'Pan-grilled mackerel & greens', 'main', 15, 1, 'fish', [['rice', 180], ['saba', 100], ['komatsuna', 100], ['daikon', 70], ['soy', 6], ['sesame', 3]],
    ['Put baking paper in the pan. Cook the fish skin side down 5 minutes, turn, 4 more minutes.', 'Microwave the chopped greens at 500 W for 2½ minutes, add soy sauce and sesame oil.', 'Grate the daikon and put it on the fish. Eat with rice.'], ''],
  ['mince-cabbage-bowl', 'Minced pork & cabbage bowl', 'main', 15, 1, 'pork', [['rice', 200], ['porkmince', 110], ['cabbage', 150], ['garlic', 5], ['soy', 12], ['mirin', 8], ['sesame', 3]],
    ['Fry the pork with garlic until brown.', 'Add chopped cabbage, 3 minutes.', 'Add soy sauce and mirin, then sesame oil. Put it on rice.'], ''],
  ['pork-napa-hotpot', 'Pork & Chinese cabbage hotpot', 'main', 20, 1, 'pork', [['rice', 150], ['pork', 120], ['napa', 200], ['tofu', 150], ['shimeji', 50], ['dashi', 3], ['soy', 15], ['ginger', 5]],
    ['Layer cabbage, pork, tofu and mushrooms in a pot.', 'Add 300 ml water, dashi and ginger. Lid on, simmer 10-12 minutes.', 'Check the pork is cooked. Dip in soy sauce or ponzu.'], 'Warm for winter.'],
  ['tomato-chicken-stew', 'Chicken tomato stew', 'batch', 35, 3, 'chicken', [['rice', 540], ['thigh', 400], ['tomatocan', 400], ['onion', 200], ['shimeji', 100], ['cabbage', 200], ['ketchup', 30], ['stock', 6], ['garlic', 10], ['oil', 8]],
    ['Brown the chicken pieces, then add onion and garlic.', 'Add tomatoes, mushrooms, cabbage, ketchup, stock and 150 ml water.', 'Lid on, simmer 20 minutes. Add 1/2 tsp salt and 1/4 tsp pepper.', 'Eat one portion with rice. Cool the rest quickly and put it in the fridge.'], ''],
  ['no-carrot-curry', 'Japanese curry (no carrots)', 'batch', 40, 4, 'pork', [['rice', 800], ['pork', 350], ['onion', 400], ['potato', 300], ['spinach', 200], ['kabocha', 150], ['roux', 100], ['oil', 8]],
    ['Fry the onion until soft, then the pork.', 'Add potato and 700 ml water, simmer 12 minutes.', 'Add kabocha and spinach, 5 more minutes.', 'Turn off the heat, melt in the roux, then simmer 5 minutes.', 'Cool the rest quickly in small boxes and put it in the fridge.'], 'Take the potatoes out before freezing. They get mushy.'],
  ['chicken-rice-cooker', 'Rice cooker chicken rice', 'batch', 60, 2, 'chicken', [['rice', 400], ['thigh', 300], ['cucumber', 100], ['tomato', 150], ['stock', 5], ['ginger', 10], ['garlic', 5], ['soy', 15], ['sesame', 5]],
    ['Wash 180 g of dry rice (1 rice cup is about 150 g). Add water to the normal line, then the stock, ginger and garlic.', 'Lay the chicken flat on top and press start.', 'When it is done, check the thickest part has no pink. If it does, microwave the chicken at 500 W, 2 minutes at a time.', 'Slice it. Eat with cucumber, tomato, soy sauce and sesame oil.'], 'About 10 minutes of work. The rice cooker does the rest.'],
  ['tonjiru', 'Pork miso soup, big pot', 'batch', 30, 3, 'pork', [['rice', 450], ['pork', 270], ['daikon', 200], ['onion', 150], ['tofu', 300], ['negi', 50], ['shimeji', 100], ['miso', 45], ['dashi', 6], ['sesame', 6]],
    ['Fry the pork in sesame oil, then add daikon and onion.', 'Add 800 ml water and dashi, simmer 12 minutes.', 'Add tofu, mushrooms and green onion, 5 minutes.', 'Turn off the heat and stir in the miso.', 'Cool the rest quickly and put it in the fridge.'], 'Warm for winter.'],
  ['three-colour-bowl', 'Chicken mince, egg & spinach bowls', 'batch', 25, 3, 'chicken', [['rice', 600], ['chickenmince', 300], ['egg', 200], ['spinach', 250], ['soy', 40], ['mirin', 30], ['sugar', 15], ['ginger', 8], ['sesame', 5]],
    ['Cook the mince with soy sauce, mirin, sugar and ginger, stirring, until dry and cooked through.', 'Scramble the eggs until fully set.', 'Heat the spinach, squeeze it, add sesame oil.', 'Put all three on rice. Pack the rest in boxes for lunch.'], 'Good for lunch boxes.'],
  ['coconut-chicken', 'Coconut chicken curry', 'batch', 35, 3, 'chicken', [['rice', 540], ['thigh', 350], ['coconut', 300], ['onion', 200], ['potato', 150], ['spinach', 200], ['garlic', 10], ['ginger', 10], ['roux', 40], ['stock', 5], ['oil', 5]],
    ['Fry onion, garlic and ginger, then brown the chicken.', 'Add coconut milk, potato, stock and 250 ml water. Simmer 18 minutes.', 'Add spinach. Turn off the heat, melt in the curry roux, 3 more minutes.', 'Cool the rest quickly and put it in the fridge.'], ''],
];
// From the owner's own notes, shortened. IH levels are the ones written there.
const MINE = [
  ['honey-garlic-chicken', 'Honey-garlic braised chicken', 'main', 15, 1, 'chicken', [['rice', 180], ['thigh', 200], ['soy', 27], ['honey', 21], ['garlic', 3], ['oil', 2]],
    ['Cut the chicken into bite-sized pieces. Mix soy sauce, honey, garlic and 2 tbsp water.', 'IH 3: spread the oil in the pan. Cook the chicken 2 minutes, turn, 2 more minutes.', 'IH 4: pour in the sauce, put the lid on right away, 3 minutes.', 'IH 2-3: lid off. Let it bubble 1-2 minutes, turning the chicken, until the sauce is thick and shiny.', 'Cut the biggest piece to check there is no pink.'], 'No vegetable in this one. Heat some frozen broccoli with it.'],
  ['teriyaki-salmon', 'Teriyaki salmon', 'main', 15, 1, 'fish', [['rice', 180], ['salmon', 120], ['starch', 5], ['oil', 4], ['soy', 18], ['mirin', 18], ['sake', 15], ['sugar', 3]],
    ['Dry the salmon well with a paper towel, then dust it lightly with starch.', 'Mix soy sauce, mirin, sake and sugar in a cup.', 'IH 4: heat the oil. Skin side down, 3 minutes without moving it. Turn, 2-3 more minutes.', 'Wipe the fat out of the pan with a paper towel, or the sauce will not stick.', 'IH 3: stir the sauce and pour it in. Keep spooning it over the fish for about 1 minute until thick and shiny.'], 'No vegetable in this one. Add frozen spinach or a tomato.'],
  ['oyakodon', 'Oyakodon', 'main', 20, 1, 'chicken', [['rice', 200], ['thigh', 120], ['onion', 100], ['egg', 100], ['soy', 18], ['mirin', 18], ['sugar', 2], ['dashi', 1]],
    ['Mix 3 tbsp water, soy sauce, mirin, sugar and dashi in a small pan (20 cm is best). Beat the eggs only a little.', 'IH 4: add the sliced onion and simmer 2 minutes.', 'Lay the chicken on top. 3 minutes, turn, 2 more minutes, until cooked through.', 'IH 3: pour in about 80% of the egg from the middle outwards. Lid on, 1 minute.', 'Pour in the rest, turn the IH off, lid on, 30-45 seconds. Slide it onto rice.'], ''],
  ['chicken-namban', 'Chicken namban', 'main', 30, 1, 'chicken', [['rice', 150], ['thigh', 200], ['egg', 100], ['onion', 50], ['starch', 18], ['oil', 15], ['mayo', 36], ['vinegar', 30], ['soy', 27], ['sugar', 14], ['mirin', 9]],
    ['Tartar sauce: microwave the chopped onion at 500 W for 40-50 seconds. Mash 1 boiled egg and mix with the onion, mayonnaise and a pinch each of salt, pepper and sugar (0.5 g).', 'Glaze: microwave vinegar, soy sauce, sugar and mirin at 500 W for 40 seconds. Pour it into a wide bowl.', 'Season the chicken with a pinch each of salt and pepper (0.5 g), coat it in starch, then dip it in the other egg, beaten.', 'IH 4: a thin layer of oil. Fry 3-4 minutes, turn, 3 more minutes until cooked through.', 'Put the hot chicken in the glaze for 15-20 seconds, turning it. Top with the tartar sauce.'], 'A big meal, and the most work. Good for a free day.'],
  ['gyudon', 'Gyudon', 'main', 15, 1, 'beef', [['rice', 200], ['beef', 130], ['onion', 100], ['soy', 27], ['mirin', 18], ['sake', 15], ['sugar', 3], ['ginger', 3], ['dashi', 1.5]],
    ['IH 4: boil 100 ml water with dashi, soy sauce, mirin, sake, sugar and ginger.', 'Add the sliced onion, lower the heat a little, lid on, 4-5 minutes until soft.', 'Lid off. Add the beef, separating the slices, 3-4 minutes until cooked.', 'Skim off any brown foam. Put it on rice.'], ''],
  ['garlic-butter-pork', 'Garlic butter pork, potatoes & mushrooms', 'main', 20, 1, 'pork', [['loin', 125], ['potato', 150], ['shimeji', 100], ['butter', 13], ['soy', 18], ['garlic', 5], ['oil', 4]],
    ['Cut the potato into 1.5 cm cubes. Microwave with 1 tbsp water, covered with a plate, at 500 W for 4 minutes. Drain.', 'IH 4: fry the potato and mushrooms in the oil 3-4 minutes until golden. Take them out.', 'Dry the pork, cut it into 2.5 cm squares, add a pinch each of salt and pepper (0.5 g). Fry with the garlic 1 minute on each side until no pink is left.', 'IH 2: put everything back, add butter and soy sauce, and toss 30 seconds.'], 'Rice is not counted here. 180 g cooked rice adds about 280 kcal.'],
  ['okonomiyaki', 'Okonomiyaki', 'main', 20, 1, 'egg', [['cabbage', 150], ['onion', 50], ['flour', 60], ['egg', 55], ['oil', 10], ['ketchup', 20], ['worcester', 15], ['soy', 5], ['honey', 5], ['mayo', 8]],
    ['Sauce: mix ketchup, Worcestershire sauce, soy sauce and honey.', 'Mix flour, 70 ml water, the egg and a pinch of salt (1 g) until smooth. Baking powder (1/4 tsp) makes it fluffier.', 'Fold in the finely cut cabbage and onion.', 'Medium-low heat: oil, then all the mix, about 2 cm thick. Don\'t press it. Lid on, 4-5 minutes.', 'Turn it over, lid on, 4-5 more minutes. Top with the sauce and mayonnaise.'], ''],
  ['tuscan-sausage-pasta', 'Creamy Tuscan sausage pasta', 'batch', 25, 2, 'sausage', [['pasta', 150], ['sausage', 120], ['creamcheese', 65], ['spinach', 100], ['parmesan', 30], ['garlic', 15], ['oil', 12]],
    ['IH 7-8: boil 1.5 l water with 1 tbsp salt. Cook the pasta 1 minute less than the pack says. Save 100 ml of the water.', 'IH 4-5: fry sliced sausages and garlic in the oil 3-4 minutes.', 'IH 2-3: add the cream cheese and 4 tbsp pasta water. Mash and stir 1-2 minutes until smooth.', 'Stir in the parmesan and 1/2 tsp black pepper, then the spinach, 1 minute.', 'IH 3-4: toss with the pasta 1 minute. Add more pasta water if it is thick.'], ''],
  ['bulgogi-pork', 'Korean soy-sesame bulgogi pork', 'batch', 20, 2, 'pork', [['rice', 400], ['pork', 225], ['negi', 100], ['garlic', 10], ['soy', 36], ['sugar', 9], ['sesame', 12], ['oil', 4]],
    ['Mix soy sauce, sugar, sesame oil and garlic with the pork. Leave it 5-10 minutes.', 'IH 5-6: heat the oil 1 minute.', 'Lay the pork flat and cook 2-3 minutes without moving it much.', 'Add sliced green onion, 1-2 minutes, until the pork is cooked and shiny. Eat on rice, with 1 tsp sesame seeds if you have them.'], ''],
  ['ayam-mentega', 'Ayam goreng mentega', 'batch', 25, 2, 'chicken', [['rice', 400], ['thigh', 275], ['onion', 100], ['garlic', 15], ['butter', 15], ['oil', 12], ['starch', 9], ['kecap', 40], ['soy', 18], ['worcester', 6], ['vinegar', 5]],
    ['Dry the chicken, add 1/4 tsp each of salt and pepper, and coat it lightly in starch.', 'Mix kecap manis, soy sauce, Worcestershire sauce and vinegar.', 'IH 5-6: heat the oil 1 minute. Cook the chicken 3-4 minutes on each side until cooked through. Take it out.', 'IH 4: melt the butter, fry garlic and onion 2 minutes.', 'Add the sauce, 30 seconds. Put the chicken back and toss 1-2 minutes.'], 'Pan-fried in a little oil. No kecap manis? Use 1 tbsp soy sauce and 1 tbsp sugar instead.'],
  ['ginger-pork', 'Pork & onion ginger stir-fry', 'batch', 15, 2, 'pork', [['rice', 400], ['pork', 225], ['onion', 100], ['ginger', 15], ['soy', 36], ['mirin', 18], ['sake', 15], ['oil', 12]],
    ['Mix ginger, soy sauce, mirin and sake.', 'IH 4-5: fry the sliced onion in the oil 3-4 minutes until soft. Push it to one side.', 'IH 5-6: spread out the pork and cook 2 minutes until it changes colour.', 'Pour in the sauce and stir 1-2 minutes until the pork is cooked and shiny. Eat with rice.'], ''],
];
const build = (mine) => ([id, name, kind, min, serves, main, ing, steps, note]) => ({ id, name, kind, min, serves, main, ing, steps, note, ...(mine ? { mine } : {}), ...nutrition(ing, serves) });
export const RECIPES = [...MINE.map(build(true)), ...R.map(build(false))];

// Everyday foods for one-tap logging: [name, kcal, protein, vegetable portions]
const F = {
  'Rice, noodles & bread': [['Bowl of rice', 235, 4, 0], ['Big bowl of rice', 345, 6, 0], ['Onigiri', 180, 4, 0], ['Slice of bread', 150, 5, 0], ['Sweet bread', 350, 7, 0], ['Sandwich', 300, 11, 0.5], ['Cup noodles', 360, 10, 0], ['Ramen (shop)', 700, 28, 0.5], ['Udon or soba (shop)', 400, 14, 0]],
  'Protein': [['Egg', 75, 6, 0], ['Tofu, half block', 110, 10, 0], ['Salad chicken', 120, 25, 0], ['Karaage, 3 pieces', 270, 16, 0], ['Grilled fish', 220, 20, 0], ['Yogurt', 90, 5, 0], ['Glass of milk', 130, 7, 0]],
  'Vegetables & fruit': [['Side salad', 40, 1, 1.5], ['Cooked vegetables', 60, 2, 1], ['Miso soup', 45, 3, 0.5], ['Banana', 95, 1, 1.5], ['Apple or mikan', 70, 0, 1.5]],
  'Full meals': [['Gyudon, normal', 700, 21, 0.5], ['Convenience store bento', 750, 25, 0.5], ['School cafeteria set', 750, 27, 1.5], ['Curry rice', 760, 18, 1], ['Burger & fries', 900, 28, 0.5], ['Pizza, 2 slices', 520, 22, 0.5]],
  'Snacks & drinks': [['Sweet drink', 200, 0, 0], ['Milk tea or latte', 160, 4, 0], ['Chocolate or cookies', 250, 3, 0], ['Chips', 330, 3, 0], ['Ice cream', 230, 4, 0], ['Beer', 150, 1, 0]],
};
export const FOODS = Object.fromEntries(Object.entries(F).map(([g, l]) => [g, l.map(([name, kcal, p, v]) => ({ name, kcal, p, v }))]));
// For food that is not in the list: a guess from how big the meal was.
export const SIZES = [
  { name: 'Snack', hint: 'a bun, a dessert, a rice ball', kcal: 200, p: 4, v: 0 },
  { name: 'Small meal', hint: 'you could still eat more', kcal: 400, p: 14, v: 0 },
  { name: 'Normal meal', hint: 'one plate or bowl, you were full', kcal: 650, p: 23, v: 0 },
  { name: 'Big or oily meal', hint: 'large size, fried, or very full', kcal: 950, p: 32, v: 0 },
];
export const STAFF_MEAL = { name: 'Staff meal (まかない)', kcal: 750, p: 28, v: 1 };
// Half the rice: about 90-125 g of cooked rice left out.
export const STAFF_HALF = { ...STAFF_MEAL, name: 'Staff meal (まかない), half rice', kcal: 600, p: 25, half: true };
