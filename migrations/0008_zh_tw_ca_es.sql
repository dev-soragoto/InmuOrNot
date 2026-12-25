-- Add Traditional Chinese and Catalan question text and contribution fields.
DROP VIEW question_bank_publishable;

ALTER TABLE questions ADD COLUMN zh_tw TEXT CHECK (zh_tw IS NULL OR length(trim(zh_tw)) > 0);
ALTER TABLE questions ADD COLUMN ca_es TEXT CHECK (ca_es IS NULL OR length(trim(ca_es)) > 0);
ALTER TABLE question_contributions ADD COLUMN zh_tw TEXT NOT NULL DEFAULT '';
ALTER TABLE question_contributions ADD COLUMN ca_es TEXT NOT NULL DEFAULT '';

UPDATE questions
SET zh_tw = CASE id
  WHEN 'student-24' THEN '24 歲，是學生。'
  WHEN 'yarimasu-nee' THEN '做得不錯嘛！'
  WHEN 'rooftop-tan' THEN '先來我家吧，我家有屋頂……要不要來曬太陽？'
  WHEN 'akushiro' THEN '快點啊。'
  WHEN 'sou-dayo' THEN '就是啊（附和）。'
  WHEN 'number-114514' THEN '114514'
  WHEN 'good-times-arrive' THEN '好時代，來臨力！'
  WHEN 'hakkiri' THEN '很明顯嘛。'
  WHEN 'no-idea-anymore' THEN '我現在真的搞不懂了。'
  WHEN 'right-here' THEN '這↑裡↓'
  WHEN 'come-in' THEN '請進，請進！'
  WHEN 'ramen-tonight' THEN '那就晚上去吧～。'
  WHEN 'pour-cabbage' THEN '我來加點白菜囉。'
  WHEN 'thanks-eggplant' THEN '謝謝茄子！'
  WHEN 'jlpt-walk' THEN '天氣很好，我們去散步吧。'
  WHEN 'commando-waiting' THEN '別這麼說，我一直在等你。'
  WHEN 'no-problem' THEN '沒問題。'
  WHEN 'remove-dolphin' THEN '怎麼把你移除？'
  WHEN 'battle-dome' THEN '超！刺激！'
  WHEN 'mou-ee-desho' THEN '差不多了吧。'
  WHEN 'change-the-world' THEN '我想改變這個世界。'
  WHEN 'orga-keep-going' THEN '不要停下來啊！'
  WHEN 'not-the-meeting-room' THEN '事件不是在會議室發生的。'
  WHEN 'already-dead' THEN '你已經死了。'
  WHEN 'gateway-to-glory-spirit' THEN '好！要有氣勢！'
  WHEN 'jie-youre-brave' THEN '你很勇喔。'
  WHEN 'billy-yugaminee' THEN '做得還不錯嘛'
  WHEN 'shuzo-dont-give-up' THEN '不要放棄！'
  WHEN 'brought-iced-tea' THEN '久等了！只有冰紅茶，可以嗎？'
  WHEN 'head-or-angry' THEN '真讓人生氣。'
  WHEN 'cant-sell-this' THEN '這樣根本賣不出去。'
  WHEN 'mur-hold-it' THEN '啊，等一下！'
  WHEN 'to-some-extent' THEN '嗯，多少有一點吧？'
  WHEN 'okano-shita' THEN '知道了。'
  WHEN 'meet-coming-up' THEN '大賽快到了嘛，沒辦法。'
  WHEN 'oh-its-open' THEN '哦，開著耶～！'
  WHEN 'three-times' THEN '三次喔，三次。'
  WHEN 'pingwei-why-yelling' THEN '你在大聲什麼啦！'
  WHEN 'nobody-showed-up' THEN '結果一個人都沒來呢。'
  WHEN 'ran-ran-ru' THEN '藍藍路！'
  WHEN 'abe-yaranai-ka' THEN '要不要來一發？'
  WHEN 'van-fuck-you' THEN 'Fuck♂You↘'
  WHEN 'lockerroom-wrong-door' THEN '欸，老兄，你走錯門了。皮革俱樂部在前面兩個街區。'
  WHEN 'nakano-steak' THEN '直火烤牛排'
  WHEN 'un-oishii' THEN '嗯，好吃！'
  WHEN 'gundam-even-my-dad' THEN '我爸都沒打過我！'
  WHEN 'blade-why-just-watch' THEN '為什麼在一旁看著！難道你真的背叛了嗎？！'
  WHEN 'zero-twenty-thousand-years' THEN '你還早兩萬年呢！'
  WHEN 'touhou-yukkuri' THEN '油庫里！'
  WHEN 'airmoto-head-went-pop' THEN '腦袋啪地炸了！'
  WHEN 'jojo-but-i-refuse' THEN '但是，我拒絕！'
  ELSE zh_tw
