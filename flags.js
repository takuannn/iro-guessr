(function () {
  "use strict";

  const FLAGS = [
    { code: "jp", name: "日本" },
    { code: "fr", name: "フランス" },
    { code: "it", name: "イタリア" },
    { code: "de", name: "ドイツ" },
    { code: "se", name: "スウェーデン" },
    { code: "br", name: "ブラジル" },
    { code: "ua", name: "ウクライナ" },
    { code: "be", name: "ベルギー" },
    { code: "ie", name: "アイルランド" },
    { code: "nl", name: "オランダ" },
    { code: "es", name: "スペイン" },
    { code: "in", name: "インド" },
    { code: "ca", name: "カナダ" },
    { code: "ch", name: "スイス" },
    { code: "dk", name: "デンマーク" },
    { code: "fi", name: "フィンランド" },
    { code: "no", name: "ノルウェー" },
    { code: "pl", name: "ポーランド" },
    { code: "at", name: "オーストリア" },
    { code: "hu", name: "ハンガリー" },
    { code: "ro", name: "ルーマニア" },
    { code: "co", name: "コロンビア" },
    { code: "ar", name: "アルゼンチン" },
    { code: "vn", name: "ベトナム" },
    { code: "bd", name: "バングラデシュ" },
    { code: "kr", name: "韓国" },
    { code: "cn", name: "中国" },
    { code: "tw", name: "台湾" },
    { code: "th", name: "タイ" },
    { code: "id", name: "インドネシア" },
    { code: "ph", name: "フィリピン" },
    { code: "my", name: "マレーシア" },
    { code: "sg", name: "シンガポール" },
    { code: "pk", name: "パキスタン" },
    { code: "lk", name: "スリランカ" },
    { code: "mn", name: "モンゴル" },
    { code: "kz", name: "カザフスタン" },
    { code: "tr", name: "トルコ" },
    { code: "sa", name: "サウジアラビア" },
    { code: "ae", name: "アラブ首長国連邦" },
    { code: "il", name: "イスラエル" },
    { code: "ir", name: "イラン" },
    { code: "eg", name: "エジプト" },
    { code: "za", name: "南アフリカ" },
    { code: "ke", name: "ケニア" },
    { code: "ng", name: "ナイジェリア" },
    { code: "gh", name: "ガーナ" },
    { code: "ma", name: "モロッコ" },
    { code: "dz", name: "アルジェリア" },
    { code: "tn", name: "チュニジア" },
    { code: "et", name: "エチオピア" },
    { code: "cm", name: "カメルーン" },
    { code: "sn", name: "セネガル" },
    { code: "gb", name: "イギリス" },
    { code: "pt", name: "ポルトガル" },
    { code: "cz", name: "チェコ" },
    { code: "is", name: "アイスランド" },
    { code: "gr", name: "ギリシャ" },
    { code: "hr", name: "クロアチア" },
    { code: "rs", name: "セルビア" },
    { code: "bg", name: "ブルガリア" },
    { code: "sk", name: "スロバキア" },
    { code: "ee", name: "エストニア" },
    { code: "lv", name: "ラトビア" },
    { code: "lt", name: "リトアニア" },
    { code: "us", name: "アメリカ合衆国" },
    { code: "mx", name: "メキシコ" },
    { code: "cl", name: "チリ" },
    { code: "pe", name: "ペルー" },
    { code: "ve", name: "ベネズエラ" },
    { code: "uy", name: "ウルグアイ" },
    { code: "ec", name: "エクアドル" },
    { code: "bo", name: "ボリビア" },
    { code: "cu", name: "キューバ" },
    { code: "jm", name: "ジャマイカ" },
    { code: "au", name: "オーストラリア" },
    { code: "nz", name: "ニュージーランド" },
    { code: "fj", name: "フィジー" },
    { code: "pg", name: "パプアニューギニア" },
    { code: "np", name: "ネパール" },
  ];

  const imageCache = new Map();

  function getFlagSvgUrls(code) {
    const cc = String(code).toLowerCase();
    return [
      `https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${cc}.svg`,
      `https://flagcdn.com/${cc}.svg`,
    ];
  }

  function svgTextToImage(svgText) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const objectUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Failed to decode SVG image"));
      };
      img.src = objectUrl;
    });
  }

  async function fetchAndDecodeFlag(code) {
    const urls = getFlagSvgUrls(code);
    let lastError = null;

    for (const url of urls) {
      try {
        const res = await fetch(url, { mode: "cors" });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} for ${url}`);
        }
        const svgText = await res.text();
        return await svgTextToImage(svgText);
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error(`Failed to load flag SVG: ${code}`);
  }

  function loadFlagSvgImage(code) {
    const cc = String(code).toLowerCase();
    if (imageCache.has(cc)) {
      return imageCache.get(cc);
    }

    const promise = fetchAndDecodeFlag(cc).catch((err) => {
      imageCache.delete(cc);
      throw err;
    });
    imageCache.set(cc, promise);
    return promise;
  }

  function isValidPinColor(r, g, b) {
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma < 30) return false;
    if (r >= 220 && g >= 220 && b >= 220) return false;
    if (r <= 35 && g <= 35 && b <= 35) return false;
    return true;
  }

  function findValidPin(imageData, w, h) {
    const data = imageData.data;
    const margin = 24;
    const step = 10;
    const radii = [10, 5, 2];

    for (const radius of radii) {
      const buckets = new Map();

      for (let py = margin; py <= h - margin; py += step) {
        for (let px = margin; px <= w - margin; px += step) {
          const idx = (py * w + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          if (a !== 255 || !isValidPinColor(r, g, b)) continue;

          let uniform = true;
          for (let dy = -radius; dy <= radius; dy += 2) {
            const ny = py + dy;
            if (ny < 0 || ny >= h) {
              uniform = false;
              break;
            }
            for (let dx = -radius; dx <= radius; dx += 2) {
              const nx = px + dx;
              if (nx < 0 || nx >= w) {
                uniform = false;
                break;
              }
              const nIdx = (ny * w + nx) * 4;
              if (
                data[nIdx + 3] !== 255 ||
                Math.abs(data[nIdx] - r) > 4 ||
                Math.abs(data[nIdx + 1] - g) > 4 ||
                Math.abs(data[nIdx + 2] - b) > 4
              ) {
                uniform = false;
                break;
              }
            }
            if (!uniform) break;
          }

          if (!uniform) continue;

          const key = `${Math.round(r / 20)},${Math.round(g / 20)},${Math.round(b / 20)}`;
          if (!buckets.has(key)) {
            buckets.set(key, []);
          }
          buckets.get(key).push({ px, py, r, g, b });
        }
      }

      if (buckets.size > 0) {
        const bucketList = Array.from(buckets.values());
        const chosenBucket =
          bucketList[Math.floor(Math.random() * bucketList.length)];
        const chosen =
          chosenBucket[Math.floor(Math.random() * chosenBucket.length)];

        return {
          x: chosen.px / w,
          y: chosen.py / h,
          px: chosen.px,
          py: chosen.py,
          rgb: { r: chosen.r, g: chosen.g, b: chosen.b },
        };
      }
    }

    return null;
  }

  window.FlagColorGame = window.FlagColorGame || {};
  window.FlagColorGame.FLAGS = FLAGS;
  window.FlagColorGame.getFlagSvgUrls = getFlagSvgUrls;
  window.FlagColorGame.loadFlagSvgImage = loadFlagSvgImage;
  window.FlagColorGame.isValidPinColor = isValidPinColor;
  window.FlagColorGame.findValidPin = findValidPin;
})();
