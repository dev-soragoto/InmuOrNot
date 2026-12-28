-- Localized prompts are project translations based on the dialogue and context in the sources below.
INSERT INTO questions (id, inmu, zh, ja, ko, en, zh_tw, ca_es, source_locale, origin, explanation, kana, romaji)
VALUES
(
  -- https://moegirl.uk/%E6%BD%AE%E6%B1%95%E8%8B%B1%E8%B1%AA%E4%BC%A0/%E6%A2%97#suang%E5%8F%A3
  'tangpu-bridge-milk-tea', 0,
  '喝了怎么那么爽口？',
  'このミルクティー、飲むとすっきりするな！',
  '이 밀크티, 마시니까 정말 깔끔하네!',
  'This milk tea is really refreshing!',
  '這杯奶茶真正爽↑口↓',
  'Que refrescant, aquest te amb llet!',
  'zh-TW', '《潮汕古惑仔：塘埔桥之战》忠弟喝珍珠奶茶',
  json_object(
    'zh-Hans', '《潮汕古惑仔：塘埔桥之战》约 07:17，忠弟喝完珍珠奶茶后称赞它爽口。投稿是这一段台词的转述。',
    'zh-TW', '《潮汕古惑仔：塘埔橋之戰》約 07:17，忠弟喝完珍珠奶茶後稱讚它爽口。投稿是這段台詞的轉述。',
    'ja', '『潮汕古惑仔：塘埔橋の戦い』の約7分17秒で、忠弟がタピオカミルクティーを飲んで感想を述べる場面。',
    'ko', '《차오산 영 앤 데인저러스: 탕푸 다리 전투》 약 7분 17초에 중디가 버블티를 마시고 맛이 깔끔하다고 말하는 장면이다.',
    'en', 'Zhongdi says this after tasting bubble tea around 7:17 in Chaoshan Young and Dangerous: The Battle of Tangpu Bridge. The prompt paraphrases his line.',
    'ca-ES', 'Cap al minut 7:17 de Chaoshan Young and Dangerous: The Battle of Tangpu Bridge, en Zhongdi troba refrescant el te amb perles de tapioca que acaba de tastar.'
  ),
  'この みるくてぃー、 のむと すっきりするな！',
  'Kono miruku tii, nomu to sukkiri suru na!'
),
(
  -- https://www.bilibili.com/video/BV1sK4y1t7Uh/
  'tangpu-dessert-how-to-eat', 0,
  '弟啊，你这样怎么吃啊？',
  '兄ちゃん、その格好でどうやって食べるんだい？',
  '젊은이, 그 차림으로 어떻게 먹으려고?',
  'Hey, buddy, how are you going to eat like that?',
  '弟啊你這樣怎麼吃啊？',
  'Noi, com t''ho faràs per menjar així?',
  'zh-TW', '《潮汕古惑仔：3号滩事件》塘埔冰室老板问蜘猪侠',
  json_object(
    'zh-Hans', '塘埔冰室老板上烧仙草时，看见蜘猪侠戴着面罩，就问他这样要怎么吃。',
    'zh-TW', '塘埔冰室老闆端上燒仙草時，看見蜘豬俠戴著面罩，就問他這樣要怎麼吃。',
    'ja', '『潮汕古惑仔：3号浜事件』の冷菓店で、店主がマスク姿の客にどうやって食べるのか尋ねる。',
    'ko', '《차오산 영 앤 데인저러스: 3번 해변 사건》에서 디저트 가게 주인이 가면을 쓴 손님에게 어떻게 먹을 거냐고 묻는다.',
    'en', 'In The Incident at Beach No. 3, the dessert shop owner brings over the grass jelly and asks how his customer will eat it with his Spider-Man mask on.',
    'ca-ES', 'A The Incident at Beach No. 3, el propietari de la botiga de postres serveix la gelatina d''herbes i pregunta al client com se la menjarà amb la màscara de Spider-Man posada.'
  ),
  'にいちゃん、 その かっこうで どうやって たべるんだい？',
  'Niichan, sono kakkou de dou yatte taberun dai?'
),
(
  -- https://www.bilibili.com/video/BV1sK4y1t7Uh/
  'tangpu-dessert-toppings', 0,
  '放两粒珍珠、三瓣花生、四粒葡萄干，再拿一把怪里怪气的勺子来。',
  'タピオカを二粒、半分に割ったピーナッツを三つ、レーズンを四粒入れて、変なスプーンも一本持ってきて。',
  '타피오카 펄 두 알, 땅콩 세 쪽, 건포도 네 알 넣고, 이상하게 생긴 숟가락도 하나 가져다줘.',
  'Put in two tapioca pearls, three peanut halves and four raisins, and bring me a weird spoon.',
  '物 2粒珍珠 3瓣花生 4粒葡萄乾 再物支怪浪怪浪的湯勺來。',
  'Posa-hi dues perles de tapioca, tres meitats de cacauet i quatre panses, i porta''m una cullera ben estranya.',
  'zh-TW', '《潮汕古惑仔：3号滩事件》蜘猪侠在塘埔冰室点烧仙草',
  json_object(
    'zh-Hans', '蜘猪侠在塘埔冰室点烧仙草，按数量指定配料，还要了一把样子古怪的勺子。',
    'zh-TW', '蜘豬俠在塘埔冰室點燒仙草，按數量指定配料，還要了一把樣子古怪的湯勺。',
    'ja', '『潮汕古惑仔：3号浜事件』の冷菓店で、マスク姿の客が仙草ゼリーのトッピングとスプーンを細かく指定する。',
    'ko', '《차오산 영 앤 데인저러스: 3번 해변 사건》에서 가면을 쓴 손님이 선초 젤리를 주문하며 토핑과 숟가락까지 지정한다.',
    'en', 'In The Incident at Beach No. 3, the customer in the Spider-Man suit gives the dessert shop a precise order for grass jelly, right down to the spoon.',
    'ca-ES', 'A The Incident at Beach No. 3, el client disfressat de Spider-Man demana una gelatina d''herbes amb uns ingredients molt concrets i fins i tot especifica quina mena de cullera vol.'
  ),
  'たぴおかを ふたつぶ、 はんぶんに わった ぴーなっつを みっつ、 れーずんを よんつぶ いれて、 へんな すぷーんも いっぽん もってきて。',
  'Tapioka o futatsubu, hanbun ni watta piinattsu o mittsu, reezun o yontsubu irete, hen na supuun mo ippon motte kite.'
),
(
  -- https://moegirl.icu/zh-cn/%E7%8E%8B%E7%88%B7#%E5%8E%9F%E6%96%87
  'wangye-missed-you', 1,
  '想啊，很想啊～',
  '会いたかったよ、すごく会いたかった。',
  '보고 싶었지, 아주 보고 싶었어.',
  'I missed you. I really missed you.',
  '想啊，很想啊～',
  'Sí que t''enyorava, i molt!',
  'zh-Hans', '楼兰古国《王爷本篇》开场',
  json_object(
    'zh-Hans', '出自中华淫梦圈流传的《王爷本篇》。开场时，小人问王爷有没有想他，王爷这样回答。',
    'zh-TW', '出自中華淫夢圈流傳的《王爺本篇》。開場時，小人問王爺有沒有想他，王爺這樣回答。',
    'ja', '中華淫夢で知られる『王爺本編』の冒頭。久しぶりに会った従者に、自分のことが恋しかったかと聞かれた王爺の返事。',
    'ko', '중화 음몽에서 알려진 《왕야 본편》의 첫 장면이다. 오랜만에 만난 시종이 자신이 보고 싶었느냐고 묻자 왕야가 이렇게 답한다.',
    'en', 'In the opening of Wangye, a Chinese Inmu source, the attendant asks the prince whether he missed him. This is the prince''s reply.',
    'ca-ES', 'A l''inici de Wangye, una obra del repertori xinès d''Inmu, el criat pregunta al príncep si l''ha trobat a faltar. Aquesta n''és la resposta.'
  ),
  'あいたかったよ、 すごく あいたかった。',
  'Aitakatta yo, sugoku aitakatta.'
),
(
  -- https://moegirl.icu/zh-cn/%E7%8E%8B%E7%88%B7#%E5%8E%9F%E6%96%87
  'wangye-jibamao', 1,
  '戳啦，极霸矛嘛！',
  '違うって、チン毛だよ。',
  '틀렸어, 거기 털이잖아.',
  'No, those are my pubes.',
  '戳啦，戟霸矛嘛',
  'T''equivoques, és pèl púbic.',
  'zh-TW', '楼兰古国《王爷本篇》开场',
  json_object(
    'zh-Hans', '出自《王爷本篇》开场。小人提起王爷发白的「胡子」，王爷出声纠正。',
    'zh-TW', '出自《王爺本篇》開場。小人提起王爺發白的「鬍子」，王爺出聲糾正。',
    'ja', '『王爺本編』の冒頭で、従者が白くなった「ひげ」に触れたときの返事。中国語では陰毛を指す俗語を、槍の名前のように当て字にした表記が広まった。',
    'ko', '《왕야 본편》의 첫 장면에서 시종이 하얘진 ''수염''을 언급하자 왕야가 한 대답이다. 원문의 음모를 뜻하는 비속어를 창 이름처럼 적은 말장난이 퍼졌다.',
    'en', 'The prince corrects his attendant''s comment about his white “beard” in the opening of Wangye. The Chinese meme respells a vulgar term for pubic hair so it looks like the name of a spear.',
    'ca-ES', 'A l''inici de Wangye, el príncep corregeix el criat quan li parla de la «barba» blanca. El mem xinès juga amb el so del terme vulgar per al pèl púbic i l''escriu com si fos el nom d''una llança.'
  ),
  'ちがうって、 ちんげだよ。',
  'Chigau tte, chinge da yo.'
);

INSERT INTO question_bank_versions (questions)
VALUES ((SELECT questions FROM question_bank_publishable));
