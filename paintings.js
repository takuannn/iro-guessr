(function () {
  "use strict";

  const PAINTINGS = [
    {
      id: "mona-lisa",
      title: "モナ・リザ",
      artist: "レオナルド・ダ・ヴィンチ",
      localUrl: "assets/paintings/mona-lisa.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/960px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.457, y: 0.1733 },
        { x: 0.4371, y: 0.7867 },
        { x: 0.0795, y: 0.5733 },
      ],
    },
    {
      id: "starry-night",
      title: "星月夜",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/starry-night.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.8944, y: 0.2044 },
        { x: 0.4155, y: 0.1156 },
        { x: 0.8239, y: 0.3644 },
      ],
    },
    {
      id: "pearl-earring",
      title: "真珠の耳飾りの少女",
      artist: "ヨハネス・フェルメール",
      localUrl: "assets/paintings/pearl-earring.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/960px-Meisje_met_de_parel.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4766, y: 0.8333 },
        { x: 0.7682, y: 0.5133 },
        { x: 0.6016, y: 0.2111 },
      ],
    },
    {
      id: "the-scream",
      title: "叫び",
      artist: "エドヴァルド・ムンク",
      localUrl: "assets/paintings/the-scream.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/960px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6749, y: 0.2422 },
        { x: 0.1019, y: 0.1356 },
        { x: 0.3664, y: 0.0644 },
      ],
    },
    {
      id: "great-wave",
      title: "富嶽三十六景 神奈川沖浪裏",
      artist: "葛飾北斎",
      localUrl: "assets/paintings/great-wave.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/960px-The_Great_Wave_off_Kanagawa.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6017, y: 0.9106 },
        { x: 0.8817, y: 0.0797 },
        { x: 0.3617, y: 0.2536 },
      ],
    },
    {
      id: "last-supper",
      title: "最後の晩餐",
      artist: "レオナルド・ダ・ヴィンチ",
      localUrl: "assets/paintings/last-supper.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Last_Supper_by_Leonardo_da_Vinci.jpg/960px-Last_Supper_by_Leonardo_da_Vinci.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.825, y: 0.5495 },
        { x: 0.465, y: 0.6216 },
        { x: 0.605, y: 0.6396 },
      ],
    },
    {
      id: "creation-of-adam",
      title: "アダムの創造",
      artist: "ミケランジェロ",
      localUrl: "assets/paintings/creation-of-adam.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg/960px-Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.8167, y: 0.1245 },
        { x: 0.5767, y: 0.4542 },
        { x: 0.9567, y: 0.1465 },
      ],
    },
    {
      id: "birth-of-venus",
      title: "ヴィーナスの誕生",
      artist: "サンドロ・ボッティチェリ",
      localUrl: "assets/paintings/birth-of-venus.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg/960px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.47, y: 0.8594 },
        { x: 0.61, y: 0.4456 },
        { x: 0.73, y: 0.2069 },
      ],
    },
    {
      id: "sunflowers",
      title: "ひまわり",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/sunflowers.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Vincent_Willem_van_Gogh_127.jpg/960px-Vincent_Willem_van_Gogh_127.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.1485, y: 0.8289 },
        { x: 0.395, y: 0.5444 },
        { x: 0.4846, y: 0.7578 },
      ],
    },
    {
      id: "the-kiss",
      title: "接吻",
      artist: "グスタフ・クリムト",
      localUrl: "assets/paintings/the-kiss.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/960px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6503, y: 0.4711 },
        { x: 0.294, y: 0.08 },
        { x: 0.8998, y: 0.8622 },
      ],
    },
    {
      id: "water-lilies",
      title: "睡蓮",
      artist: "クロード・モネ",
      localUrl: "assets/paintings/water-lilies.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6263, y: 0.9156 },
        { x: 0.2589, y: 0.9156 },
        { x: 0.4426, y: 0.88 },
      ],
    },
    {
      id: "impression-sunrise",
      title: "印象・日の出",
      artist: "クロード・モネ",
      localUrl: "assets/paintings/impression-sunrise.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Claude_Monet%2C_Impression%2C_soleil_levant.jpg/960px-Claude_Monet%2C_Impression%2C_soleil_levant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6159, y: 0.3111 },
        { x: 0.2284, y: 0.2933 },
        { x: 0.6851, y: 0.1156 },
      ],
    },
    {
      id: "night-watch",
      title: "夜警",
      artist: "レンブラント・ファン・レイン",
      localUrl: "assets/paintings/night-watch.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/960px-The_Night_Watch_-_HD.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.905, y: 0.7067 },
        { x: 0.1788, y: 0.12 },
        { x: 0.6257, y: 0.72 },
      ],
    },
    {
      id: "las-meninas",
      title: "ラス・メニーナス",
      artist: "ディエゴ・ベラスケス",
      localUrl: "assets/paintings/las-meninas.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg/960px-Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.555, y: 0.8289 },
        { x: 0.3248, y: 0.8289 },
        { x: 0.11, y: 0.4289 },
      ],
    },
    {
      id: "school-of-athens",
      title: "アテナイの学堂",
      artist: "ラファエロ・サンティ",
      localUrl: "assets/paintings/school-of-athens.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg/960px-%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6103, y: 0.5867 },
        { x: 0.3724, y: 0.48 },
        { x: 0.5172, y: 0.1467 },
      ],
    },
    {
      id: "la-grande-jatte",
      title: "グランド・ジャット島の日曜日の午後",
      artist: "ジョルジュ・スーラ",
      localUrl: "assets/paintings/la-grande-jatte.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg/960px-A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.48, y: 0.1604 },
        { x: 0.3733, y: 0.5414 },
        { x: 0.64, y: 0.401 },
      ],
    },
    {
      id: "liberty-leading",
      title: "民衆を導く自由の女神",
      artist: "ウジェーヌ・ドラクロワ",
      localUrl: "assets/paintings/liberty-leading.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg/960px-Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4207, y: 0.1511 },
        { x: 0.549, y: 0.3822 },
        { x: 0.1497, y: 0.8444 },
      ],
    },
    {
      id: "cafe-terrace",
      title: "夜のカフェテラス",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/cafe-terrace.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg/960px-Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.5679, y: 0.1178 },
        { x: 0.3241, y: 0.3133 },
        { x: 0.3241, y: 0.5444 },
      ],
    },
    {
      id: "milkmaid",
      title: "牛乳を注ぐ女",
      artist: "ヨハネス・フェルメール",
      localUrl: "assets/paintings/milkmaid.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg/960px-Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4988, y: 0.3244 },
        { x: 0.3641, y: 0.7511 },
        { x: 0.6933, y: 0.3778 },
      ],
    },
    {
      id: "arnolfini-portrait",
      title: "アルノルフィーニ夫妻像",
      artist: "ヤン・ファン・エイク",
      localUrl: "assets/paintings/arnolfini-portrait.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Van_Eyck_-_Arnolfini_Portrait.jpg/960px-Van_Eyck_-_Arnolfini_Portrait.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.9179, y: 0.4578 },
        { x: 0.6444, y: 0.4444 },
        { x: 0.152, y: 0.3111 },
      ],
    },
    {
      id: "american-gothic",
      title: "アメリカン・ゴシック",
      artist: "グラント・ウッド",
      localUrl: "assets/paintings/american-gothic.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg/960px-Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6756, y: 0.32 },
        { x: 0.1769, y: 0.2533 },
        { x: 0.8686, y: 0.16 },
      ],
    },
    {
      id: "garden-of-earthly-delights",
      title: "快楽の園",
      artist: "ヒエロニムス・ボス",
      localUrl: "assets/paintings/garden-of-earthly-delights.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg/960px-The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.955, y: 0.8534 },
        { x: 0.065, y: 0.8358 },
        { x: 0.625, y: 0.8534 },
      ],
    },
    {
      id: "primavera",
      title: "プリマヴェーラ（春）",
      artist: "サンドロ・ボッティチェリ",
      localUrl: "assets/paintings/primavera.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Botticelli-primavera.jpg/960px-Botticelli-primavera.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.5533, y: 0.6142 },
        { x: 0.2933, y: 0.4772 },
        { x: 0.1833, y: 0.6142 },
      ],
    },
    {
      id: "napoleon-crossing-alps",
      title: "サン＝ベルナール峠を越えるボナパルト",
      artist: "ジャック＝ルイ・ダヴィッド",
      localUrl: "assets/paintings/napoleon-crossing-alps.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg/960px-Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6349, y: 0.32 },
        { x: 0.4286, y: 0.5333 },
        { x: 0.8571, y: 0.8 },
      ],
    },
    {
      id: "the-gleaners",
      title: "落穂拾い",
      artist: "ジャン＝フランソワ・ミレー",
      localUrl: "assets/paintings/the-gleaners.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg/960px-Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.16, y: 0.6281 },
        { x: 0.38, y: 0.5078 },
        { x: 0.52, y: 0.3474 },
      ],
    },
    {
      id: "irises",
      title: "アイリス",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/irises.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Irises-Vincent_van_Gogh.jpg/960px-Irises-Vincent_van_Gogh.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4686, y: 0.7733 },
        { x: 0.3362, y: 0.92 },
        { x: 0.601, y: 0.08 },
      ],
    },
    {
      id: "bedroom-in-arles",
      title: "ファン・ゴッホの寝室",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/bedroom-in-arles.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.6667, y: 0.4133 },
        { x: 0.8148, y: 0.7067 },
        { x: 0.5185, y: 0.5067 },
      ],
    },
    {
      id: "japanese-footbridge",
      title: "睡蓮の池（日本の橋）",
      artist: "クロード・モネ",
      localUrl: "assets/paintings/japanese-footbridge.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Monet_-_The_Japanese_Footbridge.jpg/960px-Claude_Monet_-_The_Japanese_Footbridge.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.1919, y: 0.24 },
        { x: 0.596, y: 0.08 },
        { x: 0.8081, y: 0.1733 },
      ],
    },
    {
      id: "moulin-de-la-galette",
      title: "ムーラン・ド・ラ・ギャレットの舞踏会",
      artist: "ピエール＝オーギュスト・ルノワール",
      localUrl: "assets/paintings/moulin-de-la-galette.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg/960px-Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.75, y: 0.7651 },
        { x: 0.12, y: 0.3758 },
        { x: 0.13, y: 0.8188 },
      ],
    },
    {
      id: "composition-red-blue-yellow",
      title: "赤・青・黄のコンポジション",
      artist: "ピート・モンドリアン",
      localUrl: "assets/paintings/composition-red-blue-yellow.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/960px-Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4189, y: 0.2533 },
        { x: 0.2027, y: 0.92 },
        { x: 0.0946, y: 0.7867 },
      ],
    },
  ];

  const paintingCache = new Map();

  function loadImageElement(url, useCors) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (useCors) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load painting: ${url}`));
      img.src = url;
    });
  }

  async function fetchPaintingWithFallback(painting) {
    try {
      return await loadImageElement(painting.localUrl, false);
    } catch (_localErr) {
      if (painting.remoteUrl) {
        return await loadImageElement(painting.remoteUrl, true);
      }
      throw _localErr;
    }
  }

  function loadPaintingImage(painting) {
    if (paintingCache.has(painting.id)) {
      return paintingCache.get(painting.id);
    }
    const promise = fetchPaintingWithFallback(painting).catch((err) => {
      paintingCache.delete(painting.id);
      throw err;
    });
    paintingCache.set(painting.id, promise);
    return promise;
  }

  function getAverageRgb(imageData, w, h, px, py, radius = 5) {
    const data = imageData.data;
    const r2 = radius * radius;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;

    for (let dy = -radius; dy <= radius; dy++) {
      const ny = py + dy;
      if (ny < 0 || ny >= h) continue;
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = px + dx;
        if (nx < 0 || nx >= w) continue;
        const idx = (ny * w + nx) * 4;
        if (data[idx + 3] < 200) continue;
        sumR += data[idx];
        sumG += data[idx + 1];
        sumB += data[idx + 2];
        count++;
      }
    }

    if (count === 0) {
      const cIdx = (Math.min(h - 1, Math.max(0, py)) * w + Math.min(w - 1, Math.max(0, px))) * 4;
      return { r: data[cIdx], g: data[cIdx + 1], b: data[cIdx + 2] };
    }

    return {
      r: Math.round(sumR / count),
      g: Math.round(sumG / count),
      b: Math.round(sumB / count),
    };
  }

  function findPaintingPin(imageData, w, h, drawRect, painting) {
    const { isValidPinColor } = window.FlagColorGame;
    const { drawX, drawY, drawW, drawH } = drawRect;

    const candidatePins = (painting.pins || []).slice();
    for (let i = candidatePins.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidatePins[i], candidatePins[j]] = [candidatePins[j], candidatePins[i]];
    }

    for (const pin of candidatePins) {
      const px = Math.min(
        w - 1,
        Math.max(0, Math.round(drawX + pin.x * drawW))
      );
      const py = Math.min(
        h - 1,
        Math.max(0, Math.round(drawY + pin.y * drawH))
      );
      const avgRgb = getAverageRgb(imageData, w, h, px, py, 5);
      if (isValidPinColor(avgRgb.r, avgRgb.g, avgRgb.b)) {
        return {
          x: px / w,
          y: py / h,
          px,
          py,
          rgb: avgRgb,
        };
      }
    }

    // Fallback scan inside drawRect
    const marginX = Math.max(12, Math.round(drawW * 0.08));
    const marginY = Math.max(12, Math.round(drawH * 0.08));
    let best = null;
    for (let py = drawY + marginY; py <= drawY + drawH - marginY; py += 12) {
      for (let px = drawX + marginX; px <= drawX + drawW - marginX; px += 12) {
        const avgRgb = getAverageRgb(imageData, w, h, px, py, 5);
        if (!isValidPinColor(avgRgb.r, avgRgb.g, avgRgb.b)) continue;
        const chroma =
          Math.max(avgRgb.r, avgRgb.g, avgRgb.b) -
          Math.min(avgRgb.r, avgRgb.g, avgRgb.b);
        if (!best || chroma > best.chroma) {
          best = { x: px / w, y: py / h, px, py, rgb: avgRgb, chroma };
        }
      }
    }

    return best ? { x: best.x, y: best.y, px: best.px, py: best.py, rgb: best.rgb } : null;
  }

  window.FlagColorGame = window.FlagColorGame || {};
  window.FlagColorGame.PAINTINGS = PAINTINGS;
  window.FlagColorGame.loadPaintingImage = loadPaintingImage;
  window.FlagColorGame.getAverageRgb = getAverageRgb;
  window.FlagColorGame.findPaintingPin = findPaintingPin;
})();
