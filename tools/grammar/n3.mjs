import { G, C, O, B } from './g.mjs';

export default [
G('n3-you-ni-iu', 'V ように言う / 頼む', 'tell / ask someone to do', 'dictionary form・ない-form + ように + 言う・頼む・注意する',
  'Reports an instruction or request indirectly: 先生に早く来るように言われた. Casual direct quote: 「早く来て」と言われた.',
  [['医者にお酒を飲まないように言われました。', 'The doctor told me not to drink alcohol.'], ['母に部屋を片付けるように頼まれた。', 'My mother asked me to tidy my room.']],
  [C('店長にもっと早く来る＿＿言われました。', 'ように|ために|ことに|そうに'), O('', '。', '友だちに|遅れないように|注意|された', 1, '遅れないように|友だちに|注意|された')]),

G('n3-bakari', 'N ばかり', 'nothing but / only (too much)', 'N + ばかり / V て + ばかりいる',
  'Too much of one thing, often a complaint: 肉ばかり食べる, 遊んでばかりいる. Compare だけ (neutral "only").',
  [['弟は毎日ゲームばかりしている。', 'My little brother does nothing but play games every day.'], ['寝てばかりいないで、少しは手伝って。', 'Don\'t just sleep, help a little.']],
  [C('彼は文句を言って＿＿いる。', 'ばかり|しか|ほど|さえ'), B('Lately I\'ve been eating nothing but convenience store food.', '最近|コンビニの弁当ばかり|食べている')]),

G('n3-wake-da', '〜わけだ', 'no wonder / that\'s why / so it means', 'plain form (N + な・の, な-adj + な) + わけだ',
  'A conclusion that makes sense from the facts: 十年住んでいたなら、日本語が上手なわけだ.',
  [['毎日練習しているのか。上手なわけだ。', 'You practice every day? No wonder you\'re good.'], ['駅まで五分だから、便利なわけです。', 'It\'s five minutes to the station, which is why it\'s convenient.']],
  [C('エアコンがついていない。暑い＿＿だ。', 'わけ|ため|ところ|こと'), O('', '。', '道が|込んでいるから|遅れる|わけだ', 3)]),

G('n3-wake-ga-nai', '〜わけがない', 'there\'s no way / can\'t possibly', 'plain form (な-adj + な) + わけがない',
  'Strong denial based on reasoning: あんなに練習した彼が負けるわけがない. Similar to はずがない.',
  [['こんな難しい問題、子どもに分かるわけがない。', 'There\'s no way a child understands such a hard question.'], ['あの店が安いわけがないよ。', 'There\'s no way that shop is cheap.']],
  [C('一度も勉強していないのに、合格する＿＿。', 'わけがない|わけだ|ことにする|ようになる'), B('There\'s no way he\'d forget.', '彼が|忘れる|わけがない')]),

G('n3-wake-de-wa-nai', '〜わけではない', 'it doesn\'t mean that / not necessarily', 'plain form (な-adj + な) + わけではない',
  'Partly denies an assumption: 嫌いなわけではない (it\'s not that I dislike it). Useful for softening.',
  [['肉が嫌いなわけではないが、あまり食べない。', 'It\'s not that I dislike meat, but I don\'t eat much.'], ['日本人がみんな納豆を好きなわけではない。', 'Not all Japanese people like natto.']],
  [C('高い店がいつもおいしい＿＿。', 'わけではない|ようになる|はずだ|ことになる'), O('', '。', '行きたくない|わけでは|ないけど|今日は忙しい', 1)]),

G('n3-hazu-ga-nai', '〜はずがない', 'cannot be / there\'s no way', 'plain form (N + の, な-adj + な) + はずがない',
  'Denying based on a strong expectation: かぎをかけたから、開いているはずがない.',
  [['あのまじめな人がうそをつくはずがない。', 'That serious person can\'t possibly lie.'], ['今日は日曜日だから、銀行が開いているはずがない。', 'It\'s Sunday, so the bank can\'t be open.']],
  [C('さっき会ったばかりだから、彼が東京にいる＿＿。', 'はずがない|はずだ|ことがある|ようだ'), B('It can\'t be that easy.', 'そんなに|簡単な|はずがない')]),

G('n3-ni-yotte', 'N によって', 'by / depending on / due to', 'N + によって (によっては, による + N)',
  'Several uses: the doer in a passive (ベルによって発明された), "depends on" (人によって違う), and a cause (地震によって).',
  [['電話はベルによって発明された。', 'The telephone was invented by Bell.'], ['考え方は人によって違います。', 'Ways of thinking differ from person to person.']],
  [C('台風＿＿、多くの家が壊れた。', 'によって|にとって|について|として'), O('', '。', '値段は|店に|よって|ちがう', 2)]),

G('n3-to-shite', 'N として', 'as (a role / status)', 'N + として(は / も / の)',
  'In the role of: 留学生として来た, 趣味として. として is the role, not the purpose.',
  [['彼は通訳として働いています。', 'He works as an interpreter.'], ['私としては、この案に賛成です。', 'As for me, I agree with this plan.']],
  [C('留学生＿＿日本に来ました。', 'として|にとって|によって|に対して'), B('I study Japanese as a hobby.', '趣味として|日本語を|勉強しています', '日本語を|趣味として|勉強しています')]),

G('n3-ni-totte', 'N にとって', 'for / to (from N\'s point of view)', 'person・group + にとって(は)',
  'Whose viewpoint a judgment comes from: 私にとって家族が一番大切だ. Not for actions done for someone (use ために).',
  [['私にとって、この写真は宝物です。', 'For me, this photo is a treasure.'], ['外国人にとって、漢字は難しい。', 'For foreigners, kanji are hard.']],
  [C('子ども＿＿、夏休みは一番楽しい時間だ。', 'にとって|によって|として|に対して'), O('', '。', '学生に|とって|一番大切なのは|勉強だ', 1)]),

G('n3-ni-taishite', 'N に対して', 'toward / against / in contrast to', 'N + に対して(の N)',
  'An action or feeling directed at someone (客に対して丁寧だ), or a contrast (兄が背が高いのに対して、弟は低い).',
  [['店員はお客さんに対して丁寧に話す。', 'Staff speak politely to customers.'], ['兄が明るいのに対して、弟はおとなしい。', 'While the older brother is cheerful, the younger one is quiet.']],
  [C('彼は目上の人＿＿、いつも敬語を使う。', 'に対して|にとって|によって|として'), B('Please answer the question.', '質問に|対して|答えてください')]),

G('n3-ni-kanshite', 'N に関して', 'regarding / about (formal)', 'N + に関して(の N)',
  'A more formal について, common in announcements and business: この件に関して.',
  [['この件に関して、ご質問はありますか。', 'Do you have any questions regarding this matter?'], ['環境に関しての本を読んだ。', 'I read a book about the environment.']],
  [C('新しい規則＿＿、説明会が開かれます。', 'に関して|にとって|によって|として'), O('', '。', '事故に|関しての|情報は|まだない', 1)]),

G('n3-uchi-ni', '〜うちに', 'while (before it changes)', 'dictionary form・ている・ない-form・い-adj・な-adj + な・N + の + うちに',
  'Do it while the state lasts: 若いうちに旅行したい, 温かいうちに食べて. With ない: 暗くならないうちに帰ろう (before it gets dark).',
  [['温かいうちに食べてください。', 'Please eat it while it\'s warm.'], ['暗くならないうちに帰りましょう。', 'Let\'s go home before it gets dark.']],
  [C('若い＿＿、いろいろな国へ行ってみたい。', 'うちに|ながら|あいだを|たびに'), B('Let\'s finish it before we forget.', '忘れない|うちに|やってしまおう')]),

G('n3-aida', '〜間 / 〜間に', 'during (the whole time) / while (at some point)', 'ている・N + の + 間(に)',
  '間 = for the whole period (夏休みの間ずっと働いた). 間に = at some point during it (留守の間に泥棒が入った).',
  [['夏休みの間、ずっとアルバイトをしていた。', 'I worked part-time throughout the summer holidays.'], ['寝ている間に雨が降ったようだ。', 'It seems it rained while I was asleep.']],
  [C('私が買い物をしている＿＿、子どもは車で待っていた。', '間|間に|うちで|ところ'), O('', '。', '留守の|間に|荷物が|届いた', 1)]),

G('n3-tabi-ni', '〜たびに', 'every time', 'dictionary form・N + の + たびに',
  'Each time A happens, B happens: この歌を聞くたびに、子どもの頃を思い出す.',
  [['この写真を見るたびに、昔を思い出す。', 'Every time I see this photo, I remember the old days.'], ['旅行のたびに、おみやげを買ってくる。', 'Every time I travel, I bring back souvenirs.']],
  [C('彼女は会う＿＿、違う服を着ている。', 'たびに|うちに|最中に|とたんに'), B('Every time I go to Kyoto, I visit this temple.', '京都に行くたびに|この寺に|来ます')]),

G('n3-sei-de', '〜せいで', 'because of (something bad)', 'plain form (な-adj + な, N + の) + せいで・せいだ',
  'Blames a cause for a bad result: 雨のせいで試合が中止になった. For a good result use おかげで.',
  [['寝不足のせいで、頭が痛い。', 'My head hurts because I didn\'t sleep enough.'], ['私のせいで、みんなが遅れてしまった。', 'Everyone was late because of me.']],
  [C('台風の＿＿、旅行に行けなかった。', 'せいで|おかげで|くせに|ように'), O('', '。', '電車が|遅れた|せいで|遅刻した', 2)]),

G('n3-okage-de', '〜おかげで', 'thanks to', 'plain form (な-adj + な, N + の) + おかげで・おかげだ',
  'Gives credit for a good result: 先生のおかげで合格できた. Used sarcastically for bad results too.',
  [['先生のおかげで、試験に合格できました。', 'Thanks to my teacher, I passed the exam.'], ['薬を飲んだおかげで、熱が下がった。', 'Thanks to the medicine, my fever went down.']],
  [C('みなさんの＿＿、無事に終わりました。', 'おかげで|せいで|くせに|わりに'), B('Thanks to my friend\'s help, I finished early.', '友だちが手伝ってくれた|おかげで|早く終わった')]),

G('n3-kawari-ni', '〜代わりに', 'instead of / in exchange for', 'plain form・N + の + 代わりに',
  'Instead of (肉の代わりに豆腐を使う), on behalf of (部長の代わりに出席する), or in exchange (教える代わりに教えてもらう).',
  [['砂糖の代わりに、はちみつを入れた。', 'I added honey instead of sugar.'], ['日本語を教える代わりに、英語を教えてもらう。', 'In exchange for teaching Japanese, I get taught English.']],
  [C('今日は店長の＿＿、私が会議に出ます。', '代わりに|おかげで|せいで|うちに'), O('', '。', 'バスに乗る|代わりに|駅まで|歩いた', 1)]),

G('n3-ta-tsumori', '〜たつもり', 'thought I had / as if', 'た-form・N + の + つもり',
  'Believing you did something (but maybe not): かぎをかけたつもりだった. Or pretending: 旅行したつもりで貯金する.',
  [['ちゃんと説明したつもりだったが、伝わっていなかった。', 'I thought I had explained it properly, but it didn\'t get across.'], ['財布をかばんに入れたつもりだった。', 'I was sure I had put my wallet in my bag.']],
  [C('メールを送った＿＿だったのに、送れていなかった。', 'つもり|ため|わけ|もの'), B('I thought I had locked the door.', 'ドアにかぎを|かけた|つもりだった')]),

G('n3-koto-ni-natte-iru', '〜ことになっている', 'it is a rule / it is arranged that', 'dictionary form・ない-form + ことになっている',
  'A rule or a fixed arrangement: この店では靴をぬぐことになっている, 明日会うことになっている.',
  [['この寮では、十時までに帰ることになっている。', 'In this dorm, we\'re supposed to be back by ten.'], ['明日、店長と話すことになっています。', 'I\'m scheduled to talk with the manager tomorrow.']],
  [C('会社のルールで、制服を着る＿＿なっている。', 'ことに|ように|ために|はずに'), O('', '。', 'ここでは|写真を|とってはいけない|ことになっている', 3)]),

G('n3-you-to-suru', 'V (よ)うとする', 'try to / be about to', 'volitional + とする',
  'Trying with effort (寝ようとしたが寝られなかった), or just about to (出かけようとしたら電話が鳴った).',
  [['出かけようとしたとき、雨が降り出した。', 'Just as I was about to go out, it started raining.'], ['何度も思い出そうとしたが、だめだった。', 'I tried many times to remember, but couldn\'t.']],
  [C('ドアを＿＿としたが、かぎがかかっていた。', '開けよう|開ける|開けた|開けて'), B('The baby is trying to stand up.', '赤ちゃんが|立とうと|している')]),

G('n3-ppanashi', 'V っぱなし', 'leave on / keep (without stopping)', 'ます-stem + っぱなし',
  'Something left in a state you should have changed (電気をつけっぱなし), or continuing all the time (一日中立ちっぱなし).',
  [['テレビをつけっぱなしで寝てしまった。', 'I fell asleep leaving the TV on.'], ['今日は一日中立ちっぱなしで疲れた。', 'I was on my feet all day today and I\'m tired.']],
  [C('窓を開け＿＿にしないでください。', 'っぱなし|ばかり|かけ|がち'), O('', '。', '水を|出しっぱなしに|しては|いけない', 1)]),

G('n3-kke', '〜っけ', 'was it? (trying to remember)', 'plain past・だ + っけ',
  'Checking something you forgot: 会議は何時だっけ？ Casual, often to yourself.',
  [['あの人の名前、何だっけ？', 'What was that person\'s name again?'], ['明日、休みだったっけ？', 'Was tomorrow a day off?']],
  [C('テストは何曜日だ＿＿？', 'っけ|ので|のに|から'), B('Where did I put my keys?', 'かぎ|どこに置いた|っけ')]),

G('n3-to-shitara', '〜としたら / 〜とすれば', 'if we suppose / if it\'s true that', 'plain form + としたら',
  'A hypothesis: もし宝くじが当たったとしたら、何をする？ Also "if that is true": 彼が犯人だとしたら….',
  [['もし一億円あるとしたら、何をしますか。', 'If you had 100 million yen, what would you do?'], ['駅まで歩くとすれば、二十分はかかる。', 'If you walk to the station, it takes at least 20 minutes.']],
  [C('もし生まれ変わる＿＿、鳥になりたい。', 'としたら|として|としても|というより'), O('', '。', 'もし|明日が|最後の日だとしたら|何をしたい', 2)]),

G('n3-tatoe-temo', 'たとえ〜ても', 'even if', 'たとえ + て-form + も (N・な-adj: でも)',
  'Strengthens ても: たとえ雨が降っても行く. たとえ marks it as hypothetical.',
  [['たとえ反対されても、留学したい。', 'Even if they oppose it, I want to study abroad.'], ['たとえ高くても、いいものを買いたい。', 'Even if it\'s expensive, I want to buy something good.']],
  [C('たとえ失敗し＿＿、もう一度挑戦する。', 'ても|たら|れば|ると'), B('Even if I\'m tired, I study every day.', 'たとえ疲れていても|毎日|勉強します', '毎日|たとえ疲れていても|勉強します')]),

G('n3-sae', 'N さえ', 'even (extreme example)', 'N + さえ (に・で + さえ)',
  'An extreme example showing how surprising something is: ひらがなさえ書けない (can\'t even write hiragana). Similar to でも, stronger.',
  [['忙しくて、昼ごはんを食べる時間さえない。', 'I\'m so busy I don\'t even have time for lunch.'], ['そんなことは子どもでさえ知っている。', 'Even a child knows that.']],
  [C('疲れて、立つこと＿＿できなかった。', 'さえ|ばかり|ほど|こそ'), O('', '。', '彼は|自分の名前|さえ|書けなかった', 2)]),

G('n3-sae-ba', '〜さえ〜ば', 'if only / as long as', 'N + さえ + ば-form / ます-stem + さえ + すれば',
  'The one condition needed: 時間さえあれば旅行したい, 薬を飲みさえすれば治る.',
  [['お金さえあれば、世界中を旅行したい。', 'If only I had money, I\'d travel the world.'], ['この薬を飲みさえすれば、すぐ治りますよ。', 'As long as you take this medicine, you\'ll get better quickly.']],
  [C('天気＿＿よければ、富士山が見えます。', 'さえ|こそ|まで|ばかり'), B('If only you practice, you will get better.', '練習さえ|すれば|上手になります')]),

G('n3-koso', 'N こそ', 'precisely / this is the one', 'N + こそ / 〜からこそ',
  'Strong emphasis: 今年こそ合格したい (this year for sure). こちらこそ = it\'s me who should (thank you).',
  [['今年こそN2に合格したい。', 'This year for sure I want to pass N2.'], ['こちらこそ、よろしくお願いします。', 'The pleasure is mine (I should be the one asking).']],
  [C('来年＿＿、日本一周旅行をするぞ。', 'こそ|さえ|ばかり|なんか'), O('', '。', 'これ|こそ|私が探していた|本だ', 1)]),

G('n3-dake-de-naku', '〜だけでなく', 'not only … but also', 'plain form (な-adj + な, N) + だけでなく・だけじゃなく',
  'Adds a second point, often with も: 日本語だけでなく英語も話せる.',
  [['彼は英語だけでなく中国語も話せる。', 'He can speak not only English but also Chinese.'], ['この店は安いだけでなく、おいしい。', 'This restaurant is not only cheap but also tasty.']],
  [C('子ども＿＿、大人もこの映画を楽しんだ。', 'だけでなく|だけしか|ばかりで|さえで'), B('She is not only kind but also smart.', '彼女は|親切なだけでなく|頭もいい')]),

G('n3-made', 'N まで (even)', 'even (as far as)', 'N + まで',
  'Something goes further than expected: 先生まで笑った (even the teacher laughed).',
  [['子どもだけでなく、大人まで夢中になった。', 'Not just kids, even adults got hooked.'], ['雨だけでなく、風まで強くなってきた。', 'Not only rain, even the wind started getting strong.']],
  [C('親友に＿＿うそをつかれた。', 'まで|しか|こそ|ほど'), O('', '。', 'あの人は|名前|まで|変えた', 2)]),

G('n3-nanka', 'N なんか / なんて', 'things like (looking down) / such a', 'N + なんか・なんて / plain form + なんて',
  'Makes light of something or shows surprise: 私なんか無理だ, 宿題を忘れるなんて信じられない. Can sound rude about other people\'s things.',
  [['私なんかにはできません。', 'Someone like me couldn\'t do it.'], ['彼が会社をやめるなんて、思わなかった。', 'I never thought he would quit the company.']],
  [C('こんな簡単な問題を間違える＿＿、恥ずかしい。', 'なんて|こそ|さえ|ばかり'), B('I don\'t want to eat things like natto.', '納豆なんか|食べ|たくない')]),

G('n3-to-wa-kagiranai', '〜とは限らない', 'not always / not necessarily', 'plain form + とは限らない (often with 必ずしも)',
  'Denies that something is always true: 高い物がいい物だとは限らない.',
  [['日本人がみんな日本語を教えられるとは限らない。', 'Not every Japanese person can teach Japanese.'], ['有名な店がおいしいとは限らない。', 'Famous restaurants aren\'t necessarily good.']],
  [C('お金持ちが必ずしも幸せだ＿＿。', 'とは限らない|に違いない|わけだ|はずだ'), O('', '。', '天気予報が|いつも|当たるとは|限らない', 2)]),

G('n3-ni-kurabete', 'N に比べて', 'compared with', 'N + に比べて・と比べて',
  'Comparison: 去年に比べて今年は暑い.',
  [['去年に比べて、今年は雪が少ない。', 'Compared to last year, there is less snow this year.'], ['東京に比べると、大阪は物価が安い。', 'Compared to Tokyo, prices are lower in Osaka.']],
  [C('兄＿＿比べて、弟は背が高い。', 'に|を|が|で'), B('Compared to before, my Japanese has improved.', '前に比べて|日本語が|上手になった', '日本語が|前に比べて|上手になった')]),

G('n3-ni-shitagatte', 'N にしたがって', 'as (one changes, so does the other) / following', 'dictionary form・N + にしたがって',
  'Two things change together (年をとるにしたがって), or following rules or instructions (説明にしたがって).',
  [['北へ行くにしたがって、寒くなる。', 'The farther north you go, the colder it gets.'], ['先生の指示にしたがって、行動してください。', 'Please act according to the teacher\'s instructions.']],
  [C('町が大きくなる＿＿、人口も増えた。', 'にしたがって|にとって|に対して|について'), O('', '。', '地図に|したがって|進んで|ください', 1)]),

G('n3-ni-tsurete', '〜につれて', 'as (gradually)', 'dictionary form・N + につれて',
  'A gradual change linked to another: 時間がたつにつれて、悲しみも消えた.',
  [['日本語が上手になるにつれて、日本の生活が楽しくなった。', 'As my Japanese improved, life in Japan became more fun.'], ['時間がたつにつれて、空が明るくなってきた。', 'As time passed, the sky got brighter.']],
  [C('年をとる＿＿、体が弱くなる。', 'につれて|について|にとって|によって'), B('As it gets closer to the exam, I get nervous.', '試験が近づくにつれて|だんだん|緊張してきた')]),

G('n3-to-tomo-ni', 'N とともに', 'together with / as', 'N・dictionary form + とともに',
  'Formal "with" (家族とともに), or "at the same time / as" (経済の発展とともに).',
  [['家族とともに、新しい年を迎えた。', 'I welcomed the new year with my family.'], ['人口が増えるとともに、問題も増えた。', 'As the population grew, problems also grew.']],
  [C('仲間＿＿、困難を乗り越えた。', 'とともに|として|にとって|について'), O('', '。', '技術の|進歩と|ともに|生活が便利になった', 2)]),

G('n3-ippou', '〜一方(で)', 'while / on the other hand', 'plain form (な-adj + な・である, N + である) + 一方(で)',
  'Contrasts two sides: 仕事が増える一方で、給料は増えない.',
  [['この町は便利な一方で、家賃が高い。', 'This town is convenient, but on the other hand rent is high.'], ['兄は勉強ができる一方、スポーツは苦手だ。', 'My brother is good at studying, but bad at sports.']],
  [C('スマホは便利な＿＿、使いすぎると目に悪い。', '一方で|ばかりで|おかげで|せいで'), B('Work increased while pay stayed the same.', '仕事は増えた|一方で|給料は変わらない')]),

G('n3-hodo', '〜ほど (degree)', 'so much that / to the point of', 'plain form・N + ほど',
  'Shows how extreme: 泣きたいほど痛い, 死ぬほど疲れた. Also 〜ほど〜ない (N4).',
  [['足が痛くて、歩けないほどだった。', 'My leg hurt so much I could hardly walk.'], ['今日は死ぬほど忙しかった。', 'I was insanely busy today.']],
  [C('おなかが痛くて、立てない＿＿だった。', 'ほど|ばかり|さえ|こそ'), O('', '。', '信じられない|ほど|安い|値段だ', 1)]),

G('n3-ba-hodo', '〜ば〜ほど', 'the more … the more', 'ば-form + dictionary form + ほど (な-adj: なら〜なほど)',
  'Two things increasing together: 練習すればするほど上手になる.',
  [['練習すればするほど上手になる。', 'The more you practice, the better you get.'], ['考えれば考えるほど分からなくなる。', 'The more I think, the less I understand.']],
  [C('日本語は勉強すれば＿＿ほど、おもしろくなる。', 'する|した|して|すれ'), B('The cheaper, the better.', '安ければ|安いほど|いい')]),

G('n3-ta-totan', '〜たとたん(に)', 'the moment / as soon as (unexpected)', 'た-form + とたん(に)',
  'Right after A, something sudden or unexpected happens: 立ったとたん、めまいがした. Not for your own planned actions.',
  [['家を出たとたん、雨が降り出した。', 'The moment I left the house, it started to rain.'], ['ベッドに入ったとたんに寝てしまった。', 'I fell asleep as soon as I got into bed.']],
  [C('ドアを＿＿とたん、猫が飛び出してきた。', '開けた|開ける|開けて|開け'), O('', '。', '彼は|座った|とたん|寝てしまった', 2)]),

G('n3-ta-tokoro', '〜たところ', 'when I did (and found)', 'た-form + ところ',
  'You did something and found a result: 店に電話したところ、もう閉まっていた.',
  [['店に電話したところ、今日は休みだと言われた。', 'When I called the shop, they said it was closed today.'], ['先生に相談したところ、いいアドバイスをもらえた。', 'When I consulted my teacher, I got good advice.']],
  [C('駅員に聞いた＿＿、電車は止まっているそうだ。', 'ところ|ところに|ばかり|まま'), B('When I tried it on, it was too small.', '着てみた|ところ|小さすぎた')]),

G('n3-te-hajimete', 'V てはじめて', 'not until / only after', 'て-form + はじめて',
  'You only realize or can do B after A: 病気になってはじめて健康の大切さが分かった.',
  [['日本に来てはじめて、納豆を食べた。', 'I ate natto for the first time after coming to Japan.'], ['親になってはじめて、親の大変さが分かった。', 'Only after becoming a parent did I understand how hard it is.']],
  [C('一人暮らしをし＿＿はじめて、家事の大変さが分かった。', 'て|た|る|ず'), O('', '。', '失って|はじめて|大切さに|気づいた', 1)]),

G('n3-te-kara-denai-to', 'V てからでないと', 'not until / unless … first', 'て-form + からでないと・からでなければ + negative',
  'B can\'t happen before A: 予約してからでないと入れない.',
  [['お金を払ってからでないと、入れません。', 'You can\'t enter until you pay.'], ['店長に聞いてからでないと、決められない。', 'I can\'t decide without asking the manager first.']],
  [C('実際に見て＿＿、買うかどうか決められない。', 'からでないと|からといって|ばかりで|ところで'), B('You can\'t play until you finish your homework.', '宿題を終えてからでないと|遊んでは|いけない')]),

G('n3-koto-rule', '〜こと (instruction)', 'must / do (written rules)', 'dictionary form・ない-form + こと',
  'Written instructions and rules at the end of a sentence: 九時までに来ること. 遅れないこと.',
  [['レポートは金曜日までに出すこと。', 'Reports must be submitted by Friday.'], ['教室で携帯電話を使わないこと。', 'Do not use mobile phones in the classroom.']],
  [C('（注意）試験中は話さない＿＿。', 'こと|もの|ため|はず'), O('', '。', '名前は|ペンで|書く|こと', 3)]),

G('n3-mono-da', '〜ものだ', 'that\'s how it is / used to (nostalgia)', 'dictionary form + ものだ / た-form + ものだ',
  'A general truth or advice (人の話はよく聞くものだ), or nostalgic past habits (子どもの頃よく川で遊んだものだ).',
  [['子どものころは、よく友だちと川で遊んだものだ。', 'As a child I would often play in the river with friends.'], ['時間がたつのは早いものですね。', 'Time really flies, doesn\'t it.']],
  [C('学生時代は、朝まで友だちと＿＿ものだ。', '話した|話して|話そう|話せ'), B('People change.', '人は|変わる|ものだ')]),

G('n3-mono-desu-kara', '〜ものですから / もので', 'because (excuse)', 'plain form (な-adj + な, N + な) + ものですから・もので',
  'An apologetic explanation for something: 電車が遅れたものですから、遅刻しました. Casual: もんで / もん.',
  [['道が込んでいたものですから、遅くなりました。', 'The roads were busy, so I\'m late.'], ['知らなかったもので、すみません。', 'I didn\'t know, sorry.']],
  [C('目覚ましが鳴らなかった＿＿、寝坊してしまいました。', 'ものですから|ものなら|ものの|ものか'), O('', '。', '急に|用事ができた|ものですから|失礼します', 2)]),

G('n3-ppoi', '〜っぽい', '-ish / seems like / tends to', 'N・ます-stem・い-adj − い + っぽい',
  'Casual: 子どもっぽい (childish), 忘れっぽい (forgetful), 白っぽい (whitish), 風邪っぽい.',
  [['最近、忘れっぽくなった。', 'I\'ve gotten forgetful lately.'], ['彼は大人なのに、子どもっぽい。', 'He\'s an adult, but childish.']],
  [C('なんだか熱がある。風邪＿＿な。', 'っぽい|がち|だらけ|向き'), B('She often gets angry.', '彼女は|怒り|っぽい')]),

G('n3-gachi', '〜がち', 'tend to (something bad)', 'ます-stem・N + がち',
  'A tendency, usually negative: 冬は風邪をひきがちだ, 病気がちの子.',
  [['冬は家にこもりがちになる。', 'In winter I tend to stay indoors.'], ['この時計は遅れがちだ。', 'This watch tends to run slow.']],
  [C('忙しいと、食事を抜き＿＿だ。', 'がち|っぽい|だらけ|向け'), O('', '。', '雨の日は|気分が|落ち込み|がちだ', 3)]),

G('n3-gimi', '〜気味', 'a bit / slightly (feeling)', 'ます-stem・N + 気味',
  'A slight sign of something: 風邪気味, 疲れ気味, 太り気味.',
  [['今日はちょっと風邪気味です。', 'I feel like I\'m coming down with a cold today.'], ['最近、疲れ気味だ。', 'I\'ve been a bit tired lately.']],
  [C('最近運動していないので、太り＿＿だ。', '気味|向け|っぽい|だらけ'), B('My boss looks a little tired.', '部長は|少し疲れ|気味だ')]),

G('n3-to-iu-koto-da', '〜ということだ', 'I hear / that means', 'plain form + ということだ',
  'Reported information (formal そうだ), or a conclusion: つまり、来ないということだ.',
  [['ニュースによると、台風が近づいているということだ。', 'According to the news, a typhoon is approaching.'], ['返事がないということは、だめだということだ。', 'No reply means it\'s a no.']],
  [C('天気予報によると、明日は大雪だ＿＿。', 'ということだ|というものだ|というより|ということに'), O('', '。', 'つまり|彼は|来ない|ということだ', 3)]),

G('n3-to-iu-no-wa', '〜というのは', 'what … means is / (topic)', 'N・plain form + というのは',
  'Introduces something to define or explain: 「積ん読」というのは、本を買っても読まないことだ.',
  [['「KY」というのは、空気が読めないという意味です。', '"KY" means not being able to read the situation.'], ['留学するというのは、簡単なことではない。', 'Studying abroad is not an easy thing.']],
  [C('「ドタキャン」＿＿、直前にキャンセルすることです。', 'というのは|というより|ということで|といっても'), B('Living alone means doing everything yourself.', '一人暮らしというのは|何でも自分で|することだ')]),

G('n3-to-iu-yori', '〜というより', 'rather than (more accurately)', 'plain form・N + というより',
  'Corrects to a better description: 涼しいというより寒い (it\'s cold rather than cool).',
  [['今日は涼しいというより寒い。', 'Today is cold rather than cool.'], ['彼は友だちというより家族のような存在だ。', 'He is more like family than a friend.']],
  [C('この料理は辛い＿＿、痛い。', 'というより|というのは|ということは|としたら'), O('', '。', '彼女は|先生というより|お姉さん|みたいだ', 1)]),

G('n3-ni-shite-wa', '〜にしては', 'for (considering it is)', 'plain form・N + にしては',
  'Surprising against what you\'d expect: 初めてにしては上手だ (good for a first time).',
  [['初めてにしては、上手にできましたね。', 'You did well for a first time.'], ['この店は駅前にしては静かだ。', 'This shop is quiet for being in front of the station.']],
  [C('十二月＿＿、今日は暖かい。', 'にしては|にとって|によって|に対して'), B('He is tall for a child.', '子どもにしては|背が|高い')]),

G('n3-wari-ni', '〜わりに(は)', 'considering / for', 'plain form (な-adj + な, N + の) + わりに',
  'Not as much as expected: 値段のわりにおいしい, 勉強したわりに点が悪い.',
  [['この店は値段のわりにおいしい。', 'This restaurant is good for the price.'], ['よく食べるわりに、太らない。', 'He doesn\'t gain weight considering how much he eats.']],
  [C('一生懸命勉強した＿＿、点数がよくなかった。', 'わりに|おかげで|ために|うちに'), O('', '。', '年の|わりに|若く|見える', 1)]),

G('n3-kuse-ni', '〜くせに', 'even though (criticism)', 'plain form (な-adj + な, N + の) + くせに',
  'Criticizes someone: 知っているくせに教えてくれない. Strong; don\'t use about yourself or superiors.',
  [['知っているくせに、教えてくれない。', 'He knows, but won\'t tell me.'], ['下手なくせに、文句ばかり言う。', 'He\'s bad at it, yet he just complains.']],
  [C('自分は何もしない＿＿、人には厳しい。', 'くせに|おかげで|わりで|ために'), B('Even though he\'s a child, he talks like an adult.', '子どものくせに|大人みたいな|話し方をする')]),

G('n3-ba-yokatta', '〜ばよかった', 'I wish I had / should have', 'ば-form + よかった (〜なければよかった)',
  'Regret about the past: もっと勉強すればよかった. Same as たらよかった.',
  [['もっと早く家を出ればよかった。', 'I should have left home earlier.'], ['あんなこと、言わなければよかった。', 'I wish I hadn\'t said that.']],
  [C('かさを持って＿＿よかった。', 'くれば|くると|くる|こよう'), O('', '。', 'もっと|勉強して|おけば|よかった', 2)]),

G('n3-temo-kamawanai', 'V てもかまわない', 'it\'s fine to / I don\'t mind', 'て-form + もかまわない',
  'More formal てもいい: 明日でもかまいません.',
  [['書類は明日出してもかまいません。', 'You may submit the documents tomorrow.'], ['少しぐらい遅れてもかまわないよ。', 'It\'s fine if you\'re a little late.']],
  [C('鉛筆で書いて＿＿。', 'もかまいません|はいけません|しかありません|ばかりです'), B('You don\'t mind if I open the window?', '窓を開けても|かまいません|か')]),

G('n3-nakute-wa', '〜なくてはならない / なくてはいけない', 'must', 'ない-form − い + くてはならない (casual: なくちゃ)',
  'Same as なければならない. なくちゃ is very common in speech: もう行かなくちゃ.',
  [['明日までにこれを終わらせなくてはならない。', 'I must finish this by tomorrow.'], ['もう帰らなくちゃ。', 'I have to go home now.']],
  [C('ビザの更新をし＿＿ならない。', 'なくては|なくても|ないで|ずに'), O('', '。', '朝早く|起きなくちゃ|いけないから|もう寝る', 1)]),

G('n3-te-hoshii', 'V てほしい', 'want someone to do', 'person + に + て-form + ほしい / ないでほしい',
  'What you want others to do: 彼にもっと話してほしい. To superiors, use ていただきたい.',
  [['友だちに引っ越しを手伝ってほしい。', 'I want my friend to help me move.'], ['この話はだれにも言わないでほしい。', 'I don\'t want you to tell anyone about this.']],
  [C('母にもっと長生きして＿＿。', 'ほしい|あげたい|くれたい|もらいたがる'), B('I want you to listen to me.', '私の話を|聞いて|ほしい')]),

G('n3-sasete-itadaku', 'V させていただく', 'humbly do (with permission)', 'causative て-form + いただく',
  'Very polite way to say you will do something: 本日は休ませていただきます. Overused in business, but you\'ll hear it everywhere.',
  [['本日はこれで失礼させていただきます。', 'I will take my leave now.'], ['資料を拝見させていただきました。', 'I have looked at the materials.']],
  [C('では、説明を始め＿＿いただきます。', 'させて|られて|られさせて|させられて'), O('', '。', '明日は|休ませて|いただきたいの|ですが', 1)]),

G('n3-rareru-respect', '〜れる・〜られる (respect)', 'respectful verb (same form as passive)', 'passive form used for a superior\'s action',
  'A light respectful form: 社長が来られました, 先生は何時に帰られますか. Context tells it from passive.',
  [['部長はもう帰られました。', 'The department manager has already gone home.'], ['先生はどんな本を書かれましたか。', 'What kind of book did the professor write?']],
  [C('社長は明日、大阪へ行か＿＿予定です。', 'れる|ず|させる|られる'), B('What time will you leave?', '何時に|出発され|ますか')]),

G('n3-tsuide-ni', '〜ついでに', 'while (doing something anyway)', 'dictionary form・た-form・N + の + ついでに',
  'Doing B as an extra while doing A: 買い物のついでに銀行に寄る.',
  [['駅に行くついでに、手紙を出してきます。', 'I\'ll mail the letter while I\'m going to the station.'], ['散歩のついでに、パンを買ってきた。', 'I bought bread while I was out for a walk.']],
  [C('コンビニに行く＿＿、牛乳も買ってきて。', 'ついでに|かわりに|たびに|うちに'), O('', '。', '出張の|ついでに|友だちに|会った', 1)]),

G('n3-kiri', '〜きり', 'only / since (and nothing after)', 'N + きり / た-form + きり + negative',
  'Only (二人きり), or something happened and then nothing more (出かけたきり帰ってこない).',
  [['彼とは去年会ったきり、連絡していない。', 'I haven\'t contacted him since meeting him last year.'], ['二人きりで話したい。', 'I want to talk with just the two of us.']],
  [C('息子は朝出かけた＿＿、まだ帰ってこない。', 'きり|ばかり|ところ|うちに'), B('I read that book only once.', 'その本は|一度読んだ|きりだ')]),

G('n3-zutsu', 'N ずつ', 'each / at a time', 'number・amount + ずつ',
  'The same amount for each or each time: 一人二つずつ, 少しずつ上手になる.',
  [['毎日少しずつ漢字を覚えています。', 'I\'m learning kanji little by little every day.'], ['一人に三枚ずつ配ってください。', 'Please hand out three sheets to each person.']],
  [C('日本語が少し＿＿上手になってきた。', 'ずつ|こそ|しか|ほど'), O('', '。', '毎日|十個ずつ|新しい言葉を|覚える', 1, '毎日|新しい言葉を|十個ずつ|覚える', '新しい言葉を|毎日|十個ずつ|覚える')]),

G('n3-kakeru', 'V かける / かけの N', 'half-done / about to', 'ます-stem + かける・かけだ・かけの',
  'Started but not finished: 読みかけの本, 食べかけのパン. Also "almost": 死にかけた.',
  [['机の上に読みかけの本がある。', 'There\'s a half-read book on the desk.'], ['言いかけて、やめた。', 'I started to say something, then stopped.']],
  [C('飲み＿＿のコーヒーが冷めてしまった。', 'かけ|すぎ|きり|ながら'), B('There\'s some half-eaten cake in the fridge.', '冷蔵庫に|食べかけの|ケーキがある')]),

G('n3-kirenai', 'V きれない / きる', 'can\'t finish / do completely', 'ます-stem + きる・きれる・きれない',
  'Doing completely (使いきる = use up), or not able to finish (食べきれない).',
  [['こんなにたくさん、一人では食べきれない。', 'I can\'t eat this much by myself.'], ['お金を全部使いきってしまった。', 'I used up all my money.']],
  [C('宿題が多すぎて、一日でやり＿＿。', 'きれない|かけない|すぎない|ださない'), O('', '。', '星が|多すぎて|数え|きれない', 3)]),

G('n3-naosu', 'V 直す', 'redo / do again (better)', 'ます-stem + 直す',
  'Doing something again to fix it: 書き直す, 考え直す, やり直す.',
  [['間違いが多いので、作文を書き直した。', 'There were many mistakes, so I rewrote the essay.'], ['もう一度考え直してください。', 'Please reconsider.']],
  [C('電話番号が違ったので、かけ＿＿。', '直した|続けた|始めた|出した'), B('I want to start over from the beginning.', '最初から|やり直し|たい')]),

G('n3-au', 'V 合う', 'do to each other', 'ます-stem + 合う',
  'A mutual action: 助け合う, 話し合う, 愛し合う.',
  [['困ったときは、助け合いましょう。', 'Let\'s help each other when we\'re in trouble.'], ['問題について話し合った。', 'We discussed the problem together.']],
  [C('二人は顔を見＿＿、笑った。', '合って|直して|かけて|きって'), O('', '。', 'みんなで|意見を|出し|合った', 2, '意見を|みんなで|出し|合った')]),

G('n3-ni-mukete', 'N に向けて', 'toward (a goal)', 'N + に向けて(の N)',
  'Preparing toward a goal or aiming at someone: 試験に向けて勉強する.',
  [['七月の試験に向けて、毎日勉強している。', 'I\'m studying every day toward the July exam.'], ['海外に向けての発信が増えている。', 'Messages aimed at overseas audiences are increasing.']],
  [C('オリンピック＿＿、練習が始まった。', 'に向けて|に対して|にとって|によって'), B('I\'m saving money toward studying abroad.', '留学に|向けて|お金をためている')]),

G('n3-muke', 'N 向け', 'made for / aimed at', 'N + 向け(の N・に)',
  'Designed for a target group: 子ども向けの本, 外国人向けのガイド.',
  [['これは子ども向けの映画です。', 'This is a movie for children.'], ['外国人向けに、英語の説明もある。', 'There\'s an English explanation for foreigners too.']],
  [C('この雑誌は若い女性＿＿だ。', '向け|向かい|用心|ため'), O('', '。', '初心者|向けの|日本語の|教科書', 1)]),

G('n3-muki', 'N 向き', 'suitable for', 'N + 向き(の N・だ)',
  'Naturally suited to someone (not necessarily made for them): この仕事は若い人向きだ. Compare 向け (made for).',
  [['この料理は辛くないので、子ども向きです。', 'This dish isn\'t spicy, so it suits children.'], ['この部屋は南向きで明るい。', 'This room faces south and is bright.']],
  [C('このコースは坂が少なくて、初心者＿＿だ。', '向き|向けて|向かい|向かって'), B('This job is suited to people who like talking.', 'この仕事は|話すのが好きな人|向きだ')]),

G('n3-ni-kawatte', 'N に代わって', 'in place of / on behalf of', 'N + に代わって',
  'Formal 代わりに: 社長に代わって挨拶する, 人に代わって機械が働く.',
  [['部長に代わって、私がご説明します。', 'I will explain on behalf of the department manager.'], ['最近は人に代わってロボットが働く工場もある。', 'These days some factories have robots working in place of people.']],
  [C('病気の父＿＿、私が会議に出席した。', 'に代わって|にとって|に対して|について'), O('', '。', '手紙に|代わって|メールが|使われている', 1)]),

G('n3-wo-chuushin-ni', 'N を中心に', 'centered on / mainly', 'N + を中心に(して / とした)',
  'The center or main part: 若者を中心に人気がある.',
  [['このアプリは若者を中心に人気がある。', 'This app is popular mainly among young people.'], ['駅を中心に町が広がっている。', 'The town spreads out around the station.']],
  [C('東京＿＿中心に、雪が降った。', 'を|に|が|で'), B('We will study mainly kanji this month.', '今月は|漢字を中心に|勉強します')]),

G('n3-wo-tooshite', 'N を通して', 'through / via / throughout', 'N + を通して',
  'By means of (友人を通して知り合う), or throughout a period (一年を通して暖かい).',
  [['友だちを通して、彼女と知り合った。', 'I got to know her through a friend.'], ['この島は一年を通して暖かい。', 'This island is warm all year round.']],
  [C('アルバイト＿＿、いろいろな人と出会えた。', 'を通して|にとって|に対して|として'), O('', '。', '一年を|通して|雨が|多い', 1)]),

G('n3-ni-yoru', 'N による N', 'caused by / by means of (before a noun)', 'N + による + N',
  'Noun-modifying form of によって: 地震による被害, 台風による停電.',
  [['台風による被害が大きかった。', 'The damage from the typhoon was large.'], ['人による違いがある。', 'There are differences depending on the person.']],
  [C('事故＿＿けが人はいなかった。', 'による|にとって|に関し|について'), B('Damage from the earthquake is being investigated.', '地震による|被害を|調べている')]),

G('n3-sou-ni-nai', '〜そうにない / そうもない', 'unlikely to / doesn\'t look like', 'ます-stem + そうにない・そうもない',
  'Negative of the "looks like" そう: 今日中に終わりそうにない.',
  [['この仕事は今日中に終わりそうにない。', 'This work doesn\'t look like it\'ll be done today.'], ['雨はやみそうもない。', 'The rain doesn\'t look like it will stop.']],
  [C('こんなにたくさんは、食べられ＿＿。', 'そうにない|そうで|ようにない|らしくない'), O('', '。', '彼は|約束の時間に|間に合い|そうにない', 3)]),

G('n3-noni-purpose', '〜のに (purpose / for)', 'for / in order to (use, time, cost)', 'dictionary form + のに + 使う・便利・必要・かかる',
  'What something is used for or what it takes: この箱は荷物を送るのに便利だ, 駅に行くのに十分かかる.',
  [['このかばんは旅行するのにちょうどいい。', 'This bag is just right for traveling.'], ['家を買うのに、たくさんお金が必要だ。', 'You need a lot of money to buy a house.']],
  [C('このはさみは紙を切る＿＿使います。', 'のに|ので|のは|のを'), B('It takes an hour to get to school.', '学校に行くのに|一時間|かかる')]),

G('n3-nara-de', '〜なら〜で / 〜ば〜たで', 'if so, then … (either way)', 'N + なら + N + で / V ば + V で',
  'Accepting either result: お金があればあったで、使ってしまう (if I have money, I just spend it).',
  [['時間があればあったで、だらだらしてしまう。', 'If I have time, I just end up lazing around.'], ['雨なら雨で、家で楽しもう。', 'If it rains, so be it, let\'s enjoy ourselves at home.']],
  [C('車があればあった＿＿、お金がかかる。', 'で|ら|と|に'), O('', '。', '失敗したら|したで|次に|生かせばいい', 1)]),

G('n3-ni-kagiri', '〜限り', 'as long as / as far as', 'dictionary form・ている・ない-form・N + の + 限り',
  'Within a condition: 私が知っている限り, 体が動く限り働く, 雨が降らない限り試合はある.',
  [['私が知っている限り、彼は一度も遅刻したことがない。', 'As far as I know, he has never been late.'], ['反対されない限り、この計画を進めます。', 'Unless there\'s opposition, I\'ll go ahead with this plan.']],
  [C('体が元気な＿＿、働き続けたい。', '限り|ばかり|だけに|ほどに'), B('As far as I can see, no one is there.', '私が見た|限り|誰もいない')]),

G('n3-dake-ni', '〜だけに / 〜だけあって', 'as might be expected (because)', 'plain form (な-adj + な, N) + だけあって・だけに',
  'Natural result of a fact, often praise: プロだけあって上手だ. だけに also for disappointment: 期待していただけに残念だ.',
  [['さすがプロだけあって、料理がおいしい。', 'As you\'d expect from a professional, the food is delicious.'], ['期待していただけに、がっかりした。', 'Because I had high hopes, I was all the more disappointed.']],
  [C('十年日本に住んでいる＿＿、日本語がぺらぺらだ。', 'だけあって|くせに|わりに|せいで'), O('', '。', '有名な店|だけあって|いつも|込んでいる', 1)]),

G('n3-kara-to-itte', '〜からといって', 'just because … doesn\'t mean', 'plain form + からといって + negative',
  'Rejects a simple conclusion: 高いからといっていいとは限らない.',
  [['日本人だからといって、敬語が上手だとは限らない。', 'Just because someone is Japanese doesn\'t mean they\'re good at keigo.'], ['忙しいからといって、食事を抜くのはよくない。', 'Being busy is no reason to skip meals.']],
  [C('日本に住んでいる＿＿、日本語が話せるわけではない。', 'からといって|からこそ|からには|からして'), B('Just because it\'s cheap, don\'t buy too much.', '安いからといって|買いすぎては|いけない')]),

G('n3-mo-ba-mo', 'N も V ば N も V', 'both … and (listing)', 'N も + ば-form, N も …',
  'Adds similar facts: 彼は歌も歌えばピアノもひける (he both sings and plays piano).',
  [['この町は海もあれば山もある。', 'This town has both the sea and mountains.'], ['彼女は料理もできれば、裁縫もできる。', 'She can both cook and sew.']],
  [C('人生、いい時もあれ＿＿、悪い時もある。', 'ば|ど|て|と'), O('', '。', '雨の日も|あれば|晴れの日も|ある', 1)]),

G('n3-ka-to-omou-to', '〜かと思うと / 〜かと思ったら', 'just when (something else happened)', 'た-form + かと思うと・かと思ったら',
  'Right after one thing, something different happened, often surprising: 泣いたかと思うと笑っている.',
  [['晴れたかと思ったら、また雨が降ってきた。', 'Just when it cleared up, it started raining again.'], ['帰ってきたかと思うと、すぐ出かけた。', 'No sooner had he come home than he went out again.']],
  [C('赤ちゃんは泣いた＿＿、もう笑っている。', 'かと思ったら|からといって|ところで|ばかりに'), B('Just as I thought he had gone to bed, he got up.', '寝たかと思ったら|もう|起きてきた')]),

G('n3-hajime', 'N をはじめ(として)', 'starting with / including', 'N + をはじめ(として)',
  'Names the main example in a group: 社長をはじめ、社員全員が参加した.',
  [['東京をはじめ、日本の大都市を回った。', 'I toured Japan\'s big cities, starting with Tokyo.'], ['校長先生をはじめ、多くの先生が来てくれた。', 'Many teachers came, including the principal.']],
  [C('すし＿＿、日本料理は海外でも人気がある。', 'をはじめ|をめぐって|をこめて|をもとに'), O('', '。', '家族を|はじめ|たくさんの人に|支えられた', 1)]),
];
