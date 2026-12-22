import { G, C, O, B } from './g.mjs';

export default [
G('n2-ni-kakawarazu', 'N にかかわらず', 'regardless of', 'N (often pairs: 天候、年齢、経験の有無) + にかかわらず',
  'Something applies no matter which: 経験にかかわらず応募できる. Often with opposites: 好き嫌いにかかわらず.',
  [['年齢にかかわらず、だれでも参加できます。', 'Anyone can take part, regardless of age.'], ['天気にかかわらず、試合は行われる。', 'The match will be held regardless of the weather.']],
  [C('経験の有無＿＿、やる気のある人を募集しています。', 'にかかわらず|にとって|に沿って|に加えて'), O('', '。', '参加する|しないに|かかわらず|返事をください', 2)]),

G('n2-ni-mo-kakawarazu', '〜にもかかわらず', 'despite / even though', 'plain form・N + にもかかわらず',
  'Formal のに: 雨にもかかわらず、多くの人が集まった. Unlike のに, the second part can be neutral.',
  [['雨にもかかわらず、たくさんの人が来てくれた。', 'Despite the rain, many people came.'], ['彼は熱があるにもかかわらず、仕事に来た。', 'He came to work even though he had a fever.']],
  [C('注意した＿＿、同じ間違いをくり返した。', 'にもかかわらず|に応じて|に沿って|に先立って'), B('Despite studying hard, he failed.', '一生懸命勉強したにもかかわらず|彼は|不合格だった')]),

G('n2-ni-oujite', 'N に応じて', 'according to / depending on', 'N + に応じて(の N)',
  'Adjusting to something: 予算に応じて, 能力に応じた仕事.',
  [['予算に応じて、プランを選べます。', 'You can choose a plan according to your budget.'], ['働いた時間に応じて給料が払われる。', 'Pay is given according to hours worked.']],
  [C('レベル＿＿、クラスが分かれています。', 'に応じて|にかかわらず|に反して|に先立って'), O('', '。', '客の|注文に|応じて|料理を作る', 2)]),

G('n2-mono-no', '〜ものの', 'although (but the result is different)', 'plain form (な-adj + な・である, N + である) + ものの',
  'Admits A, but B doesn\'t follow as expected: 免許は取ったものの、運転していない.',
  [['免許は取ったものの、まだ一度も運転していない。', 'I got a license, but I still haven\'t driven once.'], ['頭では分かっているものの、なかなかやめられない。', 'I understand it in my head, but I just can\'t quit.']],
  [C('日本に来た＿＿、まだ日本人の友だちがいない。', 'ものの|ものなら|ものだから|ものか'), B('I bought a guitar, but I rarely play it.', 'ギターを買ったものの|ほとんど|弾いていない')]),

G('n2-wake-ni-wa-ikanai', 'V わけにはいかない', 'can\'t (for social or moral reasons)', 'dictionary form + わけにはいかない',
  'You could, but you shouldn\'t: 大事な会議だから休むわけにはいかない.',
  [['明日は試験だから、遊ぶわけにはいかない。', 'There\'s an exam tomorrow, so I can\'t go out and play.'], ['先輩の頼みなので、断るわけにはいかない。', 'It\'s my senior\'s request, so I can\'t refuse.']],
  [C('店長が一人で忙しそうなので、先に帰る＿＿。', 'わけにはいかない|わけになる|わけだ|わけにする'), O('', '。', '車で来たから|お酒を|飲むわけには|いかない', 2)]),

G('n2-nai-wake-ni-wa-ikanai', 'V ないわけにはいかない', 'have to (no way not to)', 'ない-form + わけにはいかない',
  'Obligation from circumstances: 招待されたから、行かないわけにはいかない.',
  [['上司に誘われたので、行かないわけにはいかない。', 'My boss invited me, so I can\'t not go.'], ['約束したから、やらないわけにはいかない。', 'I promised, so I have to do it.']],
  [C('みんなが待っているから、＿＿わけにはいかない。', '行かない|行く|行こう|行った'), B('It\'s a friend\'s wedding, so I have to attend.', '友だちの結婚式だから|出席しない|わけにはいかない')]),

G('n2-kara-koso', '〜からこそ', 'precisely because', 'plain form + からこそ',
  'Stresses the reason as the real one: 好きだからこそ厳しく言う.',
  [['あなたのことが大切だからこそ、厳しく言うのです。', 'It\'s precisely because I care about you that I\'m being strict.'], ['苦労したからこそ、今の成功がある。', 'It\'s because I struggled that I have my success now.']],
  [C('失敗した＿＿、学べることがある。', 'からこそ|からには|からといって|からして'), O('', '。', '毎日練習した|からこそ|優勝|できた', 1)]),

G('n2-ni-chigainai', '〜に違いない', 'must be / no doubt', 'plain form (N・な-adj without だ) + に違いない',
  'A confident guess: 電気がついているから、家にいるに違いない.',
  [['あの店はいつも込んでいるから、おいしいに違いない。', 'That place is always crowded, so it must be good.'], ['犯人はあの男に違いない。', 'The culprit must be that man.']],
  [C('かばんがないから、彼はもう帰った＿＿。', 'に違いない|に決まった|とは限らない|わけがない'), B('She must be tired.', '彼女は|疲れている|に違いない')]),

G('n2-ni-kimatte-iru', '〜に決まっている', 'surely / definitely (I\'m sure)', 'plain form (N・な-adj without だ) + に決まっている',
  'Very sure, often subjective or casual: そんなの無理に決まってる.',
  [['こんな雨じゃ、試合は中止に決まっている。', 'With rain like this, the game is surely cancelled.'], ['一日で全部覚えるなんて、無理に決まってるよ。', 'Memorizing it all in a day is obviously impossible.']],
  [C('毎日遅くまで遊んでいたら、成績が下がる＿＿。', 'に決まっている|に限っている|に応じている|にかけている'), O('', '。', 'そんな話|うそに|決まって|いる', 1)]),

G('n2-wo-kikkake-ni', 'N をきっかけに', 'triggered by / taking the opportunity of', 'N・〜の + をきっかけに(して)',
  'Something that started a change: 留学をきっかけに、料理を始めた.',
  [['アニメをきっかけに、日本語の勉強を始めた。', 'I started studying Japanese because of anime.'], ['結婚をきっかけに、たばこをやめた。', 'I quit smoking when I got married.']],
  [C('病気＿＿、健康に気をつけるようになった。', 'をきっかけに|をめぐって|をもとに|をこめて'), B('I moved to Japan because of a job.', '就職を|きっかけに|日本に引っ越した')]),

G('n2-zaru-wo-enai', 'V ざるを得ない', 'have no choice but to', 'ない-form − ない + ざるを得ない (する → せざるを得ない)',
  'Reluctant necessity: 雨だから、中止せざるを得ない. Note する becomes せざる.',
  [['熱が高いので、休まざるを得ない。', 'My fever is high, so I have no choice but to rest.'], ['予算がないので、計画を変更せざるを得ない。', 'There\'s no budget, so we have to change the plan.']],
  [C('台風が来ているので、旅行は中止＿＿を得ない。', 'せざる|しざる|さざる|すざる'), O('', '。', '人が|足りないので|残業せざるを|得ない', 2)]),

G('n2-hanmen', '〜反面', 'on the other hand / while', 'plain form (な-adj + な・である, N + である) + 反面',
  'Two opposite sides of one thing: 便利な反面、危険もある.',
  [['都会の生活は便利な反面、ストレスも多い。', 'City life is convenient, but it is also stressful.'], ['この仕事は楽しい反面、責任が重い。', 'This job is fun, but the responsibility is heavy.']],
  [C('ネットは便利な＿＿、問題も多い。', '反面|からには|あげく|末に'), B('Living alone is free, but lonely.', '一人暮らしは|自由な反面|さびしい')]),

G('n2-ni-suginai', '〜にすぎない', 'merely / no more than', 'plain form・N + にすぎない',
  'Makes something small: 私の意見は一つの考えにすぎない.',
  [['これは私の個人的な意見にすぎません。', 'This is merely my personal opinion.'], ['合格者は全体の一割にすぎない。', 'Those who passed are only ten percent of the total.']],
  [C('うわさは、うわさ＿＿。', 'にすぎない|に違いない|に決まっている|にほかならない'), O('', '。', '彼は|まだ|新人に|すぎない', 2)]),

G('n2-ni-kagitte', 'N に限って', 'only (just) when / of all people', 'N + に限って',
  'Bad luck at the worst time (急いでいる時に限って電車が遅れる), or "N, of all people, wouldn\'t" (うちの子に限って).',
  [['急いでいる時に限って、電車が遅れる。', 'The train is always late just when I\'m in a hurry.'], ['うちの子に限って、そんなことはしません。', 'My child, of all children, would never do that.']],
  [C('かさを持っていない日＿＿、雨が降る。', 'に限って|に限らず|にかけては|に応じて'), B('He, of all people, wouldn\'t lie.', '彼に限って|うそを|つくはずがない')]),

G('n2-ni-kagirazu', 'N に限らず', 'not only (N) / not limited to', 'N + に限らず',
  'Extends to more: 日本に限らず、多くの国で人気がある.',
  [['この歌は若者に限らず、お年寄りにも人気がある。', 'This song is popular not only with young people but also with the elderly.'], ['週末に限らず、平日も込んでいる。', 'It\'s crowded not only on weekends but on weekdays too.']],
  [C('日本＿＿、世界中でアニメが見られている。', 'に限らず|に限って|に反して|にわたって'), O('', '。', '子どもに|限らず|大人も|楽しめる', 1)]),

G('n2-dokoroka', '〜どころか', 'far from / let alone / on the contrary', 'plain form (な-adj (な), N) + どころか',
  'The reality is the opposite or much less: 休むどころか、寝る時間もない.',
  [['漢字どころか、ひらがなも書けない。', 'Far from kanji, I can\'t even write hiragana.'], ['雨はやむどころか、ますます強くなった。', 'Far from stopping, the rain got even heavier.']],
  [C('貯金する＿＿、借金が増えてしまった。', 'どころか|ばかりか|からには|ものの'), B('Far from resting, I don\'t even have time to eat.', '休むどころか|食べる時間も|ない')]),

G('n2-dokoro-dewa-nai', '〜どころではない', 'not the time for / no way I can', 'dictionary form・N + どころではない',
  'Too busy or troubled for something: 忙しくて、旅行どころではない.',
  [['試験前で、遊ぶどころではない。', 'It\'s right before the exam, so this is no time to play.'], ['熱があって、仕事どころではなかった。', 'I had a fever, so work was out of the question.']],
  [C('引っ越しの準備で忙しくて、テレビを見る＿＿。', 'どころではない|どころか|ほかない|にすぎない'), O('', '。', '財布をなくして|買い物|どころでは|なかった', 2)]),

G('n2-bakari-ka', '〜ばかりか', 'not only … but even', 'plain form (な-adj + な, N) + ばかりか',
  'Adds a stronger point: 彼は英語ばかりか、中国語も話せる. Often with も・まで・さえ.',
  [['彼は遅刻したばかりか、宿題も忘れた。', 'Not only was he late, he also forgot his homework.'], ['この薬は効かないばかりか、副作用もある。', 'This medicine not only doesn\'t work, it has side effects too.']],
  [C('彼女は美人な＿＿、性格もいい。', 'ばかりか|ばかりに|どころではない|反面に'), B('Not only adults but even children know this.', '大人ばかりか|子どもまで|知っている')]),

G('n2-bakari-ni', '〜ばかりに', 'just because (bad result)', 'plain form (な-adj + な・である) + ばかりに',
  'One small cause led to a bad result: 一言多かったばかりに、けんかになった.',
  [['確認しなかったばかりに、大きな問題になった。', 'Just because I didn\'t check, it became a big problem.'], ['英語が話せないばかりに、チャンスを逃した。', 'Just because I can\'t speak English, I missed the chance.']],
  [C('寝坊した＿＿、飛行機に乗り遅れた。', 'ばかりに|ばかりか|からこそ|ものの'), O('', '。', '一言|言ったばかりに|彼女を|怒らせた', 1)]),

G('n2-ue-de', 'V た上で / N の上で', 'after (doing, then decide) / in terms of', 'た-form・N + の + 上で',
  'Do A first, then B based on it: よく考えた上で決める. 〜上で(は) also means "in / when doing": 生活する上で大切なこと.',
  [['両親と相談した上で、決めます。', 'I\'ll decide after talking with my parents.'], ['日本で働く上で、敬語は大切だ。', 'Keigo is important for working in Japan.']],
  [C('内容をよく確認した＿＿、サインしてください。', '上で|上に|うちに|末に'), B('I will reply after checking the schedule.', '予定を確認した|上で|お返事します')]),

G('n2-ue-ni', '〜上に', 'in addition / on top of', 'plain form (な-adj + な・である, N + である) + 上(に)',
  'Adds a similar point: この店は安い上に、おいしい.',
  [['この部屋は広い上に、家賃も安い。', 'This room is spacious, and on top of that the rent is cheap.'], ['道に迷った上に、雨まで降ってきた。', 'I got lost, and on top of that it started raining.']],
  [C('彼は頭がいい＿＿、スポーツもできる。', '上に|上で|反面|末に'), O('', '。', '寒い|上に|風も|強い', 1)]),

G('n2-ijou-wa', '〜以上(は)', 'since / now that (so you must)', 'plain form + 以上(は)',
  'Because of a fact, something must follow: 約束した以上、守らなければならない.',
  [['引き受けた以上は、最後までやります。', 'Now that I\'ve taken it on, I\'ll see it through.'], ['学生である以上、勉強するのは当然だ。', 'Since you are a student, studying is a matter of course.']],
  [C('お金をもらう＿＿、ちゃんと仕事をしなければ。', '以上|以来|上に|反面'), B('Since you\'ve decided, do your best.', '決めた以上は|最後まで|がんばって')]),

G('n2-kara-ni-wa', '〜からには', 'now that / since (determination)', 'plain form + からには',
  'Like 以上: having done A, you\'re determined to do B: 日本に来たからには、日本語をマスターしたい.',
  [['日本に来たからには、日本語が話せるようになりたい。', 'Now that I\'m in Japan, I want to become able to speak Japanese.'], ['やるからには、一番を目指す。', 'If I\'m going to do it, I\'m aiming for first place.']],
  [C('試験を受ける＿＿、合格したい。', 'からには|からといって|からこそ|からして'), O('', '。', '約束した|からには|必ず|守る', 1)]),

G('n2-shidai', 'V 次第', 'as soon as', 'ます-stem + 次第',
  'Formal "as soon as", for planned actions: 分かり次第、お知らせします. Not for past events.',
  [['結果が出次第、ご連絡します。', 'I\'ll contact you as soon as the results are out.'], ['準備ができ次第、出発しましょう。', 'Let\'s leave as soon as we\'re ready.']],
  [C('資料が届き＿＿、お送りします。', '次第|最中|とたん|うちに'), B('I will call as soon as I arrive.', '着き|次第|電話します')]),

G('n2-shidai-de', 'N 次第で / 次第だ', 'depending on / it depends on', 'N + 次第で・次第だ',
  'The result depends on N: 努力次第で, 天気次第だ.',
  [['合格できるかどうかは、あなたの努力次第です。', 'Whether you pass depends on your effort.'], ['天気次第で、予定が変わるかもしれない。', 'Plans might change depending on the weather.']],
  [C('成功するかどうかはやり方＿＿。', '次第だ|ばかりだ|一方だ|最中だ'), O('', '。', '考え方|次第で|人生は|変わる', 1)]),

G('n2-hoka-nai', 'V ほかない / ほかはない', 'have no choice but', 'dictionary form + ほか(は)ない',
  'Formal しかない: 終電がないので歩いて帰るほかない.',
  [['バスが来ないので、歩くほかない。', 'The bus isn\'t coming, so I have no choice but to walk.'], ['だれも手伝ってくれないなら、一人でやるほかはない。', 'If no one will help, I\'ll just have to do it alone.']],
  [C('ここまで来たら、やる＿＿。', 'ほかない|ほどない|一方だ|次第だ'), B('There\'s no one else, so I have to go.', 'ほかにだれもいないから|私が行く|ほかない')]),

G('n2-ni-saishite', 'N に際して', 'on the occasion of (formal)', 'N・dictionary form + に際して(は)',
  'Formal "when doing": ご利用に際しては, 出発に際して.',
  [['ご利用に際しては、注意事項をお読みください。', 'When using this, please read the precautions.'], ['入学に際して、書類を提出する。', 'You submit documents upon entering the school.']],
  [C('契約＿＿、身分証明書が必要です。', 'に際して|に限らず|にすぎず|に反して'), O('', '。', '留学に|際して|両親に|相談した', 1, '両親に|留学に|際して|相談した')]),

G('n2-ni-atatte', 'N にあたって', 'at the time of / when starting', 'N・dictionary form + にあたって(は)',
  'Formal, before something important starts: 開会にあたって、一言ごあいさつ申し上げます.',
  [['新しい生活を始めるにあたって、家具をそろえた。', 'I got furniture together as I started my new life.'], ['開店にあたって、多くの準備が必要だった。', 'A lot of preparation was needed for opening the shop.']],
  [C('卒業する＿＿、先生にお礼の手紙を書いた。', 'にあたって|に限って|にすぎず|によらず'), B('We will explain the rules before the game starts.', '試合を始める|にあたって|ルールを説明します')]),

G('n2-ni-sakidatte', 'N に先立って', 'prior to', 'N・dictionary form + に先立って(先立ち)',
  'Something done beforehand: 発売に先立って、試写会が行われた.',
  [['映画の公開に先立って、試写会が行われた。', 'A preview was held before the movie\'s release.'], ['会議に先立ち、資料が配られた。', 'Materials were handed out before the meeting.']],
  [C('工事開始＿＿、住民への説明会が開かれた。', 'に先立って|に伴って|に沿って|にかけては'), O('', '。', '出発に|先立って|安全の|説明がある', 1)]),

G('n2-wo-moto-ni', 'N をもとに(して)', 'based on (as material)', 'N + をもとに(して)',
  'Uses N as the source: 実話をもとにした映画.',
  [['この映画は実際の事件をもとに作られた。', 'This movie was made based on a real incident.'], ['アンケートの結果をもとに、計画を立てた。', 'We made a plan based on the survey results.']],
  [C('子どものころの経験＿＿、小説を書いた。', 'をもとに|をきっかけに|をめぐって|をこめて'), B('I made this dish based on my mother\'s recipe.', '母のレシピを|もとに|この料理を作った')]),

G('n2-ni-motozuite', 'N に基づいて', 'based on (rules, facts)', 'N + に基づいて(に基づく N)',
  'Following rules or data as the basis: 法律に基づいて, データに基づいた判断.',
  [['調査の結果に基づいて、報告書を書いた。', 'I wrote the report based on the survey results.'], ['規則に基づいて処理します。', 'We will handle it according to the rules.']],
  [C('この判断は事実＿＿いる。', 'に基づいて|に限って|にわたって|に際して'), O('', '。', 'データに|基づいた|意見を|言ってください', 1)]),

G('n2-ni-sotte', 'N に沿って', 'along / in line with', 'N + に沿って(に沿った N)',
  'Physically along (川に沿って歩く), or following a plan or wish (希望に沿って).',
  [['川に沿って、桜が咲いている。', 'Cherry blossoms are blooming along the river.'], ['お客様のご希望に沿ったプランをご用意します。', 'We\'ll prepare a plan in line with your wishes.']],
  [C('マニュアル＿＿、作業を進めてください。', 'に沿って|にかかわらず|に反して|に限って'), B('Let\'s walk along this road.', 'この道に|沿って|歩きましょう')]),

G('n2-ni-watatte', 'N にわたって', 'throughout / over (a range)', 'period・area + にわたって(にわたる N)',
  'Covers a whole stretch of time or space: 三日間にわたって, 広い範囲にわたる.',
  [['会議は五時間にわたって続いた。', 'The meeting lasted for five hours.'], ['大雨で広い地域にわたって被害が出た。', 'Heavy rain caused damage over a wide area.']],
  [C('この工事は三年＿＿行われる。', 'にわたって|に先立って|に際して|をめぐって'), O('', '。', '十年に|わたる|研究が|ついに完成した', 1)]),

G('n2-wo-tsuujite', 'N を通じて', 'through / throughout', 'N + を通じて',
  'Like を通して: 友人を通じて知り合う, 一年を通じて.',
  [['インターネットを通じて、世界中の人と話せる。', 'You can talk with people all over the world through the internet.'], ['この地方は一年を通じて雨が少ない。', 'This region gets little rain throughout the year.']],
  [C('ボランティア活動＿＿、多くのことを学んだ。', 'を通じて|をめぐって|をこめて|を問わず'), B('I found this job through a friend.', '友人を|通じて|この仕事を見つけた')]),

G('n2-wo-megutte', 'N をめぐって', 'over / concerning (dispute)', 'N + をめぐって(をめぐる N)',
  'A topic of debate or conflict: 遺産をめぐって争う.',
  [['新しい空港の建設をめぐって、議論が続いている。', 'Debate continues over the construction of the new airport.'], ['お金をめぐるトラブルが多い。', 'There are many troubles over money.']],
  [C('ゴミの問題＿＿、住民の意見が分かれた。', 'をめぐって|をもとに|をきっかけに|を通じて'), O('', '。', '一つの|ポストを|めぐって|争いが起きた', 2)]),

G('n2-ni-kotaete', 'N にこたえて', 'in response to', 'N (期待・要望・声) + にこたえて(にこたえる N)',
  'Responding to wishes or expectations: ファンの声にこたえて、追加公演が決まった.',
  [['ファンの要望にこたえて、コンサートが追加された。', 'In response to fans\' requests, a concert was added.'], ['両親の期待にこたえたい。', 'I want to live up to my parents\' expectations.']],
  [C('客の声＿＿、営業時間を延ばした。', 'にこたえて|に反して|に限らず|にすぎず'), B('In response to requests, we made a smaller size.', '要望に|こたえて|小さいサイズを作りました')]),

G('n2-ni-oite', 'N において / における N', 'in / at (formal)', 'N + において・における + N',
  'Formal で for places, times and fields: 会議において, 現代社会における問題.',
  [['入学式は大ホールにおいて行われる。', 'The entrance ceremony will be held in the main hall.'], ['現代社会における問題について考える。', 'We think about problems in modern society.']],
  [C('この分野＿＿、彼は第一人者だ。', 'において|にとっての|に対して|に伴って'), O('', '。', '日本に|おける|外国人の|生活', 1)]),

G('n2-ni-tomonatte', 'N に伴って', 'along with / as (change)', 'N・dictionary form + に伴って(に伴う N)',
  'One change brings another: 人口の増加に伴って, 経済の発展に伴う問題.',
  [['高齢化に伴って、医療費が増えている。', 'Medical costs are rising along with the aging population.'], ['台風の接近に伴い、雨が強くなってきた。', 'As the typhoon approaches, the rain is getting heavier.']],
  [C('技術の進歩＿＿、生活が便利になった。', 'に伴って|に際して|に先立って|に限って'), B('Prices are rising as the yen gets weaker.', '円安に|伴って|物価が上がっている')]),

G('n2-ni-tsuki', 'N につき', 'due to / per', 'N + につき',
  'Formal notices: 工事中につき、通行止め (due to), 一人につき二枚 (per person).',
  [['本日は定休日につき、お休みです。', 'We are closed today as it is our regular holiday.'], ['お一人様につき、一点限りです。', 'Limited to one item per person.']],
  [C('（張り紙）改装中＿＿、しばらく休業します。', 'につき|にしては|に限って|にとって'), O('', '。', '参加費は|一人に|つき|千円です', 2)]),

G('n2-ni-kuwaete', 'N に加えて', 'in addition to', 'N + に加えて(加え)',
  'Adds one more thing: 雨に加えて、風も強くなった.',
  [['大雨に加えて、強い風も吹いている。', 'In addition to heavy rain, strong winds are blowing.'], ['授業料に加えて、教科書代もかかる。', 'Besides tuition, textbooks also cost money.']],
  [C('仕事＿＿、学校の勉強もあって忙しい。', 'に加えて|に限って|にすぎず|に反して'), B('In addition to Japanese, she studies Korean.', '日本語に|加えて|韓国語も勉強している')]),

G('n2-ni-kakete-wa', 'N にかけては', 'when it comes to (skill)', 'N + にかけては・にかけても',
  'Praises skill in one area: 料理にかけては、だれにも負けない.',
  [['料理にかけては、彼女の右に出る者はいない。', 'When it comes to cooking, no one beats her.'], ['足の速さにかけては、クラスで一番だ。', 'When it comes to speed, he\'s the fastest in class.']],
  [C('歌＿＿、彼はプロ並みだ。', 'にかけては|にわたっては|に際しては|に先立っては'), O('', '。', '数学に|かけては|だれにも|負けない', 1)]),

G('n2-ni-shite-mo', '〜にしても', 'even if / even granting', 'plain form・N + にしても',
  'Even accepting A, B is still the case: 忙しいにしても、連絡ぐらいはできるはずだ.',
  [['忙しいにしても、電話ぐらいできるでしょう。', 'Even if you\'re busy, you could at least call.'], ['冗談にしても、言っていいことと悪いことがある。', 'Even as a joke, some things shouldn\'t be said.']],
  [C('遅れる＿＿、連絡はしてください。', 'にしても|にしては|に限って|につき'), B('Even if it\'s cheap, I don\'t need it.', '安いにしても|いらない|ものはいらない')]),

G('n2-ni-shiro', 'A にしろ B にしろ', 'whether A or B', 'N・plain form + にしろ (にせよ)',
  'Both options lead to the same thing: 行くにしろ行かないにしろ、連絡して.',
  [['行くにしろ行かないにしろ、早く決めてください。', 'Whether you go or not, please decide soon.'], ['肉にしろ魚にしろ、新鮮なものがいい。', 'Whether meat or fish, fresh is best.']],
  [C('賛成＿＿反対にしろ、意見を言ってください。', 'にしろ|にすぎず|に限り|につき'), O('', '。', '買う|にしろ|買わないにしろ|一度見てみたい', 1)]),

G('n2-ni-seyo', '〜にせよ', 'even if / whatever (formal)', 'plain form・N + にせよ',
  'Formal にしても: どんな理由があるにせよ、暴力はいけない.',
  [['どんな理由があるにせよ、うそはよくない。', 'Whatever the reason, lying is not good.'], ['いずれにせよ、明日もう一度話しましょう。', 'In any case, let\'s talk again tomorrow.']],
  [C('いずれ＿＿、結果は来週分かる。', 'にせよ|につき|において|にかけて'), B('Whatever happens, I won\'t give up.', '何があるにせよ|あきらめない|つもりだ')]),

G('n2-to-shite-mo', '〜としても', 'even if (supposing)', 'plain form + としても',
  'A hypothetical that doesn\'t change the result: 今から急いだとしても、間に合わない.',
  [['今から走ったとしても、電車には間に合わない。', 'Even if I run now, I won\'t make the train.'], ['たとえ反対されたとしても、私は行く。', 'Even if they oppose it, I\'ll go.']],
  [C('お金があった＿＿、そんな高い物は買わない。', 'としても|として|というより|といっても'), O('', '。', '雨が|降ったとしても|試合は|行われる', 1)]),

G('n2-to-wa-ie', '〜とはいえ', 'although / even so', 'plain form・N + とはいえ',
  'Admits a fact but adds a limitation: 春とはいえ、まだ寒い.',
  [['春とはいえ、朝晩はまだ寒い。', 'Although it\'s spring, mornings and evenings are still cold.'], ['日本に十年住んでいるとはいえ、まだ分からないことも多い。', 'Even though I\'ve lived in Japan ten years, there\'s still a lot I don\'t understand.']],
  [C('休日＿＿、やることがたくさんある。', 'とはいえ|からには|ばかりに|くせに'), B('It\'s a sale, but it\'s still expensive.', 'セールとはいえ|まだ|高い')]),

G('n2-to-itte-mo', '〜といっても', 'although I say / that said', 'plain form・N + といっても',
  'Limits what you just said: 料理ができるといっても、簡単なものだけだ.',
  [['料理ができるといっても、カレーぐらいです。', 'I say I can cook, but it\'s only things like curry.'], ['旅行といっても、近くの温泉に行くだけです。', 'It\'s called a trip, but I\'m just going to a nearby hot spring.']],
  [C('日本語が話せる＿＿、日常会話くらいです。', 'といっても|というより|というのは|とすれば'), O('', '。', '休み|といっても|一日だけ|です', 1)]),

G('n2-to-iu-mono-da', '〜というものだ', 'that\'s what (it truly) is', 'plain form・N + というものだ',
  'A strong general judgment: 困っている人を助けるのが友だちというものだ.',
  [['困ったときに助け合うのが、友だちというものだ。', 'Helping each other in hard times is what friends are.'], ['一日で全部覚えるのは無理というものだ。', 'Memorizing it all in one day is simply impossible.']],
  [C('人の物を勝手に使うのは、失礼＿＿。', 'というものだ|というより|ということに|といっても'), B('That is what love is.', 'それが|愛|というものだ')]),

G('n2-to-iu-mono-dewa-nai', '〜というものではない', 'it\'s not (simply) the case that', 'plain form + というものではない',
  'Rejects a too-simple idea: 高ければいいというものではない.',
  [['練習時間が長ければいいというものではない。', 'Longer practice isn\'t automatically better.'], ['お金があれば幸せになれるというものではない。', 'Having money doesn\'t simply make you happy.']],
  [C('たくさん食べれば元気になる＿＿。', 'というものではない|というものだ|に違いない|に決まっている'), O('', '。', '安ければ|いいという|ものでは|ない', 1)]),

G('n2-koto-ka', '〜ことか', 'how (very) … !', 'question word (どんなに・何度) + plain form (な-adj + な) + ことか',
  'Strong emotion: 何度失敗したことか, どんなに会いたかったことか.',
  [['合格の知らせを聞いて、どんなにうれしかったことか。', 'How happy I was to hear I had passed!'], ['この日を何年待ったことか。', 'How many years I\'ve waited for this day!']],
  [C('母の手紙を読んで、どんなに泣いた＿＿。', 'ことか|ものか|わけか|ことに'), B('How many times I have tried!', '何度|挑戦した|ことか')]),

G('n2-koto-da', '〜ことだ', 'you should (advice)', 'dictionary form・ない-form + ことだ',
  'Advice: 上手になりたければ、毎日練習することだ.',
  [['合格したければ、毎日少しずつ勉強することだ。', 'If you want to pass, study a little every day.'], ['風邪をひいたら、無理をしないことだ。', 'If you catch a cold, don\'t overdo it.']],
  [C('やせたいなら、甘いものを食べない＿＿。', 'ことだ|ことか|わけだ|ことに'), O('', '。', '読めるようになりたいなら|たくさん|読む|ことだ', 2)]),

G('n2-koto-kara', '〜ことから', 'from the fact that / because', 'plain form (な-adj + な・である, N + である) + ことから',
  'Reason or origin of a name or conclusion: 形が星に似ていることから、この名前がついた.',
  [['富士山が見えることから、この町は富士見町と呼ばれている。', 'Because Mt. Fuji can be seen, this town is called Fujimi-cho.'], ['足跡があったことから、犯人は外から入ったと分かった。', 'From the footprints, it was clear the culprit came in from outside.']],
  [C('電気が消えている＿＿、留守だと分かった。', 'ことから|ことなく|ことに|ことか'), B('Because it\'s shaped like a bird, it\'s called this.', '鳥の形に似ていることから|この名前が|ついた')]),

G('n2-koto-ni', '〜ことに', 'to my (surprise / joy / regret)', 'た-form・い-adj・な-adj + な + ことに',
  'Puts your feeling first: 驚いたことに, 残念なことに, うれしいことに.',
  [['驚いたことに、彼は一人で全部やった。', 'To my surprise, he did it all by himself.'], ['残念なことに、試合は中止になった。', 'Unfortunately, the match was cancelled.']],
  [C('うれしい＿＿、試験に合格した。', 'ことに|ことか|ことから|ことなく'), O('', '。', '不思議な|ことに|だれも|気づかなかった', 1)]),

G('n2-koto-naku', '〜ことなく', 'without (ever) doing', 'dictionary form + ことなく',
  'Formal ないで / ずに: 休むことなく働き続けた.',
  [['彼は一日も休むことなく、学校に通った。', 'He went to school without missing a single day.'], ['あきらめることなく、挑戦し続けた。', 'He kept trying without ever giving up.']],
  [C('彼女は迷う＿＿、その道を選んだ。', 'ことなく|ことには|ことから|ことに'), B('The machine runs 24 hours without stopping.', 'その機械は|止まることなく|二十四時間動く')]),

G('n2-nai-koto-ni-wa', '〜ないことには', 'unless / without (can\'t)', 'ない-form + ことには + negative',
  'Nothing happens unless A: 実際に見ないことには、何とも言えない.',
  [['実際に会わないことには、どんな人か分からない。', 'Unless I actually meet them, I can\'t tell what they\'re like.'], ['お金がないことには、何もできない。', 'Without money, you can\'t do anything.']],
  [C('食べてみない＿＿、おいしいかどうか分からない。', 'ことには|ことから|ことに|ことか'), O('', '。', '練習しない|ことには|上手に|ならない', 1)]),

G('n2-mono-ka', '〜ものか', 'no way will I / never', 'plain form (な-adj + な) + ものか (casual: もんか)',
  'Strong refusal or denial: あんな店、二度と行くものか.',
  [['あんなまずい店、二度と行くものか。', 'I\'ll never go to that awful restaurant again!'], ['負けるもんか。', 'No way I\'m losing!']],
  [C('こんなに頑張ったのだから、あきらめる＿＿。', 'ものか|ものの|もので|ものなら'), B('I\'ll never forgive him!', '彼を|許す|ものか')]),

G('n2-mono-nara', 'V ものなら', 'if (by any chance) one could / if you dare', 'potential form + ものなら / volitional + ものなら',
  'A wish that\'s hard to make come true (帰れるものなら帰りたい), or a warning (遅刻しようものなら、怒られる).',
  [['できるものなら、もう一度学生に戻りたい。', 'If I could, I\'d like to be a student again.'], ['授業中に寝ようものなら、先生に怒られる。', 'If you dare sleep in class, the teacher will get angry.']],
  [C('行ける＿＿、今すぐ国に帰りたい。', 'ものなら|ものの|ものか|ものだから'), O('', '。', 'やり直せる|ものなら|やり直し|たい', 1)]),

G('n2-mono-ga-aru', '〜ものがある', 'there is something (felt)', 'plain form (な-adj + な) + ものがある',
  'A strong impression: 彼の歌には人を感動させるものがある.',
  [['彼の絵には、心を動かすものがある。', 'There\'s something moving about his paintings.'], ['毎日同じ仕事というのは、つらいものがある。', 'Doing the same job every day is tough in its own way.']],
  [C('この景色には、言葉にできない美しい＿＿がある。', 'もの|こと|わけ|はず'), B('There\'s something sad about this song.', 'この歌には|悲しい|ものがある')]),

G('n2-zu-ni-wa-irarenai', 'V ずにはいられない', 'can\'t help doing', 'ない-form − ない + ずにはいられない (する → せずには)',
  'An urge you can\'t stop: あの映画を見たら泣かずにはいられない.',
  [['あの話を聞いて、笑わずにはいられなかった。', 'Hearing that story, I couldn\'t help laughing.'], ['困っている人を見ると、手伝わずにはいられない。', 'When I see someone in trouble, I can\'t help helping.']],
  [C('あまりにかわいくて、写真を撮ら＿＿。', 'ずにはいられない|ずにはいる|ないにはいられない|ずにはいられる'), O('', '。', 'その手紙を読んで|泣かずには|いられ|なかった', 1)]),

G('n2-te-tamaranai', '〜てたまらない', 'unbearably / really (feeling)', 'て-form (い-adj くて, な-adj で) + たまらない',
  'A strong feeling or sensation you can\'t hold back: 暑くてたまらない, 会いたくてたまらない.',
  [['国の家族に会いたくてたまらない。', 'I\'m dying to see my family back home.'], ['歯が痛くてたまらない。', 'My tooth hurts so much I can\'t stand it.']],
  [C('のどがかわいて＿＿。', 'たまらない|かまわない|すまない|ならないように'), B('I miss my family so much I can\'t stand it.', '家族に|会いたくて|たまらない')]),

G('n2-te-naranai', '〜てならない', 'can\'t help feeling', 'て-form (い-adj くて, な-adj で) + ならない',
  'A feeling that comes on its own, often worry: 将来が心配でならない. Used with feeling words (気がする, 思われる).',
  [['試験の結果が気になってならない。', 'I can\'t stop worrying about the exam results.'], ['彼が何かかくしているような気がしてならない。', 'I can\'t shake the feeling he\'s hiding something.']],
  [C('一人暮らしの母のことが心配で＿＿。', 'ならない|ならないで|ないように|なってない'), O('', '。', '昔のことが|なつかしく|て|ならない', 1)]),

G('n2-te-shikata-ga-nai', '〜て仕方がない・しょうがない', 'terribly / can\'t help it', 'て-form (い-adj くて, な-adj で) + 仕方がない',
  'Very common in speech: 眠くてしょうがない, 気になって仕方がない.',
  [['きのう寝ていないので、眠くて仕方がない。', 'I didn\'t sleep yesterday, so I\'m terribly sleepy.'], ['新しいゲームがほしくてしょうがない。', 'I want the new game so badly.']],
  [C('おなかがすいて＿＿。', '仕方がない|仕方でない|仕方をしない|仕方になる'), B('I\'m terribly bored.', '退屈で|仕方が|ない')]),

G('n2-kko-nai', '〜っこない', 'no way (casual)', 'ます-stem + っこない',
  'Casual strong denial: そんなの、できっこない.',
  [['こんな難しい問題、解けっこない。', 'There\'s no way I can solve such a hard problem.'], ['彼に言ったって、分かりっこないよ。', 'Even if you tell him, there\'s no way he\'ll understand.']],
  [C('一日で百ページなんて、読め＿＿よ。', 'っこない|っぽい|っぱなし|っけ'), O('', '。', 'そんな話|だれも|信じ|っこない', 2)]),

G('n2-gatai', 'V がたい', 'hard to (emotionally / morally)', 'ます-stem + がたい',
  'Hard to do because of feelings, not ability: 信じがたい, 許しがたい, 理解しがたい. For physical difficulty use にくい.',
  [['彼がうそをついたなんて、信じがたい。', 'It\'s hard to believe he lied.'], ['あの行為は許しがたい。', 'That act is unforgivable.']],
  [C('あんなひどいことをするなんて、理解し＿＿。', 'がたい|やすい|っぽい|がち'), B('It was an unforgettable trip.', '忘れ|がたい|旅行だった')]),

G('n2-kaneru', 'V かねる', 'cannot (polite refusal)', 'ます-stem + かねる',
  'A polite "can\'t" in business: そのご要望にはお答えしかねます.',
  [['申し訳ありませんが、その件はお答えしかねます。', 'I\'m sorry, but I\'m unable to answer that.'], ['この条件では、お引き受けいたしかねます。', 'Under these conditions, we cannot accept.']],
  [C('個人情報については、お教えし＿＿。', 'かねます|かねません|すぎます|っこないです'), O('', '。', '私には|判断|し|かねます', 3)]),

G('n2-kanenai', 'V かねない', 'might (something bad)', 'ます-stem + かねない',
  'Warns that something bad could happen: このままでは事故になりかねない.',
  [['スピードを出しすぎると、事故を起こしかねない。', 'Going too fast could cause an accident.'], ['そんなことを言ったら、誤解されかねない。', 'If you say that, you might be misunderstood.']],
  [C('この寝不足が続けば、病気になり＿＿。', 'かねない|かねる|がたい|っこない'), B('That kind of attitude could lose you trust.', 'そんな態度は|信用を|失いかねない')]),

G('n2-eru', 'V 得る / 得ない', 'possible / impossible', 'ます-stem + 得る(うる・える) / 得ない(えない)',
  'Whether something can happen at all: 起こり得る, あり得ない.',
  [['地震はいつでも起こり得る。', 'An earthquake could happen at any time.'], ['そんなこと、あり得ない。', 'That\'s impossible.']],
  [C('どんなに注意しても、間違いは起こり＿＿。', '得る|かねる|がたい|っこない'), O('', '。', '彼が|犯人なんて|あり|得ない', 3)]),

G('n2-osore-ga-aru', '〜おそれがある', 'there\'s a risk of', 'dictionary form・N + の + おそれがある',
  'Formal warning of a bad possibility, common in news and weather: 大雨のおそれがある.',
  [['明日は大雨のおそれがあります。', 'There is a risk of heavy rain tomorrow.'], ['このままでは、川があふれるおそれがある。', 'At this rate, the river may overflow.']],
  [C('台風が上陸する＿＿がある。', 'おそれ|きらい|ばかり|ところ'), B('There\'s a risk this product could break.', 'この製品は|壊れる|おそれがある')]),

G('n2-ippou-da', '〜一方だ', 'keeps ~ing (one direction)', 'dictionary form + 一方だ',
  'A trend that keeps going one way, often bad: 物価は上がる一方だ.',
  [['最近、物価は上がる一方だ。', 'Lately prices just keep going up.'], ['仕事は増える一方で、全然減らない。', 'Work keeps increasing and never decreases.']],
  [C('この町の人口は減る＿＿だ。', '一方|反面|上|次第'), O('', '。', '彼の|病気は|悪くなる|一方だ', 3)]),

G('n2-tsutsu', 'V つつ', 'while (formal)', 'ます-stem + つつ',
  'Formal ながら: 景色を楽しみつつ歩く.',
  [['景色を楽しみつつ、山道を歩いた。', 'I walked the mountain path while enjoying the scenery.'], ['音楽を聞きつつ、仕事をする。', 'I work while listening to music.']],
  [C('将来のことを考え＿＿、大学を選んだ。', 'つつ|がち|っぽく|かけ'), B('I studied while working part-time.', 'アルバイトを|しつつ|勉強した')]),

G('n2-tsutsu-aru', 'V つつある', 'is in the process of', 'ます-stem + つつある',
  'A change in progress (formal): 地球の気温は上がりつつある.',
  [['日本の人口は減りつつある。', 'Japan\'s population is decreasing.'], ['経済は回復しつつある。', 'The economy is recovering.']],
  [C('けがは少しずつ治り＿＿。', 'つつある|つつも|かねない|がたい'), O('', '。', '町の|様子が|変わり|つつある', 3)]),

G('n2-tsutsu-mo', 'V つつ(も)', 'although (I know)', 'ます-stem + つつ(も)',
  'Contrast, often regret: 悪いと知りつつ、うそをついた.',
  [['体に悪いと知りつつも、たばこがやめられない。', 'Although I know it\'s bad for me, I can\'t quit smoking.'], ['早く寝ようと思いつつ、毎晩遅くなる。', 'I mean to go to bed early, yet I stay up late every night.']],
  [C('いけないと分かり＿＿、また食べてしまった。', 'つつも|つつある|がたく|かねず'), B('Although I meant to call, I forgot.', '電話しようと|思いつつ|忘れてしまった')]),

G('n2-nagara-mo', '〜ながらも', 'although / despite', 'ます-stem・い-adj・な-adj・N + ながら(も)',
  'Contrast of a state: 小さいながらも、自分の家だ. 残念ながら is a fixed phrase.',
  [['狭いながらも、楽しい我が家。', 'It\'s small, but it\'s my happy home.'], ['彼は文句を言いながらも、手伝ってくれた。', 'He complained, but he still helped me.']],
  [C('子ども＿＿、しっかりした意見を持っている。', 'ながらも|からには|ばかりに|ことには'), O('', '。', '残念|ながら|試合に|負けた', 1)]),

G('n2-sue', 'V た末(に)', 'after a long (struggle)', 'た-form・N + の + 末(に)',
  'Result after much effort or thinking: 悩んだ末に, 話し合いの末.',
  [['いろいろ考えた末に、会社をやめることにした。', 'After much thought, I decided to quit the company.'], ['長い話し合いの末、結論が出た。', 'After a long discussion, a conclusion was reached.']],
  [C('三年間の努力の＿＿、合格した。', '末|最中|際|次第'), B('After much worry, I chose this school.', 'さんざん悩んだ|末に|この学校を選んだ')]),

G('n2-ageku', 'V たあげく', 'after (all that), in the end (bad)', 'た-form・N + の + あげく(に)',
  'After a lot of trouble, a disappointing result: さんざん迷ったあげく、何も買わなかった.',
  [['二時間も迷ったあげく、何も買わなかった。', 'After two hours of deliberating, I bought nothing.'], ['けんかのあげく、別れてしまった。', 'After all the fighting, they broke up.']],
  [C('さんざん待たされた＿＿、中止だと言われた。', 'あげく|最中|一方|次第'), O('', '。', '何度も|道に迷った|あげく|タクシーに乗った', 2)]),

G('n2-irai', 'V て以来', 'since (and ever after)', 'て-form・N + 以来',
  'A state continuing since something: 日本に来て以来, 卒業以来.',
  [['日本に来て以来、ずっとこの町に住んでいる。', 'I\'ve lived in this town ever since I came to Japan.'], ['卒業以来、彼とは会っていない。', 'I haven\'t seen him since graduation.']],
  [C('あの事故＿＿、車の運転が怖くなった。', '以来|以上|以外|以下'), B('Since I started jogging, I\'ve gotten healthier.', 'ジョギングを始めて|以来|健康になった')]),

G('n2-sai', 'N の際(に)', 'when / on the occasion of (formal)', 'dictionary form・た-form・N + の + 際(に)',
  'Formal とき in notices: お帰りの際は, 非常の際は.',
  [['お降りの際は、お忘れ物のないようご注意ください。', 'When getting off, please make sure you haven\'t forgotten anything.'], ['地震の際は、エレベーターを使わないでください。', 'In case of an earthquake, do not use the elevator.']],
  [C('お支払い＿＿、カードもご利用いただけます。', 'の際|の末|の上|次第'), O('', '。', '入館の|際は|受付で|名前を書いてください', 1)]),

G('n2-saichuu', '〜最中(に)', 'right in the middle of', 'ている・N + の + 最中に・最中だ',
  'Something interrupts at the busiest point: 食事の最中に電話が鳴った.',
  [['会議の最中に、電話が鳴った。', 'My phone rang right in the middle of the meeting.'], ['今、考えている最中だから、話しかけないで。', 'I\'m in the middle of thinking, so don\'t talk to me.']],
  [C('シャワーを浴びている＿＿、停電した。', '最中に|次第に|末に|以来に'), B('It started raining in the middle of the game.', '試合の|最中に|雨が降り出した')]),

G('n2-ka-nai-ka', 'V か V ないかのうちに', 'hardly … when / just as', 'dictionary・た-form + か + ない-form + かのうちに',
  'B happens almost at the same moment as A: ベルが鳴るか鳴らないかのうちに、教室を出た.',
  [['ベルが鳴るか鳴らないかのうちに、学生たちは教室を飛び出した。', 'The bell had hardly rung when the students rushed out of class.'], ['横になったかならないかのうちに、寝てしまった。', 'I fell asleep almost as soon as I lay down.']],
  [C('電車が止まるか止まらない＿＿、彼は飛び降りた。', 'かのうちに|かどうか|ことには|ものの'), O('', '。', '彼は|ご飯を食べ終わるか|終わらないかのうちに|出かけた', 2)]),

G('n2-darake', 'N だらけ', 'full of / covered in (bad)', 'N + だらけ',
  'Too much of something unpleasant: 間違いだらけ, 泥だらけ.',
  [['この作文は間違いだらけだ。', 'This essay is full of mistakes.'], ['子どもたちは泥だらけになって遊んだ。', 'The kids played until they were covered in mud.']],
  [C('部屋がほこり＿＿だ。', 'だらけ|向け|がち|気味'), B('My hands are covered in ink.', '手が|インク|だらけだ')]),

G('n2-ge', '〜げ', 'seeming / -looking (feelings)', 'い-adj − い・な-adj + げ',
  'How someone seems to feel: 悲しげな顔, 楽しげに話す. Written style.',
  [['彼女は悲しげな顔をしていた。', 'She had a sad-looking face.'], ['子どもたちは楽しげに歌っていた。', 'The children were singing happily.']],
  [C('彼は何か言いた＿＿な顔をしていた。', 'げ|がち|っぽい|ぎみ'), O('', '。', '彼は|自信|ありげに|話した', 2)]),

G('n2-wo-komete', 'N をこめて', 'with (feeling)', '心・愛・感謝・願い + をこめて',
  'Putting feeling into something: 心をこめて作る, 感謝をこめて.',
  [['心をこめて、手紙を書いた。', 'I wrote the letter with all my heart.'], ['感謝の気持ちをこめて、花を贈った。', 'I sent flowers with gratitude.']],
  [C('母は愛情＿＿こめて、お弁当を作ってくれた。', 'を|に|が|で'), B('I sang this song with all my feelings.', '気持ちを|こめて|この歌を歌った')]),

G('n2-wo-towazu', 'N を問わず', 'regardless of / irrespective of', 'N (男女、年齢、昼夜、国籍) + を問わず',
  'No distinction made: 年齢を問わず, 昼夜を問わず.',
  [['このスポーツは年齢を問わず楽しめる。', 'This sport can be enjoyed regardless of age.'], ['経験の有無を問わず、応募できます。', 'You can apply regardless of experience.']],
  [C('国籍＿＿、だれでも参加できます。', 'を問わず|をこめて|をもとに|をめぐって'), O('', '。', '昼夜を|問わず|工事が|続いている', 1, '工事が|昼夜を|問わず|続いている')]),

G('n2-mo-kamawazu', 'N もかまわず', 'without caring about', 'N・〜の + もかまわず',
  'Ignoring something people would usually mind: 人目もかまわず泣いた.',
  [['彼女は人目もかまわず、大声で泣いた。', 'She cried loudly, not caring who saw.'], ['服がぬれるのもかまわず、雨の中を走った。', 'He ran in the rain, not caring that his clothes got wet.']],
  [C('子どもは服が汚れるの＿＿かまわず、遊んでいる。', 'も|へ|が|で'), B('He kept talking without caring about the time.', '時間も|かまわず|話し続けた')]),

G('n2-wa-tomokaku', 'N はともかく(として)', 'setting N aside / never mind', 'N + はともかく',
  'Puts one point aside to focus on another: 味はともかく、量が多い.',
  [['味はともかく、この店は安くて量が多い。', 'Taste aside, this place is cheap and generous.'], ['結果はともかく、最後までがんばったことが大切だ。', 'Never mind the result, what matters is you tried to the end.']],
  [C('見た目＿＿、この料理はおいしい。', 'はともかく|はもちろん|に限らず|にかかわらず'), O('', '。', '値段は|ともかく|デザインが|いい', 1)]),

G('n2-wa-mochiron', 'N はもちろん', 'not to mention / of course', 'N + はもちろん(のこと)',
  'An obvious case, then more: 英語はもちろん、フランス語も話せる.',
  [['彼は英語はもちろん、フランス語も話せる。', 'He speaks French, not to mention English.'], ['この店は平日はもちろん、週末も込んでいる。', 'This shop is crowded on weekends too, not just weekdays.']],
  [C('子ども＿＿、大人もこのゲームに夢中だ。', 'はもちろん|に際して|に反して|をめぐって'), B('Kanji, of course, and vocabulary too are important.', '漢字はもちろん|語彙も|大切だ')]),

G('n2-ni-hanshite', 'N に反して', 'contrary to', 'N (予想・期待・意志・規則) + に反して(に反する N)',
  'Against expectation or rules: 予想に反して, 規則に反する行為.',
  [['予想に反して、試験は簡単だった。', 'Contrary to expectations, the exam was easy.'], ['親の期待に反して、彼は大学に行かなかった。', 'Contrary to his parents\' hopes, he didn\'t go to university.']],
  [C('天気予報＿＿、今日は一日中晴れた。', 'に反して|に応じて|に沿って|に基づいて'), O('', '。', '本人の|意志に|反して|入院させられた', 2)]),

G('n2-no-moto-de', 'N のもとで / のもとに', 'under (guidance / influence)', 'N + のもとで',
  'Under someone\'s guidance or a condition: 先生の指導のもとで.',
  [['有名な先生の指導のもとで、研究をしている。', 'I\'m doing research under the guidance of a famous professor.'], ['両親の愛情のもとで育った。', 'I grew up under my parents\' love.']],
  [C('専門家の指導の＿＿、実験が行われた。', 'もとで|うえで|すえで|さいで'), B('He trained under a great coach.', 'すばらしいコーチの|もとで|練習した')]),

G('n2-kurai-nara', 'V くらいなら', 'rather than (I\'d sooner)', 'dictionary form + くらいなら・ぐらいなら',
  'B is better than the bad option A: あんな会社で働くくらいなら、やめたほうがいい.',
  [['途中でやめるくらいなら、最初からやらないほうがいい。', 'Rather than quit midway, it\'s better not to start.'], ['あんな人に頭を下げるくらいなら、死んだほうがましだ。', 'I\'d rather die than bow to someone like that.']],
  [C('毎日遅くまで残業する＿＿、仕事を変えたい。', 'くらいなら|ほどなら|だけなら|ばかりなら'), O('', '。', '後悔する|くらいなら|今|言ったほうがいい', 1)]),

G('n2-nai-koto-wa-nai', '〜ないことはない', 'it\'s not that I can\'t / I could', 'ない-form + ことはない',
  'A half-hearted yes: 食べられないことはないが、好きじゃない.',
  [['行けないことはないけど、ちょっと遠いね。', 'It\'s not that I can\'t go, but it\'s a bit far.'], ['この問題は難しいが、解けないことはない。', 'This problem is hard, but not unsolvable.']],
  [C('辛いものは食べられない＿＿が、あまり得意ではない。', 'ことはない|ことにする|ことから|ことか'), B('It\'s not that I don\'t understand.', '分からない|ことは|ない')]),

G('n2-nuki-de', 'N 抜きで / 抜きにして', 'without / leaving out', 'N + 抜きで・抜きの N・を抜きにして',
  'Leaving something out: 朝ごはん抜きで, 冗談抜きで (seriously).',
  [['今日は朝ごはん抜きで出かけた。', 'I went out without breakfast today.'], ['冗談抜きで、本当においしい。', 'No joke, it\'s really delicious.']],
  [C('わさび＿＿、すしをください。', '抜きで|抜けて|抜かず|抜こう'), O('', '。', '彼の協力を|抜きにして|この計画は|成功しない', 1)]),

G('n2-ni-kagiru', '〜に限る', 'nothing beats / it\'s best to', 'N・dictionary form・ない-form + に限る',
  'Personal judgment that something is best: 疲れたときは寝るに限る.',
  [['夏は冷たいビールに限る。', 'Nothing beats a cold beer in summer.'], ['風邪をひいたら、寝るに限る。', 'When you catch a cold, sleep is the best thing.']],
  [C('疲れた日は、温泉に入る＿＿。', 'に限る|に限って|に限らず|にすぎない'), B('When you\'re stressed, it\'s best to exercise.', 'ストレスがたまったら|運動する|に限る')]),

G('n2-ni-koshita-koto-wa-nai', '〜に越したことはない', 'it\'s best if / nothing better than', 'plain form (な-adj・N without だ) + に越したことはない',
  'Obviously preferable: 安いに越したことはない, 早く行くに越したことはない.',
  [['お金はあるに越したことはない。', 'It\'s always better to have money.'], ['用心するに越したことはない。', 'It never hurts to be careful.']],
  [C('試験の準備は早く始める＿＿。', 'に越したことはない|にすぎない|に違いない|というものではない'), O('', '。', '健康で|ある|に越した|ことはない', 2)]),

G('n2-tokoro-wo', '〜ところを', 'when (you are busy / in the middle)', 'plain form・N + の + ところを',
  'Polite phrases recognizing the other person\'s situation: お忙しいところをありがとうございます.',
  [['お忙しいところを、ありがとうございました。', 'Thank you for your time when you\'re so busy.'], ['お休みのところをすみません。', 'Sorry to bother you on your day off.']],
  [C('お疲れの＿＿、来ていただいてすみません。', 'ところを|ところで|ところだ|ところなら'), B('Thank you for coming when it\'s raining.', '雨の中|お越しいただいた|ところをありがとうございます')]),

G('n2-kara-suru-to', 'N からすると / からいうと', 'judging from / from the standpoint of', 'N + からすると・からすれば・からいうと',
  'Judging from evidence or a viewpoint: あの話し方からすると、関西の人だろう.',
  [['あの話し方からすると、彼は関西出身だろう。', 'Judging from the way he talks, he\'s probably from Kansai.'], ['親の立場からすると、子どもの安全が一番だ。', 'From a parent\'s standpoint, the child\'s safety comes first.']],
  [C('この空模様＿＿、午後は雨になりそうだ。', 'からすると|からには|からこそ|からといって'), O('', '。', '彼の表情|からすると|うまく|いかなかったようだ', 1)]),

G('n2-ni-hoka-naranai', '〜にほかならない', 'is nothing other than', 'N + にほかならない / 〜から + にほかならない',
  'Strong statement that it is exactly this: 成功したのは努力の結果にほかならない.',
  [['彼の成功は、努力の結果にほかならない。', 'His success is nothing but the result of hard work.'], ['厳しく言うのは、あなたのためにほかならない。', 'I\'m strict only for your sake.']],
  [C('この賞をいただけたのは、皆さんのおかげ＿＿。', 'にほかならない|に反する|に限る|にかけては'), B('This is nothing other than a mistake.', 'これは|ミス|にほかならない')]),

G('n2-ka-to-iu-to', '〜かというと / かといえば', 'if you ask whether … (actually)', 'question word / plain form + かというと',
  'Raises a question then answers it: なぜ遅れたかというと、電車が止まったからだ. Also どちらかというと = if anything.',
  [['なぜ日本に来たかというと、アニメが好きだったからです。', 'If you ask why I came to Japan, it\'s because I liked anime.'], ['どちらかというと、夏より冬が好きだ。', 'If anything, I prefer winter to summer.']],
  [C('どうして遅れた＿＿、目覚ましが鳴らなかったからだ。', 'かというと|かどうか|かのように|かと思うと'), O('', '。', 'どちらか|というと|甘いものが|好きだ', 1)]),

G('n2-ta-tokoro-de', 'V たところで', 'even if (it\'s useless)', 'た-form + ところで',
  'Doing it won\'t help: 今から急いだところで、間に合わない.',
  [['今さら謝ったところで、許してもらえないだろう。', 'Even if I apologize now, I probably won\'t be forgiven.'], ['いくら考えたところで、答えは出ない。', 'No matter how much you think, you won\'t find an answer.']],
  [C('彼に話した＿＿、分かってもらえないだろう。', 'ところで|ところを|ところに|ところへ'), B('Even if you complain now, nothing will change.', '今さら文句を言った|ところで|何も変わらない')]),

G('n2-sei-ka', '〜せいか', 'maybe because', 'plain form (な-adj + な, N + の) + せいか',
  'A possible cause you\'re not sure of: 寝不足のせいか、頭が痛い.',
  [['寝不足のせいか、今日は頭が痛い。', 'Maybe because of lack of sleep, I have a headache today.'], ['年のせいか、最近疲れやすい。', 'Maybe it\'s my age, but I tire easily lately.']],
  [C('風邪の＿＿、食欲がない。', 'せいか|くせか|ばかりか|ものか'), O('', '。', '天気が悪い|せいか|今日は|客が少ない', 1)]),

G('n2-mai', 'V まい', 'will not / probably not', 'dictionary form + まい (る-verb: 食べまい・食べるまい / する→するまい・しまい)',
  'Strong will not to (二度と行くまい), or a negative guess (雨は降るまい). Written / formal.',
  [['あんな店には二度と行くまいと思った。', 'I swore I\'d never go to that shop again.'], ['この天気なら、雨は降るまい。', 'With this weather, it probably won\'t rain.']],
  [C('同じ失敗はくり返す＿＿と心に決めた。', 'まい|べき|ほど|まま'), B('He probably won\'t come.', '彼は|来る|まい')]),

G('n2-beki', 'V べきだ / べきではない', 'should / should not', 'dictionary form + べきだ (する → すべき・するべき)',
  'Moral obligation or strong advice: 約束は守るべきだ. Stronger than ほうがいい.',
  [['約束は守るべきだ。', 'Promises should be kept.'], ['人の悪口を言うべきではない。', 'You shouldn\'t speak badly of others.']],
  [C('学生はもっと勉強す＿＿だ。', 'べき|まい|ほど|まま'), O('', '。', '自分の|意見を|はっきり言う|べきだ', 3)]),

G('n2-toori', 'N 通り(に) / V 通り(に)', 'as / exactly as', 'dictionary・た-form + 通り / N + 通り・どおり',
  'Exactly following something: 説明書の通りに作る, 予定どおり.',
  [['説明書の通りに組み立てた。', 'I assembled it exactly as the manual said.'], ['計画どおりに進んでいる。', 'It\'s going according to plan.']],
  [C('先生が言った＿＿、やってみてください。', '通りに|ために|うちに|最中に'), B('Things didn\'t go as I thought.', '思った|通りに|ならなかった')]),

G('n2-ka-no-you-ni', '〜かのように', 'as if', 'plain form (N・な-adj + である) + かのように',
  'As if it were true (but it isn\'t): 何も知らないかのように振る舞う.',
  [['彼は何もなかったかのように笑っていた。', 'He was smiling as if nothing had happened.'], ['まるで夏が来たかのような暑さだ。', 'It\'s so hot, it\'s as if summer had come.']],
  [C('彼女はすべてを知っている＿＿話した。', 'かのように|かどうか|かというと|かと思うと'), O('', '。', 'まるで|夢を見ている|かのような|気分だ', 2)]),

G('n2-te-kara-to-iu-mono', '〜てからというもの', 'ever since (a big change)', 'て-form + からというもの',
  'Since a turning point, things have been different: 子どもが生まれてからというもの、生活が変わった.',
  [['日本に来てからというもの、毎日が新しい発見だ。', 'Ever since coming to Japan, every day has been a new discovery.'], ['彼女に会ってからというもの、彼は変わった。', 'Ever since he met her, he has changed.']],
  [C('犬を飼い始めて＿＿、毎朝散歩するようになった。', 'からというもの|からといって|からには|からこそ'), B('Ever since I quit smoking, I\'ve felt better.', 'たばこをやめて|からというもの|体の調子がいい')]),

G('n2-ni-shitara', 'N にしたら / にすれば', 'from N\'s viewpoint', 'person + にしたら・にすれば・にしてみれば',
  'Imagining someone else\'s feelings: 親にしたら、子どもの帰りが遅いのは心配だ.',
  [['子どもにしたら、毎日の塾はつらいだろう。', 'From the child\'s point of view, cram school every day must be tough.'], ['店にすれば、雨の日は客が少なくて困る。', 'For the shop, rainy days are a problem because of few customers.']],
  [C('親＿＿、子どもが一人で外国に行くのは心配だろう。', 'にしたら|にしては|に限って|につき'), O('', '。', '彼に|したら|迷惑な話|だろう', 1)]),

G('n2-wake-dakara', '〜わけだから', 'since (it\'s the case that)', 'plain form (な-adj + な) + わけだから',
  'Reasoning from a known fact: 十年も住んでいるわけだから、詳しいはずだ.',
  [['毎日練習しているわけだから、上手になるのは当然だ。', 'Since he practices every day, it\'s natural he improves.'], ['自分で決めたわけだから、最後まで責任を持ちなさい。', 'You decided it yourself, so take responsibility to the end.']],
  [C('一年も準備した＿＿、きっと成功するだろう。', 'わけだから|わけにはいかず|わけがなく|わけではなく'), B('Since you\'re an adult, act responsibly.', 'もう大人な|わけだから|責任を持って行動して')]),

G('n2-ni-mo-mashite', '〜にもまして', 'even more than', 'N + にもまして',
  'More than before or more than something else: 去年にもまして暑い.',
  [['今年の夏は、去年にもまして暑い。', 'This summer is even hotter than last year.'], ['何にもまして、健康が大切だ。', 'Above all else, health is important.']],
  [C('以前＿＿、仕事が忙しくなった。', 'にもまして|にもかかわらず|にしても|に限らず'), O('', '。', '何に|もまして|家族が|大切だ', 1)]),

G('n2-to-naru-to', '〜となると / となれば', 'when it comes to / if it\'s the case', 'plain form・N + となると',
  'When a situation becomes real, things change: いざ話すとなると緊張する.',
  [['いざ日本語で発表するとなると、緊張する。', 'When it actually comes to presenting in Japanese, I get nervous.'], ['留学するとなれば、お金がかなり必要だ。', 'If you\'re going to study abroad, you\'ll need quite a bit of money.']],
  [C('毎日自炊する＿＿、時間がかかる。', 'となると|としても|というより|といっても'), B('When it comes to buying a house, it\'s a big decision.', '家を買う|となると|大きな決断だ')]),

G('n2-ni-yotte-wa', 'N によっては', 'in some cases / depending on', 'N + によっては',
  'For some of the cases: 人によっては, 場合によっては.',
  [['人によっては、この味が苦手かもしれない。', 'Some people might not like this taste.'], ['場合によっては、手術が必要です。', 'In some cases, surgery is necessary.']],
  [C('天気＿＿、中止になることもある。', 'によっては|にとっては|については|に対しては'), O('', '。', '場合に|よっては|料金が|変わります', 1)]),

G('n2-ni-soui-nai', '〜に相違ない', 'must be (formal)', 'plain form (N・な-adj without だ) + に相違ない',
  'Formal written に違いない.',
  [['これは彼の字に相違ない。', 'This must be his handwriting.'], ['犯人はこの中にいるに相違ない。', 'The culprit must be among these people.']],
  [C('この絵は本物＿＿。', 'に相違ない|にすぎない|に限る|に越した'), B('He must have known about it.', '彼は|知っていた|に相違ない')]),
];
