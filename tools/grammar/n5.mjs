import { G, C, O, B } from './g.mjs';

export default [
G('n5-wa', 'N は', 'as for N (topic)', 'N + は',
  'Marks what the sentence is about. Often confused with が: は = "talking about this…", が = "this one (and not another)". New information after は is the point of the sentence.',
  [['私は学生です。', 'I am a student.'], ['今日は暑いですね。', 'It is hot today, isn\'t it.']],
  [C('私＿＿田中です。', 'は|を|へ|で'), O('', '。', '兄は|毎朝|コーヒーを|飲みます', 0, '兄は|コーヒーを|毎朝|飲みます', '毎朝|兄は|コーヒーを|飲みます')]),

G('n5-ga', 'N が', 'subject marker (this one)', 'N + が',
  'Marks the subject, especially new information, question words (誰が, 何が) and with ある/いる/好き/分かる. A question word never takes は: 誰が来ましたか, not 誰は.',
  [['誰が来ましたか。', 'Who came?'], ['あそこに猫がいます。', 'There is a cat over there.']],
  [C('誰＿＿この絵をかきましたか。', 'が|は|を|で'), B('There is a bank near the station.', '駅の近くに|銀行が|あります', '銀行が|駅の近くに|あります')]),

G('n5-wo', 'N を', 'object marker', 'N + を + verb',
  'Marks what the action is done to. Also used for the place you pass through or leave: 公園を散歩する, 家を出る.',
  [['毎日新聞を読みます。', 'I read the newspaper every day.'], ['七時に家を出ます。', 'I leave home at seven.']],
  [C('朝ごはん＿＿食べましたか。', 'を|が|に|へ'), O('毎晩', '。', '公園を|犬と|散歩|します', 2, '犬と|公園を|散歩|します')]),

G('n5-ni', 'N に (time / destination)', 'at (a time), to (a place)', 'time + に / place + に + 行く・来る',
  'Points at an exact time or a destination. Relative times (今日, 毎日, 来週) take no に. 日曜日に is fine, 明日に is wrong.',
  [['六時に起きます。', 'I get up at six.'], ['来月、大阪に行きます。', 'I will go to Osaka next month.']],
  [C('毎朝七時＿＿起きます。', 'に|で|を|が'), B('I go to school by bus at eight.', '八時に|バスで|学校に|行きます', '八時に|学校に|バスで|行きます', 'バスで|八時に|学校に|行きます', 'バスで|学校に|八時に|行きます', '学校に|八時に|バスで|行きます', '学校に|バスで|八時に|行きます')]),

G('n5-de-place', 'N で (place of action)', 'at / in (where something happens)', 'place + で + action verb',
  'The place where an action happens. With ある/いる (existence) use に instead: 部屋にいる, but 部屋で勉強する.',
  [['図書館で勉強します。', 'I study at the library.'], ['駅の前で友だちに会いました。', 'I met my friend in front of the station.']],
  [C('レストラン＿＿晩ごはんを食べました。', 'で|に|を|へ'), O('きのう', '。', 'デパートで|かばんを|買い|ました', 1, 'かばんを|デパートで|買い|ました')]),

G('n5-de-means', 'N で (means)', 'by / with / in (a tool, a language)', 'N + で',
  'How you do something: transport, tools, languages. 電車で来た, はしで食べる, 日本語で話す.',
  [['はしでご飯を食べます。', 'I eat rice with chopsticks.'], ['日本語で話しましょう。', 'Let\'s talk in Japanese.']],
  [C('毎日自転車＿＿会社に行きます。', 'で|に|を|が'), B('Please write it in pencil.', 'えんぴつで|書いて|ください')]),

G('n5-he', 'N へ', 'toward (direction)', 'place + へ + 行く・来る・帰る',
  'Direction of movement, pronounced え. Mostly interchangeable with に for going places; へ feels like "toward".',
  [['来年、国へ帰ります。', 'I will go back to my country next year.'], ['どこへ行きますか。', 'Where are you going?']],
  [C('夏休みに北海道＿＿行きたいです。', 'へ|を|で|が'), O('', '。', '週末は|家族と|海へ|行きました', 2, '週末は|海へ|家族と|行きました')]),

G('n5-to', 'N と', 'and / with (a person)', 'N1 と N2 / person + と + verb',
  'Joins a complete list of nouns (A and B), or the person you do something with. It never joins verbs or sentences; for that use て-form.',
  [['パンと牛乳を買いました。', 'I bought bread and milk.'], ['友だちと映画を見ました。', 'I watched a movie with a friend.']],
  [C('母＿＿買い物に行きました。', 'と|を|へ|や'), B('I played tennis with my older brother.', '兄と|テニスを|しました', 'テニスを|兄と|しました')]),

G('n5-mo', 'N も', 'also / too', 'N + も (replaces は・が・を)',
  'Replaces は, が and を; with other particles it goes after them: 東京にも, 友だちとも. With a negative, 何も・誰も mean nothing / nobody.',
  [['私も学生です。', 'I am a student too.'], ['今日は何も食べていません。', 'I haven\'t eaten anything today.']],
  [C('田中さんは来ます。山田さん＿＿来ます。', 'も|を|に|で'), O('', '。', '冷蔵庫に|何も|あり|ません', 1)]),

G('n5-no', 'N の N', 'N\'s / of', 'N1 + の + N2',
  'Links two nouns: owner, belonging, type. 私の本, 日本語の先生 (a teacher of Japanese). It can also stand for a noun already known: これは私のです.',
  [['これは父の車です。', 'This is my father\'s car.'], ['あの赤いかばんは私のです。', 'That red bag is mine.']],
  [C('これは誰＿＿かさですか。', 'の|が|に|を'), B('She is my Japanese teacher.', 'あの人は|私の|日本語の|先生です')]),

G('n5-ka', '〜か', 'question marker', 'sentence + か',
  'Turns a polite sentence into a question. In casual speech the か is usually dropped and the voice rises instead. AかBか = A or B.',
  [['これはいくらですか。', 'How much is this?'], ['コーヒーか紅茶か、どちらがいいですか。', 'Which would you like, coffee or tea?']],
  [C('すみません、トイレはどこです＿＿。', 'か|ね|よ|を'), O('', 'か。', 'あなたは|どこから|来ました', 1)]),

G('n5-ne-yo', '〜ね / 〜よ', 'right? / I tell you', 'sentence + ね・よ',
  'ね asks the listener to agree with something both of you know. よ gives information the listener doesn\'t have. Using よ for shared knowledge can sound pushy.',
  [['今日は寒いですね。', 'It\'s cold today, isn\'t it.'], ['あの店は月曜日休みですよ。', 'That shop is closed on Mondays, you know.']],
  [C('（相手は知らない）この道を行くと駅に着きます＿＿。', 'よ|ね|か|の'), C('（二人とも見ている）きれいな花です＿＿。', 'ね|よ|か|を'), B('That movie was interesting, wasn\'t it?', 'あの映画は|おもしろかった|ですね')]),

G('n5-kara-made', 'N から N まで', 'from N to / until N', 'start + から + end + まで',
  'から = starting point (time or place), まで = end point. Work from 9 to 5: 九時から五時まで.',
  [['銀行は九時から三時までです。', 'The bank is open from nine to three.'], ['家から駅まで歩きます。', 'I walk from home to the station.']],
  [C('東京から大阪＿＿新幹線で行きます。', 'まで|から|より|を'), O('', '。', '月曜日から|金曜日まで|学校に|行きます', 1)]),

G('n5-ya', 'N や N', 'A, B and so on', 'N1 + や + N2 (+ など)',
  'Lists examples, not everything (と lists everything). Often ends with など.',
  [['机の上に本やノートがあります。', 'On the desk there are books, notebooks and so on.'], ['りんごやみかんなどを買いました。', 'I bought apples, oranges and such.']],
  [C('かばんの中にさいふ＿＿かぎなどがあります。', 'や|を|で|が'), B('I like sports such as soccer and baseball.', 'サッカーや|野球などの|スポーツが|好きです')]),

G('n5-desu', 'N です / N だ', 'is / am / are', 'N + です (polite) / だ (casual)',
  'The basic "is". だ is the plain form of です. In casual questions だ disappears: 学生？ not 学生だ？',
  [['田中さんは医者です。', 'Mr. Tanaka is a doctor.'], ['今日は休みだ。', 'Today is a day off.']],
  [C('今日は日曜日＿＿。', 'です|ます|いです|だです'), O('', '。', '私の|兄は|エンジニア|です', 2)]),

G('n5-dewanai', 'N じゃありません / ではない', 'is not', 'N + じゃありません・じゃないです / ではない',
  'Negative of です/だ. じゃ is spoken, では is written. な-adjectives work the same: 静かじゃない.',
  [['あの人は先生じゃありません。', 'That person is not a teacher.'], ['この部屋は静かではない。', 'This room is not quiet.']],
  [C('これは私のかさ＿＿。', 'じゃありません|くないです|ません|ないです'), B('Tomorrow is not a holiday.', '明日は|休み|じゃありません')]),

G('n5-deshita', 'N でした / だった', 'was', 'N + でした / だった; negative じゃありませんでした / じゃなかった',
  'Past of です/だ, also for な-adjectives: 元気でした. い-adjectives do NOT use でした: 寒かったです, never 寒いでした.',
  [['きのうは雨でした。', 'It was rainy yesterday.'], ['子どものころ、野球が好きだった。', 'As a child I liked baseball.']],
  [C('先週は休み＿＿。', 'でした|かったです|ました|ません'), O('', '。', '前の|仕事は|大変|でした', 1)]),

G('n5-masu', 'V ます', 'polite verb (do / will do)', 'ます-stem + ます',
  'Polite present / future. The same form covers habits (毎日飲みます) and plans (明日行きます).',
  [['毎朝ジョギングをします。', 'I go jogging every morning.'], ['明日、友だちが来ます。', 'A friend is coming tomorrow.']],
  [C('毎晩十一時に＿＿。', '寝ます|寝るます|寝ります|寝ませ'), B('I drink coffee every morning.', '毎朝|コーヒーを|飲みます', 'コーヒーを|毎朝|飲みます')]),

G('n5-masen', 'V ません', 'do not / will not', 'ます-stem + ません',
  'Polite negative. Casual: ない-form (行かない). たばこを吸いません = I don\'t smoke.',
  [['私はお酒を飲みません。', 'I don\'t drink alcohol.'], ['明日は会社に行きません。', 'I won\'t go to work tomorrow.']],
  [C('肉は＿＿。魚が好きです。', '食べません|食べます|食べました|食べましょう'), O('', '。', '日曜日は|どこへも|行き|ません', 1)]),

G('n5-mashita', 'V ました / ませんでした', 'did / did not', 'ます-stem + ました / ませんでした',
  'Polite past and past negative. Casual: た-form / なかった.',
  [['きのう映画を見ました。', 'I saw a movie yesterday.'], ['けさは何も食べませんでした。', 'I didn\'t eat anything this morning.']],
  [C('先週の土曜日、海に＿＿。', '行きました|行きます|行きません|行きましょう'), B('I didn\'t sleep much last night.', 'ゆうべは|あまり|寝ませんでした')]),

G('n5-i-adj', 'い-adjective (negative)', 'not ~', 'い-adj − い + くない(です)',
  'い-adjectives change their own ending: 高い → 高くない. Exception: いい → よくない. Don\'t say 高いじゃない.',
  [['この店はあまり高くないです。', 'This shop isn\'t very expensive.'], ['今日は天気がよくない。', 'The weather isn\'t good today.']],
  [C('このカレーはあまり＿＿です。', '辛くない|辛いじゃない|辛いない|辛くじゃない'), O('', '。', 'この|映画は|おもしろく|ないです', 2)]),

G('n5-i-adj-past', 'い-adjective (past)', 'was ~', 'い-adj − い + かった(です); negative くなかった',
  'Past is built into the adjective: 寒かったです. いい → よかった. Saying 寒いでした is a common mistake.',
  [['旅行は楽しかったです。', 'The trip was fun.'], ['テストは難しくなかった。', 'The test wasn\'t hard.']],
  [C('きのうはとても＿＿です。', '寒かった|寒いでした|寒くでした|寒いだった'), B('The party was really good.', 'パーティーは|とても|よかったです')]),

G('n5-na-adj', 'な-adjective', 'quiet, famous, … (な before a noun)', 'な-adj + な + N / な-adj + です',
  'Takes な before a noun (静かな町) and works like a noun before です (静かです, 静かじゃない, 静かでした). きれい and 嫌い look like い-adjectives but are な-adjectives.',
  [['ここは静かな町です。', 'This is a quiet town.'], ['この公園はきれいですね。', 'This park is pretty, isn\'t it.']],
  [C('京都は＿＿町です。', '有名な|有名の|有名い|有名'), O('', '。', 'あそこは|とても|にぎやかな|店です', 2)]),

G('n5-adj-te', '〜くて / 〜で (linking adjectives)', 'and (joining descriptions)', 'い-adj − い + くて / な-adj・N + で',
  'Joins two descriptions. 安くておいしい (cheap and tasty), 静かできれい. Don\'t use と to join adjectives.',
  [['この店は安くておいしいです。', 'This restaurant is cheap and tasty.'], ['彼女はきれいで親切です。', 'She is pretty and kind.']],
  [C('この部屋は広＿＿明るいです。', 'くて|いで|いと|くと'), B('My room is small and dark.', '私の部屋は|狭くて|暗いです')]),

G('n5-adverb', '〜く / 〜に (adverbs)', '~ly (how something is done)', 'い-adj − い + く / な-adj + に + verb',
  'Turns an adjective into an adverb: 早く起きる, 静かに話す, 暖かくする (make it warm). This is the 暖かく form that feels awkward in fast speech: drop い, add く.',
  [['もっと早く来てください。', 'Please come earlier.'], ['図書館では静かに話しましょう。', 'Let\'s talk quietly in the library.']],
  [C('寒いですから、部屋を＿＿しましょう。', '暖かく|暖かい|暖かくて|暖かいく'), C('字をもう少し＿＿書いてください。', 'きれいに|きれいく|きれいな|きれい'), O('', '。', '毎朝|六時に|早く|起きます', 2, '毎朝|早く|六時に|起きます')]),

G('n5-naru', '〜くなる / 〜になる', 'become ~', 'い-adj − い + くなる / な-adj・N + になる',
  'Shows a change. 寒くなりました (it got cold), 上手になりたい, 医者になる.',
  [['だんだん暖かくなりましたね。', 'It has gradually become warmer.'], ['将来、先生になりたいです。', 'I want to become a teacher in the future.']],
  [C('日本語が上手＿＿なりました。', 'に|く|な|で'), B('It got dark outside.', '外が|暗く|なりました')]),

G('n5-te-kudasai', 'V てください', 'please do', 'て-form + ください',
  'A polite request. For something softer: 〜てくださいませんか. Not used to superiors for big favors.',
  [['ここに名前を書いてください。', 'Please write your name here.'], ['ちょっと待ってください。', 'Please wait a moment.']],
  [C('すみません、もう一度＿＿ください。', '言って|言い|言う|言った'), O('', '。', 'この|荷物を|持って|ください', 2)]),

G('n5-te-iru', 'V ている', 'is ~ing / is in a state', 'て-form + いる',
  'Two uses: an action in progress (食べている), or a state that continues after a change (結婚している = is married, 知っている = know). Negative of 知っている is 知らない.',
  [['今、雨が降っています。', 'It is raining now.'], ['姉は銀行で働いています。', 'My older sister works at a bank.']],
  [C('田中さんの電話番号を＿＿か。', '知っています|知ります|知りています|知っていります'), B('My father is reading the newspaper now.', '父は今|新聞を|読んでいます')]),

G('n5-te-mo-ii', 'V てもいい', 'may / it\'s OK to', 'て-form + もいい(です)',
  'Gives or asks permission. 〜てもいいですか = may I…? Answer: はい、どうぞ / すみません、ちょっと…',
  [['ここで写真をとってもいいですか。', 'May I take photos here?'], ['もう帰ってもいいですよ。', 'You may go home now.']],
  [C('この辞書を＿＿もいいですか。', '使って|使い|使う|使った'), O('', 'か。', '窓を|開けても|いいです', 1)]),

G('n5-te-wa-ikenai', 'V てはいけない', 'must not', 'て-form + はいけない(ません)',
  'A strong rule: not allowed. Casual speech shortens ては to ちゃ: 入っちゃだめ.',
  [['ここでたばこを吸ってはいけません。', 'You must not smoke here.'], ['この部屋に入ってはいけない。', 'You must not enter this room.']],
  [C('テストのときは辞書を＿＿はいけません。', '見て|見る|見た|見'), B('You must not park here.', 'ここに|車を|止めては|いけません', '車を|ここに|止めては|いけません')]),

G('n5-te-kara', 'V てから', 'after doing', 'て-form + から',
  'Do A first, then B. Stresses the order. 手を洗ってから食べる.',
  [['手を洗ってから食べてください。', 'Please wash your hands before eating.'], ['宿題をしてから遊びます。', 'I\'ll play after doing my homework.']],
  [C('シャワーを＿＿から寝ます。', '浴びて|浴びる|浴びた|浴び'), O('', '。', '電話を|してから|友だちの家に|行きます', 1)]),

G('n5-te-sequence', 'V て、V て', 'do A, (then) B', 'て-form, て-form, final verb',
  'Links actions in time order. Only the last verb shows tense and politeness: 起きて、顔を洗って、出かけました.',
  [['朝起きて、シャワーを浴びて、会社に行きます。', 'I get up, take a shower and go to work.'], ['デパートに行って、くつを買いました。', 'I went to a department store and bought shoes.']],
  [C('駅で友だちに＿＿、いっしょに昼ごはんを食べました。', '会って|会い|会う|会った'), B('I went home, ate dinner and slept.', '家に帰って|晩ごはんを食べて|寝ました')]),

G('n5-tai', 'V たい', 'want to do', 'ます-stem + たい(です)',
  'Your own wish to do something. It conjugates like an い-adjective: 行きたくない, 行きたかった. For other people use 〜たがっている.',
  [['日本の映画が見たいです。', 'I want to see a Japanese movie.'], ['今日は何も食べたくない。', 'I don\'t want to eat anything today.']],
  [C('夏休みに沖縄へ＿＿です。', '行きたい|行くたい|行ったい|行きたく'), O('', '。', '将来|日本で|働き|たいです', 2, '日本で|将来|働き|たいです')]),

G('n5-hoshii', 'N がほしい', 'want (a thing)', 'N + が + ほしい(です)',
  'Wanting a thing (たい is for actions). The thing takes が. Like an い-adjective: ほしくない, ほしかった.',
  [['新しいパソコンがほしいです。', 'I want a new computer.'], ['子どものころ、犬がほしかった。', 'As a child I wanted a dog.']],
  [C('誕生日に何＿＿ほしいですか。', 'が|へ|に|で'), B('I want a bigger room.', 'もっと|広い部屋が|ほしいです')]),

G('n5-mashou', 'V ましょう', 'let\'s', 'ます-stem + ましょう',
  'Suggests doing something together, or offers help: 持ちましょうか (shall I carry it?). Casual: volitional (行こう).',
  [['いっしょに帰りましょう。', 'Let\'s go home together.'], ['荷物を持ちましょうか。', 'Shall I carry your bag?']],
  [C('いっしょに＿＿ましょう。', '帰り|帰る|帰って|帰ら'), O('', '。', '駅の前で|三時に|会い|ましょう', 1, '三時に|駅の前で|会い|ましょう')]),

G('n5-masenka', 'V ませんか', 'won\'t you…? (invitation)', 'ます-stem + ませんか',
  'A polite invitation that leaves room to say no. Softer than ましょう. Answer: いいですね / ちょっと…',
  [['週末、いっしょに映画を見ませんか。', 'Would you like to see a movie together this weekend?'], ['お茶でも飲みませんか。', 'How about some tea?']],
  [C('いっしょに映画を＿＿ませんか。', '見|見る|見て|見た'), B('Won\'t you come to my house on Sunday?', '日曜日|うちに|来ませんか', 'うちに|日曜日|来ませんか')]),

G('n5-ni-iku', 'V に行く', 'go (somewhere) to do', 'ます-stem / する-noun + に + 行く・来る・帰る',
  'The purpose of going. 食べに行く, 買い物に行く. Use the ます-stem, not the dictionary form: 食べるに行く is wrong.',
  [['友だちとすしを食べに行きました。', 'I went to eat sushi with a friend.'], ['日本へ日本語を勉強しに来ました。', 'I came to Japan to study Japanese.']],
  [C('デパートへくつを＿＿に行きます。', '買い|買う|買って|買った'), O('', '。', '週末|海へ|泳ぎに|行きます', 2, '週末|泳ぎに|海へ|行きます', '海へ|週末|泳ぎに|行きます', '海へ|泳ぎに|週末|行きます', '泳ぎに|週末|海へ|行きます', '泳ぎに|海へ|週末|行きます')]),

G('n5-mae-ni', 'V る前に / N の前に', 'before', 'dictionary form + 前に / N + の + 前に',
  'Always the dictionary (non-past) form before 前に, even about the past: 寝る前に歯をみがいた.',
  [['寝る前に歯をみがきます。', 'I brush my teeth before going to bed.'], ['食事の前に手を洗いましょう。', 'Let\'s wash our hands before the meal.']],
  [C('日本に＿＿前に、少し日本語を勉強しました。', '来る|来た|来て|来ない'), B('I read a book before going to sleep.', '寝る前に|本を|読みます', '本を|寝る前に|読みます')]),

G('n5-ato-de', 'V た後で / N の後で', 'after', 'た-form + 後で / N + の + 後で',
  'Always the た-form before 後で. 仕事の後で = after work.',
  [['仕事が終わった後で、飲みに行きましょう。', 'Let\'s go for a drink after work is over.'], ['授業の後で先生に質問しました。', 'I asked the teacher a question after class.']],
  [C('ご飯を＿＿後で、薬を飲んでください。', '食べた|食べる|食べて|食べない'), O('', '。', '映画を|見た|後で|食事をしました', 2)]),

G('n5-kara-reason', '〜から (reason)', 'because / so', 'plain or polite sentence + から',
  'Gives a reason, usually your own judgment: 寒いから窓を閉めて. な-adjectives and nouns need だ: 休みだから.',
  [['雨が降っているから、タクシーで行きましょう。', 'It\'s raining, so let\'s take a taxi.'], ['明日は休みだから、ゆっくり寝ます。', 'Tomorrow is a day off, so I\'ll sleep in.']],
  [C('今日は日曜日＿＿、会社は休みです。', 'だから|なから|のから|でから'), B('I\'m tired, so I\'ll go to bed early.', '疲れたから|早く|寝ます')]),

G('n5-ga-but', '〜が (but)', 'but / and (soft)', 'sentence + が, sentence',
  'Links two opposite ideas, a bit more formal than けど. Also softens an opening: すみませんが…',
  [['この店はおいしいですが、高いです。', 'This restaurant is good, but expensive.'], ['すみませんが、ちょっと手伝ってください。', 'Excuse me, but please help me a little.']],
  [C('日本語は難しいです＿＿、おもしろいです。', 'が|から|と|を'), O('', '。', '行きたいですが|時間が|あり|ません', 0)]),

G('n5-demo', 'でも / けど', 'but (start of sentence / casual)', 'でも、sentence / sentence + けど',
  'でも starts a new sentence (Sentence. でも, …). けど is the casual version of が inside one sentence.',
  [['この服はかわいいです。でも、高いです。', 'These clothes are cute. But they\'re expensive.'], ['行きたいけど、お金がない。', 'I want to go, but I have no money.']],
  [C('この部屋は狭いです。＿＿、駅から近いです。', 'でも|だから|そして|それに'), B('I studied, but I didn\'t pass.', '勉強したけど|合格|しなかった')]),

G('n5-tari', 'V たり V たりする', 'do things like A and B', 'た-form + り, た-form + り + する',
  'Gives examples of activities, not a full list. The last part needs する: 見たり読んだりしました.',
  [['週末は掃除をしたり洗濯をしたりします。', 'On weekends I do things like cleaning and laundry.'], ['休みの日は本を読んだり映画を見たりしました。', 'On my day off I read books, watched movies and so on.']],
  [C('日曜日は買い物をし＿＿、友だちに会ったりします。', 'たり|て|ながら|ても'), O('', '。', '音楽を聞いたり|ゲームをしたり|して|遊びました', 1)]),

G('n5-ta-koto-ga-aru', 'V たことがある', 'have done (experience)', 'た-form + ことがある',
  'Life experience: have you ever…? Not for something done this morning (just use た).',
  [['富士山に登ったことがあります。', 'I have climbed Mt. Fuji.'], ['すしを食べたことがありますか。', 'Have you ever eaten sushi?']],
  [C('私は一度も飛行機に＿＿ことがありません。', '乗った|乗る|乗って|乗り'), B('I have been to Kyoto twice.', '京都へ|二回|行ったことが|あります', '二回|京都へ|行ったことが|あります')]),

G('n5-naide-kudasai', 'V ないでください', 'please don\'t', 'ない-form + でください',
  'A polite request not to do something.',
  [['ここで写真をとらないでください。', 'Please don\'t take photos here.'], ['心配しないでください。', 'Please don\'t worry.']],
  [C('授業中は携帯電話を＿＿でください。', '使わない|使って|使う|使った'), O('', '。', 'この|ドアを|開けないで|ください', 2)]),

G('n5-nakereba', 'V なければならない', 'must / have to', 'ない-form − い + ければならない(なりません)',
  'Obligation. Casual speech shortens it: 行かなきゃ, 行かなくちゃ. 〜なければいけない means the same.',
  [['明日は早く起きなければなりません。', 'I have to get up early tomorrow.'], ['薬を飲まなければいけない。', 'I have to take my medicine.']],
  [C('レポートは金曜日までに＿＿なりません。', '出さなければ|出さないで|出さなくて|出さずに'), B('I have to go to the hospital today.', '今日|病院へ|行かなければ|なりません', '病院へ|今日|行かなければ|なりません')]),

G('n5-nakutemo-ii', 'V なくてもいい', 'don\'t have to', 'ない-form − い + くてもいい(です)',
  'No obligation. The opposite of なければならない.',
  [['明日は来なくてもいいです。', 'You don\'t have to come tomorrow.'], ['くつをぬがなくてもいいですよ。', 'You don\'t need to take your shoes off.']],
  [C('時間がありますから、急が＿＿。', 'なくてもいいです|なければなりません|てはいけません|ましょう'), O('', '。', '全部|食べなくても|いい|ですよ', 1)]),

G('n5-tsumori', 'V つもり', 'plan / intend to', 'dictionary form・ない-form + つもり(です)',
  'Your own firm plan. For "I plan not to", ないつもり is more natural than つもりはない (which is a strong denial).',
  [['来年、日本の大学に入るつもりです。', 'I plan to enter a Japanese university next year.'], ['今夜はお酒を飲まないつもりです。', 'I don\'t intend to drink tonight.']],
  [C('夏休みは国へ＿＿つもりです。', '帰る|帰って|帰り|帰った'), B('I plan to buy a car next year.', '来年|車を|買う|つもりです', '車を|来年|買う|つもりです')]),

G('n5-ga-suki', 'N が好き / 上手 / 分かる', 'like / good at / understand (takes が)', 'N + が + 好き・嫌い・上手・下手・分かる・できる',
  'These words take が for their object, not を. 日本語が分かる, 料理が上手. A very common mix-up when speaking by feel.',
  [['私はサッカーが好きです。', 'I like soccer.'], ['姉は料理が上手です。', 'My older sister is good at cooking.']],
  [C('英語＿＿分かりますか。', 'が|を|へ|に'), O('', '。', '弟は|ピアノが|とても|上手です', 1)]),

G('n5-aru-iru', 'ある / いる', 'there is / have', 'thing + がある / person・animal + がいる',
  'ある for things and plants, いる for people and animals. Also "have": 兄が二人いる, お金がない.',
  [['教室に学生が十人います。', 'There are ten students in the classroom.'], ['明日、テストがあります。', 'There is a test tomorrow.']],
  [C('公園に犬が＿＿。', 'います|あります|です|します'), C('冷蔵庫にビールが＿＿。', 'あります|います|です|なります'), B('I have one younger sister.', '妹が|一人|います')]),

G('n5-ni-aru', '(place) に N がある / N は (place) にある', 'there is N at / N is at', 'place + に + N + がある / N + は + place + にある',
  'Two word orders: focus on the place (机の上に本がある) or on the thing (本は机の上にある). Both use に for the place.',
  [['駅の前に大きいスーパーがあります。', 'There is a big supermarket in front of the station.'], ['トイレは二階にあります。', 'The toilet is on the second floor.']],
  [C('かぎはかばんの中＿＿あります。', 'に|で|を|へ'), O('', '。', '私の家の|近くに|コンビニが|あります', 2)]),

G('n5-yori', 'A は B より / A のほうが', 'A is more ~ than B', 'A は B より ~ / B より A のほうが ~',
  'Comparisons. AとBとどちらが…? → Aのほうが…. より marks the thing you compare against.',
  [['東京は大阪より大きいです。', 'Tokyo is bigger than Osaka.'], ['バスより電車のほうが速いです。', 'The train is faster than the bus.']],
  [C('肉と魚とどちらが好きですか。…魚の＿＿が好きです。', 'ほう|より|ぐらい|だけ'), B('Summer is hotter than spring.', '夏は|春より|暑いです')]),

G('n5-ichiban', '〜で一番', 'the most ~ in / of', 'group + で + 一番 + adj',
  'Superlative. 日本で一番高い山, クラスで一番背が高い. Question: 何が一番…? / どれが一番…?',
  [['富士山は日本で一番高い山です。', 'Mt. Fuji is the highest mountain in Japan.'], ['果物の中で何が一番好きですか。', 'Which fruit do you like best?']],
  [C('家族＿＿一番背が高いのは父です。', 'で|に|を|が'), O('', '。', 'クラスで|一番|速く|走れるのは田中さんです', 1)]),

G('n5-mou-mada', 'もう / まだ', 'already / not yet, still', 'もう + past / まだ + ていない; まだ + positive = still',
  'もう食べました = already ate. "Not yet" is まだ食べていません, not まだ食べませんでした. まだ with a positive = still.',
  [['もう宿題をしましたか。', 'Have you done your homework already?'], ['いいえ、まだしていません。', 'No, not yet.']],
  [C('昼ごはんはもう食べましたか。…いいえ、まだ＿＿。', '食べていません|食べませんでした|食べました|食べません'), B('It is still raining.', '雨が|まだ|降っています')]),

G('n5-dake', 'N だけ', 'only / just', 'N + だけ',
  'Limits something with a neutral feeling. Positive verb: 一つだけ買った. Compare しか〜ない (only, with a "not enough" feeling).',
  [['朝はコーヒーだけ飲みます。', 'In the morning I only drink coffee.'], ['このことは君だけに話します。', 'I\'m telling only you about this.']],
  [C('ひらがな＿＿書けます。漢字はまだ書けません。', 'だけ|しか|でも|まで'), O('', '。', '少し|だけ|休んでも|いいですか', 1)]),

G('n5-shika', 'N しか〜ない', 'only (and no more)', 'N + しか + negative verb',
  'Always with a negative verb. Feels like "not more than": 千円しかない = I only have 1,000 yen (not enough).',
  [['財布に百円しかありません。', 'I only have 100 yen in my wallet.'], ['日本語は少ししか話せません。', 'I can only speak a little Japanese.']],
  [C('きのうは三時間＿＿寝ませんでした。', 'しか|だけ|でも|ずつ'), B('Only one person came.', '一人|しか|来ませんでした')]),

G('n5-toki', '〜とき', 'when / at the time', 'plain form・い-adj・な-adj+な・N+の + とき',
  'Before とき: 子どものとき, 暇なとき, 寒いとき. The tense before とき tells the order: 日本に来るとき (on the way) vs 来たとき (after arriving).',
  [['子どものとき、よく川で遊びました。', 'When I was a child I often played in the river.'], ['暇なとき、何をしますか。', 'What do you do when you have free time?']],
  [C('学生＿＿とき、よく図書館で勉強しました。', 'の|な|だ|に'), O('', '。', '寒い|ときは|温かいスープを|飲みます', 1)]),

G('n5-nagara', 'V ながら', 'while doing', 'ます-stem + ながら',
  'One person does two things at once. The main action comes last: 音楽を聞きながら勉強する (studying is the main thing).',
  [['音楽を聞きながら勉強します。', 'I study while listening to music.'], ['歩きながら携帯電話を見ないでください。', 'Please don\'t look at your phone while walking.']],
  [C('テレビを見＿＿ご飯を食べます。', 'ながら|たり|ましょう|ませんか'), B('I work while studying at school.', '学校で|勉強しながら|働いています', '勉強しながら|学校で|働いています')]),

G('n5-deshou', '〜でしょう / だろう', 'probably / right?', 'plain form (N・な-adj without だ) + でしょう',
  'A guess (明日は雨でしょう) or, with rising voice, checking with the listener (でしょう？ = right?).',
  [['明日は晴れるでしょう。', 'It will probably be sunny tomorrow.'], ['田中さんはもう帰ったでしょう。', 'Mr. Tanaka has probably gone home already.']],
  [C('あの人はたぶん学生＿＿。', 'でしょう|だでしょう|のでしょう|なでしょう'), O('', '。', '午後から|雨が|降る|でしょう', 2, '雨が|午後から|降る|でしょう')]),

G('n5-no-ga-suki', 'V のが好き / V のは', 'like doing (turning a verb into a noun)', 'plain form + の + が好き・が上手・は難しい',
  'の turns a verb phrase into a noun, so it can be liked, be hard, etc.: 泳ぐのが好き, 漢字を覚えるのは大変.',
  [['私は料理を作るのが好きです。', 'I like cooking.'], ['漢字を覚えるのは大変です。', 'Memorizing kanji is hard.']],
  [C('私は絵をかく＿＿が好きです。', 'の|を|もの|が'), B('My mother is good at singing.', '母は|歌を歌うのが|上手です')]),

G('n5-kosoado', 'この・その・あの・どの', 'this / that / that over there / which', 'こ・そ・あ・ど + の + N (これ・ここ・こちら…)',
  'こ = near me, そ = near you (or just mentioned), あ = far from both, ど = which. この/その need a noun after them; これ/それ stand alone.',
  [['この本はおもしろいです。', 'This book is interesting.'], ['その話はもう聞きました。', 'I have already heard that story.']],
  [C('＿＿かばんはあなたのですか。（相手の近く）', 'その|それ|そこ|そっち'), O('', 'か。', 'あの|建物は|何|です', 1)]),

G('n5-question-words', '何か / 誰か / どこか', 'something / someone / somewhere', 'question word + か; + も + negative = nothing',
  'か makes "some": 何か食べたい. も with a negative makes "no": 何も食べない, 誰もいない, どこへも行かない.',
  [['何か飲みたいです。', 'I want to drink something.'], ['日曜日はどこへも行きませんでした。', 'I didn\'t go anywhere on Sunday.']],
  [C('教室に誰＿＿いますか。…いいえ、誰もいません。', 'か|も|が|は'), B('I want to eat something warm.', '何か|温かいものが|食べたいです')]),

G('n5-ni-naru-adj-noun', '〜にする (decide on)', 'I\'ll have / decide on N', 'N + にする',
  'Choosing: 私はコーヒーにします (I\'ll have coffee). Also 部屋をきれいにする (make the room clean).',
  [['私はカレーにします。', 'I\'ll have the curry.'], ['会議は来週の月曜日にしましょう。', 'Let\'s set the meeting for next Monday.']],
  [C('飲み物は何＿＿しますか。', 'に|が|で|へ'), O('', '。', '旅行は|京都に|する|ことにしました', 1)]),
];
