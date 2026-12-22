import { G, C, O, B } from './g.mjs';

export default [
G('n4-potential', 'Potential form (〜える・〜られる)', 'can do', 'う-verb: 書く→書ける / る-verb: 食べる→食べられる / する→できる / 来る→来られる',
  'The object often switches to が: 漢字が読める. Casual speech drops ら (食べれる, ら抜き); fine in conversation, but tests and writing use 食べられる.',
  [['私は漢字が少し読めます。', 'I can read a few kanji.'], ['明日は早く来られますか。', 'Can you come early tomorrow?']],
  [C('日本語の新聞が＿＿ようになりたいです。', '読める|読まれる|読ませる|読もう'), C('朝は忙しくて、朝ごはんが＿＿。', '食べられない|食べさせない|食べさせられない|食べよう'), B('I can swim 100 meters.', '百メートル|泳ぐ|ことができます')]),

G('n4-koto-ga-dekiru', 'V ことができる', 'be able to (formal)', 'dictionary form + ことができる',
  'Same meaning as the potential form, a little more formal or written. Also "is possible / allowed": ここでは写真をとることができます.',
  [['このカードで切符を買うことができます。', 'You can buy tickets with this card.'], ['兄はピアノをひくことができる。', 'My brother can play the piano.']],
  [C('この図書館では一度に五冊まで借りる＿＿ができます。', 'こと|の|もの|ところ'), O('', '。', '彼は|三か国語を|話すことが|できる', 2)]),

G('n4-volitional', 'Volitional (〜おう・〜よう)', 'let\'s (casual) / I\'ll', 'う-verb: 行く→行こう / る-verb: 食べる→食べよう / する→しよう / 来る→来よう',
  'Casual "let\'s": そろそろ帰ろう. It is the plain form of ましょう.',
  [['疲れたね。ちょっと休もう。', 'I\'m tired. Let\'s take a short break.'], ['今度いっしょに飲みに行こうよ。', 'Let\'s go for drinks together sometime.']],
  [C('時間がないから、急ご＿＿。', 'う|よう|ろう|おう'), C('もう遅いから、そろそろ＿＿か。', '帰ろう|帰よう|帰りよう|帰るよう'), B('Let\'s eat lunch together.', 'いっしょに|昼ごはんを|食べよう', '昼ごはんを|いっしょに|食べよう')]),

G('n4-you-to-omou', 'V (よ)うと思う', 'I\'m thinking of doing', 'volitional + と思う(思っている)',
  'A plan you are considering. 〜と思っています sounds like a longer-held plan. Compare つもり (firmer).',
  [['夏休みに北海道へ行こうと思っています。', 'I\'m thinking of going to Hokkaido in summer.'], ['今日は早く寝ようと思う。', 'I think I\'ll go to bed early today.']],
  [C('来年、車を＿＿と思っています。', '買おう|買う|買った|買って'), O('', '。', '大学を卒業したら|日本で|働こうと|思っています', 2)]),

G('n4-to-cond', 'V と (conditional)', 'when / whenever (always follows)', 'dictionary form + と',
  'For natural results, machines, directions and habits: 春になると暖かくなる, この道をまっすぐ行くと駅がある. The second half can\'t be a request or wish.',
  [['このボタンを押すと、水が出ます。', 'When you press this button, water comes out.'], ['右に曲がると、銀行があります。', 'If you turn right, there is a bank.']],
  [C('春に＿＿、桜がさきます。', 'なると|なったと|なろうと|なれと'), B('If you go straight, you will see the station.', 'まっすぐ|行くと|駅が見えます')]),

G('n4-ba', 'V ば', 'if', 'う-verb: 行く→行けば / る-verb: 見る→見れば / い-adj: 安い→安ければ / N・な-adj: なら(ば)',
  'General condition; focuses on what is needed for the result: 練習すれば上手になる. 〜ばよかった = I wish I had.',
  [['安ければ買います。', 'If it\'s cheap, I\'ll buy it.'], ['もっと早く出れば、間に合ったのに。', 'If I had left earlier, I would have made it.']],
  [C('毎日練習＿＿、上手になりますよ。', 'すれば|しれば|するば|したれば'), C('天気が＿＿、山に登りましょう。', 'よければ|いいければ|よいば|いければ'), O('', '。', '分からなければ|いつでも|聞いて|ください', 0)]),

G('n4-tara', 'V たら', 'if / when / after', 'た-form + ら (い-adj: 安かったら / N: 雨だったら)',
  'The most flexible conditional; the second half can be a request, plan or wish. Also "once / after": 家に着いたら電話して.',
  [['駅に着いたら、電話してください。', 'Please call me when you get to the station.'], ['雨だったら、試合は中止です。', 'If it rains, the game is cancelled.']],
  [C('大学を＿＿たら、日本で働きたいです。', '卒業し|卒業する|卒業して|卒業'), B('If you have time, please help me.', '時間が|あったら|手伝ってください')]),

G('n4-nara', 'N・V なら', 'if (it\'s about) / if that\'s the case', 'N・plain form + なら',
  'Picks up a topic the other person mentioned and gives advice: 京都に行くなら、秋がいいですよ. The action after なら can come before the condition.',
  [['京都に行くなら、新幹線が便利ですよ。', 'If you are going to Kyoto, the shinkansen is convenient.'], ['日本語の辞書なら、この本がいいです。', 'If it\'s a Japanese dictionary you want, this one is good.']],
  [C('パソコンを＿＿なら、駅前の店が安いですよ。', '買う|買って|買い|買えば'), O('', '。', 'ラーメン|なら|あの店が|おいしい', 1)]),

G('n4-passive', 'Passive (〜れる・〜られる)', 'be done (to)', 'う-verb: 書く→書かれる / る-verb: 食べる→食べられる / する→される / 来る→来られる',
  'The person affected becomes the subject; the doer takes に: 先生に褒められた. Japanese often uses it for something annoying that happened to you: 雨に降られた (got rained on).',
  [['弟にケーキを食べられました。', 'My little brother ate my cake (and I\'m upset).'], ['この寺は八百年前に建てられました。', 'This temple was built 800 years ago.']],
  [C('子どものころ、よく母＿＿しかられました。', 'に|を|が|で'), C('電車の中で、知らない人に足を＿＿。', '踏まれました|踏みました|踏ませました|踏めました'), B('I was praised by my teacher.', '先生に|ほめられ|ました')]),

G('n4-causative', 'Causative (〜せる・〜させる)', 'make / let someone do', 'う-verb: 行く→行かせる / る-verb: 食べる→食べさせる / する→させる / 来る→来させる',
  'Making or letting someone do something; the person usually takes に (or を with intransitive verbs). 〜させてください = please let me.',
  [['母は弟に野菜を食べさせました。', 'Mom made my brother eat vegetables.'], ['子どもを公園で遊ばせました。', 'I let the children play in the park.']],
  [C('部長は新人にコピーを＿＿。', 'させました|されました|させられました|しられました'), O('', '。', '先生は|学生に|作文を|書かせた', 3, '先生は|作文を|学生に|書かせた')]),

G('n4-causative-passive', 'Causative-passive (〜させられる)', 'be made to do', 'う-verb: 行く→行かされる(行かせられる) / る-verb: 食べる→食べさせられる / する→させられる',
  'Being forced to do something you didn\'t want: 飲み会で歌わされた.',
  [['子どものころ、毎日ピアノを練習させられました。', 'As a child I was made to practice piano every day.'], ['飲み会で歌を歌わされた。', 'I was made to sing at the drinking party.']],
  [C('きのうは店長に三時間も残業＿＿。', 'させられました|させました|されました|しました'), B('I was made to wait for an hour.', '一時間も|待たされ|ました')]),

G('n4-sou-look', '〜そう (looks like)', 'looks ~ / about to', 'ます-stem・い-adj − い・な-adj + そう(だ) / いい→よさそう / ない→なさそう',
  'Your guess from what you see: おいしそう, 雨が降りそう. Not for things that are obvious at a glance: きれいそう is odd for a clearly pretty thing.',
  [['このケーキはおいしそうですね。', 'This cake looks delicious.'], ['今にも雨が降りそうです。', 'It looks like it\'s about to rain.']],
  [C('あの人は元気＿＿ですね。', 'そう|そうな|ような|みたいな'), C('このかばんは＿＿です。', 'よさそう|いいそう|よそう|いさそう'), O('', '。', '彼は|とても|うれし|そうだった', 3)]),

G('n4-sou-hear', '〜そうだ (I heard)', 'I heard that / they say', 'plain form + そうだ',
  'Reporting what you heard or read: 天気予報によると、明日は雨だそうです. Plain form before そう, unlike the "looks" そう.',
  [['天気予報によると、明日は雪が降るそうです。', 'According to the forecast, it will snow tomorrow.'], ['田中さんは来月結婚するそうだ。', 'I heard Mr. Tanaka is getting married next month.']],
  [C('ニュースによると、あの店は来月閉まる＿＿。', 'そうです|そうな|ようで|らしく'), B('I heard that this restaurant is famous.', 'この店は|有名だ|そうです')]),

G('n4-you-da', '〜ようだ', 'it seems / it looks like', 'plain form (N + の, な-adj + な) + ようだ',
  'A guess based on what you notice yourself. Also "like": 夢のような話 (a story like a dream). More formal than みたい.',
  [['だれも出ない。留守のようだ。', 'Nobody answers. It seems they\'re out.'], ['まるで夢のような一日でした。', 'It was a day just like a dream.']],
  [C('電気が消えているから、もう寝た＿＿だ。', 'よう|ようで|らしく|みたいに'), O('', '。', 'あの人は|この町の人では|ない|ようです', 3)]),

G('n4-mitai', '〜みたい', 'seems / like (casual)', 'plain form (N・な-adj without な) + みたい(だ)',
  'Casual version of ようだ. N + みたい: 子どもみたい (like a child). Before a noun: みたいな.',
  [['外は寒いみたいだね。', 'It seems cold outside.'], ['彼は子どもみたいに笑った。', 'He laughed like a child.']],
  [C('あの二人はけんかした＿＿だよ。', 'みたい|みたいな|ように|そうな'), B('This tastes like chocolate.', 'これは|チョコレート|みたいな味がする')]),

G('n4-rashii', '〜らしい', 'apparently / typical of', 'plain form (N・な-adj without だ) + らしい',
  'Information from others (more distant than そうだ). N + らしい also means "typical of": 男らしい, 春らしい天気.',
  [['あの店はもうすぐ閉店するらしい。', 'Apparently that store is closing soon.'], ['今日は春らしい暖かい日ですね。', 'Today is a warm, spring-like day.']],
  [C('うわさによると、あの二人は付き合っている＿＿。', 'らしい|そうな|ような|みたいな'), O('', '。', '彼は|会社を|やめた|らしい', 3)]),

G('n4-te-shimau', 'V てしまう', 'end up / finish completely', 'て-form + しまう (casual: 〜ちゃう・〜じゃう)',
  'Two feelings: regret (財布をなくしてしまった) or finishing completely (全部読んでしまった). In speech: 忘れちゃった, 飲んじゃった.',
  [['電車にかさを忘れてしまいました。', 'I left my umbrella on the train (unfortunately).'], ['宿題はもう全部やってしまった。', 'I\'ve already finished all my homework.']],
  [C('大事な書類をなくして＿＿。どうしよう…', 'しまいました|おきました|みました|ありました'), B('I ended up eating too much.', '食べすぎて|しまい|ました')]),

G('n4-te-oku', 'V ておく', 'do in advance / leave as is', 'て-form + おく (casual: 〜とく)',
  'Doing something to prepare: 旅行の前にホテルを予約しておく. Or leaving something as it is: 窓を開けておいて.',
  [['パーティーの前に飲み物を買っておきます。', 'I\'ll buy drinks before the party.'], ['暑いから、窓を開けておいてください。', 'It\'s hot, so please leave the window open.']],
  [C('お客さんが来る前に、部屋を掃除して＿＿。', 'おきます|あります|いります|みえます'), O('', '。', '旅行の前に|ホテルを|予約して|おいた', 2, 'ホテルを|旅行の前に|予約して|おいた')]),

G('n4-te-miru', 'V てみる', 'try doing (and see)', 'て-form + みる',
  'Doing something to see what it\'s like: 食べてみる, 着てみてもいいですか. Not "try hard" (that is ようとする).',
  [['この服を着てみてもいいですか。', 'May I try on these clothes?'], ['一度富士山に登ってみたい。', 'I\'d like to try climbing Mt. Fuji once.']],
  [C('この料理、おいしいよ。食べて＿＿。', 'みて|あって|おる|ある'), B('I tried asking the teacher.', '先生に|聞いて|みました')]),

G('n4-te-aru', 'V てある', 'has been done (and stays)', 'transitive て-form + ある; object usually が',
  'The result of someone\'s action is still there: 窓が開けてある (someone opened it, it\'s open). Compare 窓が開いている (just open).',
  [['黒板に名前が書いてあります。', 'A name is written on the blackboard.'], ['ビールは冷蔵庫に冷やしてあるよ。', 'The beer has been put in the fridge to chill.']],
  [C('机の上にメモが置いて＿＿。', 'あります|います|おきます|みます'), O('', '。', '壁に|カレンダーが|はって|あります', 2)]),

G('n4-te-iku-kuru', 'V ていく / V てくる', 'go on ~ing / start to, come ~ing', 'て-form + いく・くる',
  'Movement or change over time. くる = toward now/me (暖かくなってきた = has started getting warm), いく = away into the future (増えていく).',
  [['だんだん寒くなってきましたね。', 'It\'s gradually gotten colder.'], ['これから日本に住む外国人は増えていくでしょう。', 'From now on the number of foreigners living in Japan will keep growing.']],
  [C('最近、日本語が分かるようになって＿＿。', 'きました|いきました|おきました|みました'), B('I\'ll buy some juice and come back.', 'ジュースを|買って|きます')]),

G('n4-ageru', 'あげる', 'give (to someone else)', 'giver は receiver に N を あげる',
  'Giving to someone other than you (or your side). For you receiving, use くれる. To superiors: さしあげる; to animals and plants: やる.',
  [['友だちに誕生日のプレゼントをあげました。', 'I gave my friend a birthday present.'], ['花に水をやりました。', 'I watered the flowers.']],
  [C('私は妹に本を＿＿。', 'あげました|くれました|くださいました|ください'), O('', '。', '先生に|旅行の|おみやげを|さしあげました', 2)]),

G('n4-kureru', 'くれる', 'give (to me / my side)', 'giver は (私に) N を くれる',
  'Someone gives to you or your family. Saying 友だちが私にあげた is a common mistake: it must be くれた. Polite: くださる.',
  [['友だちが私にケーキをくれました。', 'My friend gave me a cake.'], ['先生が辞書をくださいました。', 'The teacher gave me a dictionary.']],
  [C('母が私に手紙を＿＿。', 'くれました|あげました|やりました|さしあげました'), B('My older brother gave me a watch.', '兄が|時計を|くれました')]),

G('n4-morau', 'もらう', 'receive', 'receiver は giver に・から N を もらう',
  'From the receiver\'s side. Polite: いただく. 友だちにもらった = I got it from a friend.',
  [['父から時計をもらいました。', 'I got a watch from my father.'], ['先生に本をいただきました。', 'I received a book from my teacher.']],
  [C('私は姉＿＿かばんをもらいました。', 'に|を|が|へ'), O('', '。', '誕生日に|友だちから|花を|もらった', 1, '友だちから|誕生日に|花を|もらった', '誕生日に|花を|友だちから|もらった')]),

G('n4-te-ageru', 'V てあげる', 'do something for someone', 'て-form + あげる',
  'Doing a favor for someone else. Careful: saying it to a superior\'s face (先生、持ってあげます) sounds rude; use お持ちします.',
  [['弟に宿題を教えてあげました。', 'I helped my younger brother with his homework.'], ['道が分からない人に地図をかいてあげた。', 'I drew a map for someone who was lost.']],
  [C('私はおばあさんの荷物を持って＿＿。', 'あげました|くれました|くださいました|いただけました'), B('I\'ll lend you this book.', 'この本を|貸して|あげる')]),

G('n4-te-kureru', 'V てくれる', 'someone does something for me', 'て-form + くれる (polite: てくださる)',
  'Someone does a favor for you, and you\'re grateful. 〜てくれない？ = could you…? (casual request).',
  [['友だちが駅まで送ってくれました。', 'My friend took me to the station.'], ['ちょっと手伝ってくれない？', 'Could you help me a bit?']],
  [C('先生が作文を直して＿＿。', 'くださいました|さしあげました|いただきました|あげました'), O('', '。', '店の人が|写真を|とって|くれました', 2)]),

G('n4-te-morau', 'V てもらう', 'have someone do (for me)', 'person + に + て-form + もらう (polite: ていただく)',
  'You get someone to do something for you. 〜ていただけませんか = a very polite request.',
  [['友だちに引っ越しを手伝ってもらいました。', 'I had my friend help me move.'], ['すみません、少し待っていただけませんか。', 'Excuse me, could you please wait a little?']],
  [C('日本人の友だち＿＿日本語を教えてもらっています。', 'に|を|が|で'), B('I had my hair cut at the barber.', '床屋で|髪を|切ってもらいました', '髪を|床屋で|切ってもらいました')]),

G('n4-sugiru', '〜すぎる', 'too much / too ~', 'ます-stem・い-adj − い・な-adj + すぎる',
  'More than is good: 食べすぎた, 高すぎる, 静かすぎる. いい → よすぎる, ない → なさすぎる.',
  [['ゆうべ飲みすぎました。', 'I drank too much last night.'], ['この問題は難しすぎます。', 'This question is too hard.']],
  [C('この部屋は＿＿すぎて、少し寒いです。', '広|広い|広く|広な'), O('', '。', 'ゲームを|しすぎて|目が|疲れた', 1)]),

G('n4-yasui-nikui', 'V やすい / V にくい', 'easy to / hard to', 'ます-stem + やすい・にくい',
  'How easy something is to do: 読みやすい字, 分かりにくい説明. Both conjugate as い-adjectives.',
  [['このペンは書きやすいです。', 'This pen is easy to write with.'], ['先生の説明は分かりにくかった。', 'The teacher\'s explanation was hard to understand.']],
  [C('この靴は歩き＿＿です。長く歩いても疲れません。', 'やすい|にくい|すぎ|そう'), B('This medicine is hard to swallow.', 'この薬は|飲み|にくいです')]),

G('n4-hazu', '〜はず', 'should be / expected to', 'plain form (N + の, な-adj + な) + はずだ',
  'A strong expectation based on a reason: 会議は三時に終わるはずだ. はずがない = can\'t possibly.',
  [['田中さんはもう着いているはずです。', 'Mr. Tanaka should have arrived already.'], ['あんなに勉強したんだから、合格するはずだ。', 'He studied so much, so he should pass.']],
  [C('かぎはかばんに入れた＿＿なのに、ない。', 'はず|そう|よう|らしい'), O('', '。', '荷物は|明日|届く|はずです', 2)]),

G('n4-kamo', '〜かもしれない', 'might / may', 'plain form (N・な-adj without だ) + かもしれない',
  'Possibility, about 50% or less. Casual: かも. Stronger: でしょう / はず.',
  [['午後から雨が降るかもしれません。', 'It might rain this afternoon.'], ['あの人は学生かもしれない。', 'That person might be a student.']],
  [C('明日は忙しいから、行けない＿＿しれない。', 'かも|ても|では|とも'), B('He might already know.', '彼は|もう知っている|かもしれない')]),

G('n4-noni', '〜のに', 'even though (and I\'m unhappy about it)', 'plain form (N・な-adj + な) + のに',
  'Contrast with a feeling of surprise or complaint: 約束したのに来なかった. Not for neutral "but" (use けど).',
  [['薬を飲んだのに、まだ頭が痛い。', 'I took medicine, but my head still hurts.'], ['日曜日なのに、会社に行かなければならない。', 'Even though it\'s Sunday, I have to go to work.']],
  [C('一生懸命勉強した＿＿、試験に落ちた。', 'のに|ので|から|ために'), O('', '。', '約束したのに|彼は|来なかった|のです', 0)]),

G('n4-node', '〜ので', 'because / so (soft)', 'plain form (N・な-adj + な) + ので',
  'A softer, more objective reason than から; good for excuses and polite situations: 用事があるので、お先に失礼します.',
  [['熱があるので、今日は休みます。', 'I have a fever, so I\'ll take the day off.'], ['静かなので、よく勉強できます。', 'It\'s quiet, so I can study well.']],
  [C('明日は休み＿＿ので、映画を見に行きます。', 'な|だ|の|に'), B('Since the train was late, I was late for class.', '電車が遅れたので|授業に|遅刻しました')]),

G('n4-shi', '〜し', 'and also (listing reasons)', 'plain form + し',
  'Lists reasons or points: この店は安いし、おいしいし、いつも込んでいる. Often hints at the conclusion.',
  [['この部屋は広いし、駅にも近いし、いいですね。', 'This room is big, close to the station too — nice.'], ['今日は雨だし、寒いし、出かけたくない。', 'It\'s raining and cold, so I don\'t want to go out.']],
  [C('あの店は料理もおいしい＿＿、店員も親切だ。', 'し|のに|ので|ば'), O('', '。', 'お金もないし|時間もないし|旅行には|行けない', 1, '時間もないし|お金もないし|旅行には|行けない')]),

G('n4-tame-ni', '〜ために', 'in order to / for', 'dictionary form (controllable verb)・N + の + ために',
  'Purpose with a verb you control: 家を買うために貯金する. Also "for the sake of": 家族のために働く.',
  [['日本の大学に入るために、毎日勉強しています。', 'I study every day to get into a Japanese university.'], ['健康のために、毎朝走っています。', 'I run every morning for my health.']],
  [C('車を買う＿＿、アルバイトをしています。', 'ために|ように|ことに|そうに'), B('I work for my family.', '家族の|ために|働いています')]),

G('n4-you-ni', '〜ように (so that)', 'so that', 'dictionary form・ない-form (uncontrollable / potential) + ように',
  'Purpose with something you can\'t directly control: 忘れないようにメモする, 聞こえるように大きい声で話す. Compare ために (controllable).',
  [['忘れないように、手帳に書いておきます。', 'I\'ll write it in my planner so I don\'t forget.'], ['後ろの人にも聞こえるように、大きな声で話してください。', 'Please speak loudly so the people in the back can hear.']],
  [C('風邪をひかない＿＿、温かくして寝てください。', 'ように|ことに|そうに|はずに'), O('', '。', '遅れないように|早めに|家を|出た', 0, '遅れないように|家を|早めに|出た')]),

G('n4-you-ni-naru', '〜ようになる', 'come to (be able to) do', 'dictionary form・potential + ようになる',
  'A change in ability or habit: 泳げるようになった, 毎朝野菜を食べるようになった. Negative: 〜なくなった.',
  [['日本語の新聞が読めるようになりました。', 'I\'ve become able to read Japanese newspapers.'], ['最近、自分で料理をするようになった。', 'Lately I\'ve started cooking for myself.']],
  [C('練習して、やっと自転車に乗れる＿＿なりました。', 'ように|ために|はずに|そうに'), B('My child has started to eat vegetables.', '子どもが|野菜を食べる|ようになりました')]),

G('n4-you-ni-suru', '〜ようにする', 'make an effort to', 'dictionary form・ない-form + ようにする(している)',
  'A habit you try to keep: 毎日歩くようにしている, 夜遅く食べないようにする. Good for talking about study habits.',
  [['毎日、漢字を十個覚えるようにしています。', 'I make a point of learning ten kanji every day.'], ['夜はコーヒーを飲まないようにしています。', 'I try not to drink coffee at night.']],
  [C('健康のために、エレベーターを使わない＿＿しています。', 'ように|はずに|ために|そうに'), O('', '。', 'なるべく|早く寝る|ように|しています', 2)]),

G('n4-koto-ni-suru', '〜ことにする', 'decide to', 'dictionary form・ない-form + ことにする(した)',
  'Your own decision: 来年留学することにした. ことにしている = a rule you set for yourself.',
  [['来月から自転車で通うことにしました。', 'I decided to commute by bike from next month.'], ['毎朝六時に起きることにしている。', 'I make it a rule to get up at six.']],
  [C('体に悪いので、たばこをやめる＿＿にしました。', 'こと|もの|はず|ため'), B('I decided not to go to the party.', 'パーティーには|行かない|ことにしました')]),

G('n4-koto-ni-naru', '〜ことになる', 'it has been decided that', 'dictionary form・ない-form + ことになる(なった)',
  'A decision made by others or by circumstances: 来月大阪に転勤することになりました. Also used politely for your own news.',
  [['来月から大阪で働くことになりました。', 'It\'s been decided that I\'ll work in Osaka from next month.'], ['会議は来週行うことになった。', 'The meeting is to be held next week.']],
  [C('会社の命令で、アメリカに行く＿＿になりました。', 'こと|もの|はず|ため'), O('', '。', '四月から|新しい店で|働くことに|なりました', 2, '新しい店で|四月から|働くことに|なりました')]),

G('n4-naide', 'V ないで', 'without doing / instead of', 'ない-form + で',
  'Doing B without doing A: 朝ごはんを食べないで学校に行った. Also "instead of": バスに乗らないで歩いた.',
  [['けさは朝ごはんを食べないで出かけました。', 'I went out this morning without eating breakfast.'], ['辞書を使わないで読んでみてください。', 'Try reading it without using a dictionary.']],
  [C('かさを持た＿＿出かけて、雨にぬれました。', 'ないで|なくて|なくても|なければ'), B('I slept without brushing my teeth.', '歯をみがかないで|寝て|しまった')]),

G('n4-zu-ni', 'V ずに', 'without doing (written)', 'ない-form − ない + ずに (する → せずに)',
  'Same as ないで, more formal or written. する becomes せずに.',
  [['何も言わずに帰ってしまった。', 'He went home without saying anything.'], ['辞書を使わずに読めるようになりたい。', 'I want to be able to read without a dictionary.']],
  [C('彼は勉強＿＿試験を受けた。', 'せずに|しずに|すずに|さずに'), O('', '。', '朝ごはんを|食べずに|会社へ|行った', 1, '会社へ|朝ごはんを|食べずに|行った')]),

G('n4-tsuzukeru', 'V 続ける / 始める / 終わる', 'keep / start / finish doing', 'ます-stem + 続ける・始める・終わる・出す',
  'Attach to the ます-stem: 読み始める, 書き終わる, 降り続ける. 〜出す = suddenly start: 泣き出した.',
  [['三時間も雨が降り続いています。', 'It has kept raining for three hours.'], ['この本は先週読み終わりました。', 'I finished reading this book last week.']],
  [C('赤ちゃんが急に泣き＿＿。', '出した|続けた|終わった|始めて'), B('I started learning Japanese three years ago.', '三年前に|日本語を|習い始めました', '日本語を|三年前に|習い始めました')]),

G('n4-kata', 'V 方', 'how to / way of doing', 'ます-stem + 方; object を becomes の',
  'Makes "the way of": 使い方, 読み方. The object takes の: 漢字の読み方, not 漢字を読み方.',
  [['この機械の使い方を教えてください。', 'Please teach me how to use this machine.'], ['この漢字の読み方が分かりません。', 'I don\'t know how to read this kanji.']],
  [C('駅への行き＿＿を教えてください。', '方|こと|もの|ところ'), O('', '。', 'すしの|作り方を|習い|ました', 1)]),

G('n4-to-iu', 'N という N', 'called / named', 'name + という + N',
  'Introduces a name or something the listener may not know: 山田という人, 「千と千尋」という映画. Casual: っていう.',
  [['田中という人から電話がありました。', 'There was a call from someone called Tanaka.'], ['これは何という花ですか。', 'What is this flower called?']],
  [C('「さくら」＿＿店を知っていますか。', 'という|といって|とか|として'), B('I read a book called "Kokoro".', '「こころ」という|本を|読みました')]),

G('n4-tte', '〜って', 'quoting / "about" (casual)', 'plain form・N + って',
  'Casual quote marker (= と言っていた / そうだ) or topic (= というのは / は): 明日休みだって, 日本語って難しい.',
  [['田中さん、今日来られないって。', 'Tanaka says she can\'t come today.'], ['日本の夏って本当に暑いね。', 'Japanese summers are really hot, huh.']],
  [C('天気予報で、明日は雨だ＿＿。', 'って|ので|のに|ば'), O('', '。', '店長が|明日は休み|だって|言ってた', 2)]),

G('n4-ka-dou-ka', '〜かどうか', 'whether or not', 'plain form (N・な-adj without だ) + かどうか',
  'An embedded yes/no question: 明日来るかどうか分からない.',
  [['明日晴れるかどうか分かりません。', 'I don\'t know whether it will be sunny tomorrow.'], ['このサイズで大丈夫かどうか、着てみます。', 'I\'ll try it on to see whether this size is OK.']],
  [C('彼がパーティーに来る＿＿、まだ分かりません。', 'かどうか|ので|ために|はずか'), B('Please check whether the store is open.', '店が開いているか|どうか|調べてください')]),

G('n4-embedded-q', 'question word + か', 'embedded question (where / what / who…)', 'question word … plain form + か',
  'A question inside a sentence: どこに行ったか知らない, 何時に始まるか教えて.',
  [['会議が何時に始まるか教えてください。', 'Please tell me what time the meeting starts.'], ['どこにかぎを置いたか忘れてしまった。', 'I forgot where I put the keys.']],
  [C('誰が窓を割った＿＿、知っていますか。', 'か|が|と|を'), O('', '。', 'どうすればいいか|分からなくて|先生に|相談した', 0)]),

G('n4-ta-bakari', 'V たばかり', 'just did', 'た-form + ばかり',
  'Something happened a short time ago (in the speaker\'s feeling): 日本に来たばかり (I only recently came to Japan, could be months).',
  [['さっき昼ごはんを食べたばかりです。', 'I just ate lunch.'], ['日本に来たばかりのころは、何も分からなかった。', 'When I had just come to Japan, I didn\'t understand anything.']],
  [C('このパソコンは先週買った＿＿なのに、もう壊れた。', 'ばかり|ところ|ため|はず'), B('I have just started working.', '働き始めた|ばかり|です')]),

G('n4-tokoro', 'V るところ / ているところ / たところ', 'about to / in the middle of / just did', 'dictionary form・ている・た-form + ところ(だ)',
  'Where you are in an action: 今出かけるところ (about to), 今食べているところ (in the middle), 今着いたところ (just now, more exact than ばかり).',
  [['今から出かけるところです。', 'I\'m just about to go out.'], ['今、駅に着いたところです。', 'I\'ve just arrived at the station.']],
  [C('ちょうど今、ご飯を食べている＿＿です。', 'ところ|こと|ため|もの'), O('', '。', '電話したとき|彼は|寝ている|ところだった', 3, '彼は|電話したとき|寝ている|ところだった')]),

G('n4-hou-ga-ii', 'V たほうがいい', 'you\'d better / should', 'た-form・ない-form + ほうがいい',
  'Advice. Use the た-form for positive advice (行ったほうがいい) and ない for negative (行かないほうがいい).',
  [['熱があるなら、病院に行ったほうがいいですよ。', 'If you have a fever, you should go to the hospital.'], ['夜遅く食べないほうがいい。', 'You\'d better not eat late at night.']],
  [C('疲れているなら、今日は早く＿＿ほうがいいですよ。', '寝た|寝て|寝ろ|寝よう'), B('You shouldn\'t drink too much.', 'お酒を|飲みすぎないほうが|いいですよ')]),

G('n4-mama', 'V たまま / N のまま', 'as is / without changing', 'た-form・ない-form・N + の + まま',
  'A state continues when you\'d expect it to change: 電気をつけたまま寝た, くつをはいたまま入らないで.',
  [['テレビをつけたまま寝てしまった。', 'I fell asleep with the TV on.'], ['くつをはいたまま入らないでください。', 'Please don\'t come in with your shoes on.']],
  [C('窓を開けた＿＿出かけてしまった。', 'まま|ばかり|ところ|ながら'), O('', '。', 'ここは|昔の|まま|ですね', 2)]),

G('n4-sonkeigo', '尊敬語 (いらっしゃる、召し上がる…)', 'respectful verbs (raising the other person)', 'いる・行く・来る→いらっしゃる / 食べる・飲む→召し上がる / 言う→おっしゃる / 見る→ご覧になる / する→なさる',
  'Used for actions of customers, bosses and teachers. Never for yourself. Common at work: 何になさいますか, こちらでお召し上がりですか.',
  [['社長は今、会議室にいらっしゃいます。', 'The president is in the meeting room now.'], ['先生がそうおっしゃいました。', 'The teacher said so.']],
  [C('お客様、何を＿＿か。', '召し上がります|いただきます|食べさせます|まいります'), B('Where is the manager?', '店長は|どちらに|いらっしゃいますか')]),

G('n4-o-ni-naru', 'お〜になる', 'respectful form of a verb', 'お + ます-stem + になる',
  'Makes most verbs respectful: お帰りになる, お待ちになる. Requests: お待ちください (please wait).',
  [['部長はもうお帰りになりました。', 'The department manager has already gone home.'], ['少々お待ちください。', 'Please wait a moment.']],
  [C('先生はこの本をもうお読み＿＿か。', 'になりました|しました|いたしました|させました'), O('', '。', 'こちらで|少々|お待ち|ください', 2, '少々|こちらで|お待ち|ください')]),

G('n4-kenjougo', '謙譲語 (お〜する、参る…)', 'humble forms (lowering yourself)', 'お・ご + ます-stem + する / 行く・来る→参る / いる→おる / 言う→申す / 食べる→いただく / 見る→拝見する',
  'Your own actions toward a superior or customer: お持ちします, ご案内します, 田中と申します.',
  [['お荷物をお持ちします。', 'Let me carry your bag.'], ['私は田中と申します。', 'My name is Tanaka.']],
  [C('お客様、お席までご案内＿＿。', 'します|になります|なさいます|いらっしゃいます'), B('I will go to your office tomorrow.', '明日|そちらに|参ります', 'そちらに|明日|参ります')]),

G('n4-polite-request', 'V ていただけませんか', 'could you please (very polite)', 'て-form + いただけませんか / くださいませんか',
  'The most common polite request at work or to strangers. Softer than てください.',
  [['すみません、もう一度説明していただけませんか。', 'Excuse me, could you please explain it once more?'], ['この書類を見ていただけませんか。', 'Could you please look at this document?']],
  [C('すみませんが、ペンを貸して＿＿。', 'いただけませんか|あげませんか|しまいませんか|おきませんか'), O('', 'か。', '駅までの|道を|教えていただけ|ません', 2)]),

G('n4-made-ni', 'N までに', 'by (a deadline)', 'time + までに',
  'A deadline: 金曜日までに出す. Compare まで (until — continuing action): 五時まで働く.',
  [['レポートは金曜日までに出してください。', 'Please hand in the report by Friday.'], ['十時までに帰ります。', 'I\'ll be home by ten.']],
  [C('この本は来週の月曜日＿＿返してください。', 'までに|ほど|から|ごろ'), C('毎日、夜十時＿＿アルバイトをしています。', 'まで|までに|ずつ|ほど'), B('I have to finish this by tomorrow.', 'これを|明日までに|終わらせなければならない', '明日までに|これを|終わらせなければならない')]),

G('n4-gurai', '〜ぐらい・くらい', 'about / to the extent that', 'number + ぐらい / plain form + ぐらい',
  'Approximate amount: 一時間ぐらい. Also degree: 泣きたいぐらい痛い (so painful I want to cry). ごろ is for points in time: 三時ごろ.',
  [['駅まで歩いて十分ぐらいです。', 'It\'s about ten minutes\' walk to the station.'], ['動けないぐらい疲れた。', 'I was so tired I couldn\'t move.']],
  [C('毎日二時間＿＿日本語を勉強しています。', 'ぐらい|ごろ|までに|ころ'), O('', '。', '家から|学校まで|三十分|ぐらいです', 2)]),

G('n4-hodo', 'A は B ほど〜ない', 'A is not as ~ as B', 'B + ほど + negative',
  'A negative comparison: 今年の夏は去年ほど暑くない. ほど also means "about" in formal speech: 一時間ほど.',
  [['大阪は東京ほど大きくありません。', 'Osaka is not as big as Tokyo.'], ['今日は昨日ほど寒くないですね。', 'Today is not as cold as yesterday.']],
  [C('この映画は前の映画＿＿おもしろくなかった。', 'ほど|しか|だけ|まで'), B('My Japanese is not as good as yours.', '私の日本語は|あなたほど|上手じゃないです')]),

G('n4-mo-amount', 'number + も', 'as many as / as much as (surprise)', 'number + counter + も',
  'Stresses that a number is big: 三時間も待った (a whole three hours). With a negative, 一つもない = not even one.',
  [['駅で一時間も待ちました。', 'I waited at the station for a whole hour.'], ['財布に一円もありません。', 'I don\'t have even one yen in my wallet.']],
  [C('きのうはビールを十本＿＿飲みました。', 'も|しか|でも|なら'), O('', '。', '今日は|一回も|休憩して|いない', 1)]),

G('n4-ka-na', '〜かな', 'I wonder', 'plain form + かな (polite: でしょうか)',
  'Talking to yourself or a soft question: 明日晴れるかな. 〜てくれないかな = I wish they would…',
  [['明日は雨かな。', 'I wonder if it\'ll rain tomorrow.'], ['この服、似合うかな。', 'I wonder if these clothes suit me.']],
  [C('田中さん、もう着いた＿＿。', 'かな|かに|かよ|かで'), B('I wonder what I should eat for lunch.', '昼ごはん|何を食べよう|かな')]),

G('n4-n-desu', '〜んです・のです', 'explaining / asking for an explanation', 'plain form (N・な-adj + な) + んです',
  'Adds "the thing is…": 頭が痛いんです (I have a headache, that\'s why). Asking どうしたんですか invites an explanation. Overusing it can sound pushy.',
  [['すみません、道に迷ったんですが…。', 'Excuse me, I\'m lost (could you help?).'], ['どうして遅れたんですか。', 'Why were you late?']],
  [C('きのうはどうして休んだ＿＿か。…熱があったんです。', 'んです|です|ます|でした'), O('', '。', '実は|来月|国に帰る|んです', 2)]),

G('n4-te-mo', 'V ても', 'even if / even though', 'て-form + も (い-adj: 高くても / N: 雨でも)',
  'Even if A, B still happens: 雨が降っても行く. いくら〜ても = no matter how much.',
  [['雨が降っても、試合はあります。', 'Even if it rains, the game will happen.'], ['いくら食べても太らない。', 'No matter how much I eat, I don\'t gain weight.']],
  [C('この問題はいくら考え＿＿分からない。', 'ても|たら|れば|ると'), B('Even if it\'s expensive, I want to buy it.', '高くても|買いたいです|と思います')]),

G('n4-nakute', '〜なくて / 〜て (reason)', 'because (feelings, results)', 'て-form・ない-form − い + くて',
  'A reason followed by a feeling or result you couldn\'t control: 遅れてすみません, 会えなくて残念, 分からなくて困った.',
  [['遅くなってすみません。', 'Sorry for being late.'], ['試験に合格できなくて、残念です。', 'I\'m disappointed that I couldn\'t pass the exam.']],
  [C('かぎがなく＿＿、家に入れませんでした。', 'て|で|に|と'), O('', '。', 'お金が|足りなくて|何も|買えなかった', 1)]),

G('n4-sasete-kudasai', 'V させてください', 'please let me', 'causative て-form + ください (いただけませんか)',
  'Asking permission politely: 今日は早く帰らせてください. At work: 〜させていただきます = I will (humbly) do.',
  [['すみません、今日は早く帰らせてください。', 'Excuse me, please let me go home early today.'], ['その仕事、私にやらせてください。', 'Please let me do that job.']],
  [C('ちょっと考え＿＿ください。', 'させて|られて|させられて|られさせて'), B('Please let me pay today.', '今日は|私に|払わせてください', '私に|今日は|払わせてください')]),

G('n4-nasai', 'V なさい', 'do it (command to children / instructions)', 'ます-stem + なさい',
  'A command from parents or teachers, and in test instructions: 次の文を読みなさい.',
  [['早く寝なさい。', 'Go to bed now.'], ['次の質問に答えなさい。', 'Answer the following questions.']],
  [C('ご飯の前に手を洗い＿＿。', 'なさい|なさる|なさって|ないで'), O('', '。', '正しい|答えを|一つ|選びなさい', 0, '一つ|正しい|答えを|選びなさい')]),

G('n4-imperative', 'Imperative / な (prohibition)', 'do it! / don\'t!', 'う-verb: 行け / る-verb: 食べろ / する→しろ / 来る→来い; dictionary form + な = don\'t',
  'Very strong; mostly on signs, in sports, or between men. 止まれ (stop), 入るな (don\'t enter).',
  [['危ない！止まれ！', 'Danger! Stop!'], ['ここに車を止めるな。', 'Don\'t park here.']],
  [C('（標識）この先、車で入る＿＿！', 'な|ね|よ|か'), C('がんばれ！もっと速く＿＿！', '走れ|走ろう|走る|走って'), B('Don\'t touch it!', 'それに|さわる|な')]),

G('n4-koto-ga-aru', 'V ることがある', 'sometimes (does)', 'dictionary form・ない-form + ことがある',
  'Something that happens now and then: 時々朝ごはんを食べないことがある. Compare たことがある (experience).',
  [['忙しいとき、昼ごはんを食べないことがあります。', 'When I\'m busy, I sometimes skip lunch.'], ['この電車は時々遅れることがある。', 'This train is sometimes late.']],
  [C('父は日曜日にも会社に行く＿＿があります。', 'こと|もの|ところ|はず'), O('', '。', '雪の日は|学校が|休みになる|ことがある', 2)]),

G('n4-tagaru', 'V たがる', 'wants to (someone else)', 'ます-stem + たがる (often たがっている)',
  'Describes someone else\'s wish from outside: 子どもが外で遊びたがっている. Using たい for others sounds odd.',
  [['弟は新しいゲームを買いたがっています。', 'My little brother wants to buy a new game.'], ['子どもは野菜を食べたがらない。', 'Kids don\'t want to eat vegetables.']],
  [C('妹は日本へ＿＿がっています。', '行きた|行きたい|行き|行こう'), B('My friend wants to visit Kyoto.', '友だちは|京都へ|行きたがっています')]),

G('n4-shika-nai-mo', 'V しかない', 'have no choice but to', 'dictionary form + しかない',
  'The only option left: 電車がないから歩くしかない.',
  [['終電がないから、タクシーで帰るしかない。', 'There\'s no last train, so I have no choice but to take a taxi.'], ['自分でやるしかないね。', 'I\'ll just have to do it myself.']],
  [C('誰も手伝ってくれないから、一人でやる＿＿。', 'しかない|しかある|ほどない|ばかりない'), O('', '。', 'バスもないし|駅まで|歩くしか|ない', 2)]),

G('n4-demo-ii', 'N でも', 'or something / even', 'N + でも',
  'A soft suggestion with an example: お茶でも飲みませんか (some tea or something). Also "even": 子どもでも分かる.',
  [['ちょっとコーヒーでも飲みませんか。', 'How about a coffee or something?'], ['この問題は子どもでも分かります。', 'Even a child understands this question.']],
  [C('暇なら、映画＿＿見に行こうか。', 'でも|しか|ほど|より'), B('Even I can make this.', 'これなら|私でも|作れます')]),

G('n4-ni-yoru-to', 'N によると', 'according to', 'source + によると + そうだ・らしい',
  'Names where information came from; usually ends with そうだ or らしい.',
  [['ニュースによると、台風が来るそうです。', 'According to the news, a typhoon is coming.'], ['友だちの話によると、あの店はおいしいらしい。', 'According to my friend, that restaurant is good.']],
  [C('天気予報＿＿、明日は晴れるそうです。', 'によると|について|にとって|として'), O('', '。', '先生の話によると|試験は|来週ある|そうです', 0)]),

G('n4-ni-tsuite', 'N について', 'about / concerning', 'N + について(の N)',
  'The topic you talk, think or write about: 日本の文化について話す. Before a noun: 日本についての本.',
  [['日本の歴史について調べています。', 'I\'m researching Japanese history.'], ['環境問題についてのレポートを書きました。', 'I wrote a report on environmental problems.']],
  [C('将来の仕事＿＿、両親と話しました。', 'について|によると|にとって|によって'), B('Let\'s talk about tomorrow\'s plan.', '明日の予定に|ついて|話しましょう')]),

G('n4-ga-suru', 'N がする', 'there is a (smell / sound / taste)', 'におい・音・味・声 + がする',
  'For senses: いいにおいがする, 変な音がした. 気がする = have a feeling.',
  [['台所からいいにおいがします。', 'There\'s a nice smell from the kitchen.'], ['外で変な音がしました。', 'There was a strange noise outside.']],
  [C('このスープは不思議な味＿＿する。', 'が|を|に|で'), O('', '。', 'どこかで|子どもの|声が|する', 2, '子どもの|声が|どこかで|する')]),

G('n4-toka', 'N とか N とか', 'things like A and B (casual)', 'N・plain form + とか',
  'Casual version of や…など, also for actions: 映画を見るとか、買い物するとか.',
  [['休みの日は映画とか買い物とかに行きます。', 'On days off I go to movies, shopping and so on.'], ['疲れたら、少し寝るとかしたら？', 'If you\'re tired, why not take a nap or something?']],
  [C('果物は、りんご＿＿バナナとかが好きです。', 'とか|でも|しか|まで'), B('I want to visit places like Kyoto and Nara.', '京都とか|奈良とかに|行ってみたい')]),

G('n4-tame-reason', 'N のため(に) (reason)', 'because of (formal)', 'N + の + ため(に) / plain form + ため',
  'A formal reason, common in announcements: 事故のため、電車が遅れています.',
  [['事故のため、電車が遅れています。', 'The train is delayed due to an accident.'], ['大雪のため、学校が休みになった。', 'School was closed because of heavy snow.']],
  [C('台風の＿＿、飛行機が飛びませんでした。', 'ため|ので|から|のに'), O('', '。', '工事の|ため|この道は|通れません', 1)]),
];
