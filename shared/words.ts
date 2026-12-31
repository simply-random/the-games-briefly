import type { Language } from './i18n';

const split = (text: string) => text.trim().split(/\s+/);

/** Everyday nouns per language. Chinese entries carry their pinyin after a colon. */
const NOUNS: Record<Language, readonly string[]> = {
  en: split(`
    APPLE BANANA BRIDGE BUTTER CAMERA CANDLE CARROT CASTLE CHEESE CHERRY CIRCLE CLOUD COFFEE DESERT DOCTOR DOLPHIN
    DRAGON ENGINE FLOWER FOREST GARDEN GUITAR HAMMER ISLAND JACKET JUNGLE KITCHEN LADDER LEMON LETTER LIBRARY LION
    MARKET MIRROR MONKEY MOUNTAIN MUSEUM ORANGE PAINTER PALACE PENCIL PEPPER PIANO PILLOW PLANET POCKET POTATO RABBIT
    RAINBOW RIVER ROBOT ROCKET SCHOOL SHADOW SILVER SPIDER SPRING SUMMER SUNSET TEACHER THUNDER TIGER TOMATO TRAIN
    TUNNEL TURTLE UMBRELLA VALLEY VILLAGE VIOLIN WATER WINDOW WINTER WIZARD YELLOW ZEBRA`),
  de: split(`
    APFEL BANANE BLUME BRIEF BRÜCKE BUTTER DRACHE ELEFANT ERDBEERE FENSTER FEUER FISCH FLASCHE FLUGZEUG FREUND GABEL
    GARTEN GITARRE HAMMER HIMMEL HONIG INSEL JACKE KAFFEE KAMERA KAROTTE KARTOFFEL KERZE KIRSCHE KLAVIER KOFFER KÖNIG
    KUCHEN LAMPE LEHRER LÖFFEL LÖWE MANTEL MARKT MILCH MOND MUSEUM NEBEL ORANGE PAPIER PFEFFER PFERD PINSEL PLANET
    RAKETE REGEN SCHATTEN SCHIFF SCHLOSS SCHLÜSSEL SCHULE SILBER SOMMER SONNE SPIEGEL SPINNE STERN STRAND STUHL TASCHE
    TIGER TOMATE TREPPE TUNNEL VOGEL WALD WASSER WINTER WOLKE WÜRFEL ZEBRA ZITRONE ZUCKER ZWIEBEL`),
  es: split(`
    ABEJA AGUA ÁRBOL ARAÑA AVIÓN AZÚCAR BALLENA BARCO BOSQUE BOTELLA CABALLO CAMISA CARTA CASTILLO CEBOLLA CEREZA
    CIUDAD COCINA CONEJO CUCHARA DESIERTO DRAGÓN ELEFANTE ESCALERA ESCUELA ESPEJO ESTRELLA FLOR FRESA FUEGO GALLETA
    GUITARRA HERMANO HORMIGA INVIERNO ISLA JARDÍN JIRAFA LÁMPARA LECHE LIBRO LIMÓN LLAVE LLUVIA LUNA MANZANA MARTILLO
    MERCADO MONTAÑA MUSEO NARANJA NIEVE NUBE PÁJARO PALACIO PAPEL PATATA PERRO PIANO PINTOR PLANETA PLATA PLAYA PUENTE
    QUESO RATÓN RELOJ ROBOT SOMBRA TAMBOR TIGRE TOMATE TORTUGA TREN VENTANA VERANO VIOLÍN ZAPATO ZORRO`),
  fr: split(`
    ABEILLE ARBRE AVION BALEINE BANANE BATEAU BEURRE BOUGIE BOUTEILLE CAFÉ CAMION CAROTTE CERISE CHAISE CHAPEAU
    CHÂTEAU CHEMISE CHEVAL CHIEN CITRON CUISINE DÉSERT DRAGON ÉCHELLE ÉCOLE ÉLÉPHANT ÉTOILE FENÊTRE FLEUR FORÊT FRAISE
    FROMAGE GÂTEAU GIRAFE GUITARE HIVER HORLOGE JARDIN LAPIN LETTRE LIVRE LUMIÈRE LUNE MARCHÉ MARTEAU MIROIR MONTAGNE
    MOUTON MUSÉE NEIGE NUAGE OISEAU OMBRE ORANGE PAPIER PEINTRE PIANO PLAGE PLANÈTE PLUIE POISSON POMME PONT RENARD
    RIVIÈRE ROBOT SABLE SERPENT SINGE SOLEIL SOURIS SUCRE TAMBOUR TIGRE TOMATE TORTUE TRAIN VALISE VILLAGE VIOLON ZÈBRE`),
  it: split(`
    ACQUA ALBERO APE ARANCIA BALENA BANANA BARCA BOSCO BOTTIGLIA BURRO CAFFÈ CAMICIA CANDELA CAROTA CASTELLO CAVALLO
    CHITARRA CIELO CILIEGIA CIPOLLA CITTÀ CONIGLIO CUCCHIAIO CUCINA DESERTO DRAGO ELEFANTE ESTATE FARFALLA FINESTRA
    FIORE FIUME FORMAGGIO FRAGOLA FUOCO GELATO GIARDINO GIRAFFA INVERNO ISOLA LAMPADA LATTE LEONE LETTERA LIBRO LIMONE
    LUNA MARTELLO MELA MERCATO MONTAGNA MUSEO NEVE NUVOLA OMBRA OROLOGIO PALAZZO PATATA PESCE PIANETA PIOGGIA PITTORE
    PONTE QUADRO RAGNO ROBOT SCALA SCARPA SCUOLA SERPENTE SOLE SPECCHIO SPIAGGIA STELLA TAMBURO TIGRE TRENO VALIGIA
    VIOLINO VOLPE ZEBRA ZUCCHERO`),
  pt: split(`
    ABELHA AÇÚCAR ÁGUA ARANHA ÁRVORE AVIÃO BALEIA BANANA BARCO BATATA BICICLETA BOLACHA CAFÉ CAMISA CANETA CARTA
    CASTELO CAVALO CEBOLA CENOURA CEREJA CHAPÉU CHAVE CHUVA CIDADE COELHO COLHER COZINHA DESERTO DRAGÃO ELEFANTE
    ESCADA ESCOLA ESPELHO ESTRELA FLORESTA FOGUETE FORMIGA GARRAFA GIRAFA GUITARRA ILHA INVERNO JANELA JARDIM LARANJA
    LEITE LIMÃO LIVRO LUA MACACO MARTELO MERCADO MONTANHA MORANGO MUSEU NAVIO NEVE NUVEM PALÁCIO PAPEL PÁSSARO PEIXE
    PIANO PINTOR PLANETA PONTE PRAIA PRATA QUEIJO RAPOSA RELÓGIO ROBÔ SAPATO SOMBRA TAMBOR TARTARUGA TIGRE TOMATE
    VERÃO VIOLINO ZEBRA`),
  zh: split(`
    苹果:PINGGUO 香蕉:XIANGJIAO 西瓜:XIGUA 葡萄:PUTAO 草莓:CAOMEI 大象:DAXIANG 老虎:LAOHU 狮子:SHIZI 兔子:TUZI 熊猫:XIONGMAO
    长颈鹿:CHANGJINGLU 海豚:HAITUN 蝴蝶:HUDIE 蜜蜂:MIFENG 太阳:TAIYANG 月亮:YUELIANG 星星:XINGXING 彩虹:CAIHONG 雪花:XUEHUA
    森林:SENLIN 沙漠:SHAMO 海洋:HAIYANG 花园:HUAYUAN 学校:XUEXIAO 图书馆:TUSHUGUAN 博物馆:BOWUGUAN 医生:YISHENG 老师:LAOSHI
    画家:HUAJIA 火车:HUOCHE 飞机:FEIJI 自行车:ZIXINGCHE 火箭:HUOJIAN 机器人:JIQIREN 钢琴:GANGQIN 吉他:JITA 照相机:ZHAOXIANGJI
    雨伞:YUSAN 窗户:CHUANGHU 镜子:JINGZI 铅笔:QIANBI 书包:SHUBAO 蛋糕:DANGAO 牛奶:NIUNAI 咖啡:KAFEI 面包:MIANBAO 春天:CHUNTIAN
    夏天:XIATIAN 秋天:QIUTIAN 冬天:DONGTIAN 城市:CHENGSHI 桥梁:QIAOLIANG 朋友:PENGYOU 音乐:YINYUE 电影:DIANYING 足球:ZUQIU`),
  ja: split(`
    りんご みかん いちご ぶどう すいか さくら ひまわり もみじ たんぽぽ ねずみ うさぎ きつね たぬき さかな いるか くじら
    にわとり ちょうちょ かぶとむし とんぼ かたつむり たいよう おつきさま ながれぼし かみなり ゆうやけ こうえん がっこう
    としょかん びょういん どうぶつえん すいぞくかん えんぴつ けしごむ じてんしゃ ひこうき しんかんせん でんわ とけい
    めがね かばん てぶくろ くつした ぼうし まくら ふとん たまご おにぎり みそしる てんぷら うどん おちゃ ともだち
    せんせい おんがく たいこ はなび まつり なつやすみ ゆきだるま おりがみ しゃしん てがみ`),
  ko: split(`
    사과 바나나 딸기 포도 수박 코끼리 호랑이 다람쥐 고양이 강아지 거북이 원숭이 해바라기 무지개 소나기 눈사람 바닷가 도서관
    박물관 미술관 놀이터 운동장 선생님 요리사 소방관 자전거 비행기 지하철 기관차 로봇 피아노 기타 바이올린 카메라 컴퓨터
    전화기 냉장고 세탁기 선풍기 우산 안경 가방 모자 장갑 목도리 운동화 연필 지우개 색종이 크레파스 김밥 떡볶이 비빔밥
    불고기 아이스크림 초콜릿 샌드위치 토마토 감자 고구마 옥수수 여름 겨울 가을 친구 음악 영화 생일 케이크 태양계 우주선
    잠자리 개구리 무당벌레 나무늘보`),
};