END,
ca_es = CASE id
  WHEN 'student-24' THEN 'Tinc 24 anys. Soc estudiant.'
  WHEN 'yarimasu-nee' THEN 'Molt bé, eh!'
  WHEN 'rooftop-tan' THEN 'Escolta, a casa tinc terrassa… et ve de gust prendre el sol?'
  WHEN 'akushiro' THEN 'Afanya''t d''una vegada.'
  WHEN 'sou-dayo' THEN 'Sí, això mateix (m''hi afegeixo).'
  WHEN 'number-114514' THEN '114514'
  WHEN 'good-times-arrive' THEN 'Que arribin els bons temps!'
  WHEN 'hakkiri' THEN 'Es veu ben clar.'
  WHEN 'no-idea-anymore' THEN 'Ara ja no ho entenc gens.'
  WHEN 'right-here' THEN 'Aquí↑ mateix↓'
  WHEN 'come-in' THEN 'Endavant, passa!'
  WHEN 'ramen-tonight' THEN 'Doncs anem-hi aquesta nit, va.'
  WHEN 'pour-cabbage' THEN 'Ara t''hi poso una mica de col xinesa, d''acord?'
  WHEN 'thanks-eggplant' THEN 'Gràcies, albergínia!'
  WHEN 'jlpt-walk' THEN 'Fa bon temps. Anem a fer un tomb.'
  WHEN 'commando-waiting' THEN 'I ara, t''estava esperant.'
  WHEN 'no-problem' THEN 'Estic bé, no hi ha cap problema.'
  WHEN 'remove-dolphin' THEN 'Com et puc eliminar?'
  WHEN 'battle-dome' THEN 'Superemocionant!'
  WHEN 'mou-ee-desho' THEN 'Ja n''hi ha prou, no?'
  WHEN 'change-the-world' THEN 'Vull canviar aquest món.'
  WHEN 'orga-keep-going' THEN 'No t''aturis!'
  WHEN 'not-the-meeting-room' THEN 'El cas no passa en una sala de reunions.'
  WHEN 'already-dead' THEN 'Ja ets mort.'
  WHEN 'gateway-to-glory-spirit' THEN 'Molt bé! Es nota que hi poses ganes!'
  WHEN 'jie-youre-brave' THEN 'Tens valor, eh?'
  WHEN 'billy-yugaminee' THEN 'Això sí que és fer-ho bé!'
  WHEN 'shuzo-dont-give-up' THEN 'No et rendeixis!'
  WHEN 'brought-iced-tea' THEN 'Perdona l''espera! Només tenia te gelat. Et va bé?'
  WHEN 'head-or-angry' THEN 'Això em posa dels nervis.'
  WHEN 'cant-sell-this' THEN 'Així no ho podrem vendre.'
  WHEN 'mur-hold-it' THEN 'Ei, espera!'
  WHEN 'to-some-extent' THEN 'Bé, una mica, sí.'
  WHEN 'okano-shita' THEN 'Entesos.'
  WHEN 'meet-coming-up' THEN 'El torneig ja és a tocar; què hi farem.'
  WHEN 'oh-its-open' THEN 'Oh, està obert!'
  WHEN 'three-times' THEN 'Tres vegades. Tres.'
  WHEN 'pingwei-why-yelling' THEN 'Per què crides així?!'
  WHEN 'nobody-showed-up' THEN 'No hi va aparèixer ningú.'
  WHEN 'ran-ran-ru' THEN 'Ran Ran Rū!'
  WHEN 'abe-yaranai-ka' THEN 'En fem una?'
  WHEN 'van-fuck-you' THEN 'Fuck♂You↘'
  WHEN 'lockerroom-wrong-door' THEN 'Ei, company, t''has equivocat de porta. El club de cuir és dues cantonades més enllà.'
  WHEN 'nakano-steak' THEN 'Filet a la brasa'
  WHEN 'un-oishii' THEN 'Mmm, que bo!'
  WHEN 'gundam-even-my-dad' THEN 'El meu pare no m''havia pegat mai!'
  WHEN 'blade-why-just-watch' THEN 'Per què només mires?! De debò ens has traït?!'
  WHEN 'zero-twenty-thousand-years' THEN 'Encara et falten vint mil anys!'
  WHEN 'touhou-yukkuri' THEN 'Pren-t''ho amb calma!!'
  WHEN 'airmoto-head-went-pop' THEN 'El cap m''ha fet «paf»!'
  WHEN 'jojo-but-i-refuse' THEN 'Però m''hi nego!'
  ELSE ca_es
