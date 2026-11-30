(function () {
  "use strict";

  const PAINTINGS = [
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
      id: "tokaido-nihonbashi",
      title: "東海道五十三次 日本橋",
      artist: "歌川広重",
      localUrl: "assets/paintings/tokaido-nihonbashi.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Hiroshige01_nihonbashi.jpg/960px-Hiroshige01_nihonbashi.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.5183, y: 0.4046 },
        { x: 0.7183, y: 0.6081 },
        { x: 0.785, y: 0.3232 },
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
      id: "birth-of-venus",
      title: "ヴィーナスの誕生",
      artist: "サンドロ・ボッティチェリ",
      localUrl: "assets/paintings/birth-of-venus.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg/960px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.4633, y: 0.8647 },
        { x: 0.1433, y: 0.4828 },
        { x: 0.5967, y: 0.2918 },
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
      id: "woman-with-parasol",
      title: "日傘をさす女",
      artist: "クロード・モネ",
      localUrl: "assets/paintings/woman-with-parasol.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.721, y: 0.1533 },
        { x: 0.3895, y: 0.5089 },
        { x: 0.6989, y: 0.74 },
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
      id: "almond-blossom",
      title: "アーモンドの花",
      artist: "フィンセント・ファン・ゴッホ",
      localUrl: "assets/paintings/almond-blossom.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.8912, y: 0.1156 },
        { x: 0.1895, y: 0.8089 },
        { x: 0.7088, y: 0.9156 },
      ],
    },
    {
      id: "red-fuji",
      title: "富嶽三十六景 凱風快晴（赤富士）",
      artist: "葛飾北斎",
      localUrl: "assets/paintings/red-fuji.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Hokusai-Red-Fuji.jpg/960px-Hokusai-Red-Fuji.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.56, y: 0.4938 },
        { x: 0.8133, y: 0.1185 },
        { x: 0.6267, y: 0.7901 },
      ],
    },
    {
      id: "boating-party",
      title: "舟遊びをする人々の昼食",
      artist: "ピエール＝オーギュスト・ルノワール",
      localUrl: "assets/paintings/boating-party.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Pierre-Auguste_Renoir_-_Luncheon_of_the_Boating_Party_-_Google_Art_Project.jpg/960px-Pierre-Auguste_Renoir_-_Luncheon_of_the_Boating_Party_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.0867, y: 0.1171 },
        { x: 0.86, y: 0.4775 },
        { x: 0.7933, y: 0.3153 },
      ],
    },
    {
      id: "the-dream",
      title: "夢",
      artist: "アンリ・ルソー",
      localUrl: "assets/paintings/the-dream.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg/960px-Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.1617, y: 0.5892 },
        { x: 0.0683, y: 0.4132 },
        { x: 0.1483, y: 0.198 },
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
      id: "apples-and-oranges",
      title: "リンゴとオレンジのある静物",
      artist: "ポール・セザンヌ",
      localUrl: "assets/paintings/apples-and-oranges.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Pommes_et_oranges_-_Paul_C%C3%A9zanne.jpg/960px-Pommes_et_oranges_-_Paul_C%C3%A9zanne.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.5256, y: 0.2044 },
        { x: 0.7577, y: 0.3822 },
        { x: 0.471, y: 0.5067 },
      ],
    },
    {
      id: "ophelia",
      title: "オフィーリア",
      artist: "ジョン・エヴァレット・ミレー",
      localUrl: "assets/paintings/ophelia.jpg",
      remoteUrl:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg/960px-John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      pins: [
        { x: 0.5883, y: 0.8848 },
        { x: 0.2683, y: 0.6103 },
        { x: 0.3083, y: 0.8064 },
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