/** Four-character idioms, whose order makes a better puzzle than two-character words. */
const IDIOMS = split(`
  一心一意 三心二意 五颜六色 七上八下 十全十美 画蛇添足 守株待兔 井底之蛙 亡羊补牢 掩耳盗铃 狐假虎威 对牛弹琴 马到成功 龙飞凤舞
  自相矛盾 半途而废 水滴石穿 百发百中 千方百计 万事如意 风和日丽 春暖花开 山清水秀 鸟语花香 雪中送炭 锦上添花 画龙点睛 胸有成竹
  名列前茅 刻舟求剑 杯弓蛇影 朝三暮四 入木三分 车水马龙 海阔天空 四面八方 心想事成 助人为乐 温故知新 愚公移山`);

/** Removes accents, except for letters that a language counts as its own. */
export function plain(word: string, lang: Language): string {
  const keep = lang === 'de' ? 'ÄÖÜ' : lang === 'es' ? 'Ñ' : '';
  if (lang === 'ko' || lang === 'zh' || lang === 'ja') return word;
  return [...word].map((ch) => (keep.includes(ch) ? ch : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).join('');
}

/** Words written the way they appear in letter puzzles, with a length between `min` and `max` characters. */
export function wordsFor(lang: Language, min = 1, max = 99): string[] {
  const words = NOUNS[lang].map((w) => plain(w.split(':')[0], lang));
  return [...new Set(words)].filter((w) => w.length >= min && w.length <= max);
}

/** Words whose shuffled characters make a fair anagram. */
export const anagramWords = (lang: Language): string[] =>
  lang === 'zh' ? IDIOMS : wordsFor(lang, lang === 'ko' ? 3 : 4, 8);

const LATIN = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'];
const JAMO = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ'];

/** Keys offered for guessing single letters. */
export function keyboardFor(lang: Language): string[] {
  if (lang === 'ja') return KANA;
  if (lang === 'ko') return JAMO;
  return lang === 'de' ? [...LATIN, 'Ä', 'Ö', 'Ü'] : lang === 'es' ? [...LATIN, 'Ñ'] : LATIN;
}

const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const VOWELS = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅑㅣ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅕㅣ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ'];
const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const DOUBLES: Record<string, string> = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ' };
const SMALL: Record<string, string> = { っ: 'つ', ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' };

/** The keys a player must find to complete a word: letters, basic kana, jamo or pinyin. */
export function spell(entry: string, lang: Language): string[] {
  const [word, pinyin] = entry.split(':');
  if (lang === 'zh') return [...pinyin];
  if (lang === 'ja') return [...word].map((ch) => ch.normalize('NFD')[0]).map((ch) => SMALL[ch] ?? ch);
  if (lang === 'ko') {
    return [...word].flatMap((ch) => {
      const code = ch.charCodeAt(0) - 0xac00;
      const parts = INITIALS[Math.floor(code / 588)] + VOWELS[Math.floor((code % 588) / 28)] + FINALS[code % 28];
      return [...parts].flatMap((p) => [...(DOUBLES[p] ?? p)]);
    });
  }
  return [...plain(word, lang)];
}

export interface Secret {
  /** The word as normally written, shown at the end. */
  word: string;
  letters: string[];
}
export const secretsFor = (lang: Language): Secret[] =>
  NOUNS[lang].map((entry) => ({ word: entry.split(':')[0], letters: spell(entry, lang) }));