END
WHERE id IN ('student-24', 'yarimasu-nee', 'rooftop-tan', 'akushiro', 'sou-dayo', 'number-114514', 'good-times-arrive', 'hakkiri', 'no-idea-anymore', 'right-here', 'come-in', 'ramen-tonight', 'pour-cabbage', 'thanks-eggplant', 'jlpt-walk', 'commando-waiting', 'no-problem', 'remove-dolphin', 'battle-dome', 'mou-ee-desho', 'change-the-world', 'orga-keep-going', 'not-the-meeting-room', 'already-dead', 'gateway-to-glory-spirit', 'jie-youre-brave', 'billy-yugaminee', 'shuzo-dont-give-up', 'brought-iced-tea', 'head-or-angry', 'cant-sell-this', 'mur-hold-it', 'to-some-extent', 'okano-shita', 'meet-coming-up', 'oh-its-open', 'three-times', 'pingwei-why-yelling', 'nobody-showed-up', 'ran-ran-ru', 'abe-yaranai-ka', 'van-fuck-you', 'lockerroom-wrong-door', 'nakano-steak', 'un-oishii', 'gundam-even-my-dad', 'blade-why-just-watch', 'zero-twenty-thousand-years', 'touhou-yukkuri', 'airmoto-head-went-pop', 'jojo-but-i-refuse');

CREATE VIEW question_bank_publishable AS
SELECT json_group_array(json_object(
  'id', id,
  'inmu', json(CASE inmu WHEN 1 THEN 'true' ELSE 'false' END),
  'text', json_object('zh-Hans', zh, 'zh-TW', zh_tw, 'ja', ja, 'ko', ko, 'en', en, 'ca-ES', ca_es),
  'sourceLocale', source_locale,
  'origin', origin,
  'explanation', json(explanation),
  'kana', kana,
  'romaji', romaji
) ORDER BY id) AS questions
FROM questions
WHERE enabled = 1
HAVING count(zh) FILTER (WHERE inmu = 1) >= 5 AND count(zh) FILTER (WHERE inmu = 0) >= 5
   AND count(ja) FILTER (WHERE inmu = 1) >= 5 AND count(ja) FILTER (WHERE inmu = 0) >= 5
   AND count(ko) FILTER (WHERE inmu = 1) >= 5 AND count(ko) FILTER (WHERE inmu = 0) >= 5
   AND count(en) FILTER (WHERE inmu = 1) >= 5 AND count(en) FILTER (WHERE inmu = 0) >= 5
   AND count(zh_tw) FILTER (WHERE inmu = 1) >= 5 AND count(zh_tw) FILTER (WHERE inmu = 0) >= 5
   AND count(ca_es) FILTER (WHERE inmu = 1) >= 5 AND count(ca_es) FILTER (WHERE inmu = 0) >= 5
   AND count(zh) = count(DISTINCT zh) AND count(zh_tw) = count(DISTINCT zh_tw)
   AND count(ja) = count(DISTINCT ja) AND count(ko) = count(DISTINCT ko)
   AND count(en) = count(DISTINCT en) AND count(ca_es) = count(DISTINCT ca_es);

INSERT INTO question_bank_versions (questions)
VALUES ((SELECT questions FROM question_bank_publishable));
