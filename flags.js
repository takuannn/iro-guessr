(function () {
  "use strict";

  const FLAGS = [
    { code: "jp", name: "日本", hues: ["red"] },
    { code: "fr", name: "フランス", hues: ["blue", "red"] },
    { code: "it", name: "イタリア", hues: ["green", "red"] },
    { code: "de", name: "ドイツ", hues: ["red", "yellow"] },
    { code: "se", name: "スウェーデン", hues: ["blue", "yellow"] },
    { code: "br", name: "ブラジル", hues: ["green", "yellow", "blue"] },
    { code: "ua", name: "ウクライナ", hues: ["blue", "yellow"] },
    { code: "be", name: "ベルギー", hues: ["yellow", "red"] },
    { code: "ie", name: "アイルランド", hues: ["green", "orange"] },
    { code: "nl", name: "オランダ", hues: ["red", "blue"] },
    { code: "es", name: "スペイン", hues: ["red", "yellow"] },
    { code: "in", name: "インド", hues: ["orange", "green"] },
    { code: "ca", name: "カナダ", hues: ["red"] },
    { code: "ch", name: "スイス", hues: ["red"] },
    { code: "dk", name: "デンマーク", hues: ["red"] },
    { code: "fi", name: "フィンランド", hues: ["blue"] },
    { code: "no", name: "ノルウェー", hues: ["red", "blue"] },
    { code: "pl", name: "ポーランド", hues: ["red"] },
    { code: "at", name: "オーストリア", hues: ["red"] },
    { code: "hu", name: "ハンガリー", hues: ["red", "green"] },
    { code: "ro", name: "ルーマニア", hues: ["blue", "yellow", "red"] },
    { code: "co", name: "コロンビア", hues: ["yellow", "blue", "red"] },
    { code: "ar", name: "アルゼンチン", hues: ["blue"] },
    { code: "vn", name: "ベトナム", hues: ["red", "yellow"] },
    { code: "bd", name: "バングラデシュ", hues: ["green", "red"] },
    { code: "kr", name: "韓国", hues: ["red", "blue"] },
    { code: "cn", name: "中国", hues: ["red"] },
    { code: "tw", name: "台湾", hues: ["blue", "red"] },
    { code: "th", name: "タイ", hues: ["red", "blue"] },
    { code: "id", name: "インドネシア", hues: ["red"] },
    { code: "ph", name: "フィリピン", hues: ["blue", "red"] },
    { code: "my", name: "マレーシア", hues: ["blue", "red"] },
    { code: "sg", name: "シンガポール", hues: ["red"] },
    { code: "pk", name: "パキスタン", hues: ["green"] },
    { code: "lk", name: "スリランカ", hues: ["cyan", "orange", "red"] },
    { code: "mn", name: "モンゴル", hues: ["red", "blue"] },
    { code: "kz", name: "カザフスタン", hues: ["cyan", "yellow"] },
    { code: "tr", name: "トルコ", hues: ["red"] },
    { code: "sa", name: "サウジアラビア", hues: ["green"] },
    { code: "ae", name: "アラブ首長国連邦", hues: ["red", "green"] },
    { code: "il", name: "イスラエル", hues: ["blue"] },
    { code: "ir", name: "イラン", hues: ["green", "red"] },
    { code: "eg", name: "エジプト", hues: ["red"] },
    { code: "za", name: "南アフリカ", hues: ["green", "red", "blue"] },
    { code: "ke", name: "ケニア", hues: ["red", "green"] },
    { code: "ng", name: "ナイジェリア", hues: ["green"] },
    { code: "gh", name: "ガーナ", hues: ["red", "yellow", "green"] },
    { code: "ma", name: "モロッコ", hues: ["red"] },
    { code: "dz", name: "アルジェリア", hues: ["green", "red"] },
    { code: "tn", name: "チュニジア", hues: ["red"] },
    { code: "et", name: "エチオピア", hues: ["green", "yellow", "red"] },
    { code: "cm", name: "カメルーン", hues: ["cyan", "red", "yellow"] },
    { code: "sn", name: "セネガル", hues: ["green", "yellow", "red"] },
    { code: "gb", name: "イギリス", hues: ["blue", "red"] },
    { code: "pt", name: "ポルトガル", hues: ["green", "red"] },
    { code: "cz", name: "チェコ", hues: ["blue", "red"] },
    { code: "is", name: "アイスランド", hues: ["blue", "red"] },
    { code: "gr", name: "ギリシャ", hues: ["blue"] },
    { code: "hr", name: "クロアチア", hues: ["red", "blue"] },
    { code: "rs", name: "セルビア", hues: ["red", "blue"] },
    { code: "bg", name: "ブルガリア", hues: ["green", "red"] },
    { code: "sk", name: "スロバキア", hues: ["red", "blue"] },
    { code: "ee", name: "エストニア", hues: ["blue"] },
    { code: "lv", name: "ラトビア", hues: ["red"] },
    { code: "lt", name: "リトアニア", hues: ["yellow", "green", "red"] },
    { code: "us", name: "アメリカ合衆国", hues: ["blue", "red"] },
    { code: "mx", name: "メキシコ", hues: ["green", "red"] },
    { code: "cl", name: "チリ", hues: ["blue", "red"] },
    { code: "pe", name: "ペルー", hues: ["red"] },
    { code: "ve", name: "ベネズエラ", hues: ["yellow", "blue", "red"] },
    { code: "uy", name: "ウルグアイ", hues: ["blue"] },
    { code: "ec", name: "エクアドル", hues: ["yellow", "blue", "red"] },
    { code: "bo", name: "ボリビア", hues: ["red", "yellow", "green"] },
    { code: "cu", name: "キューバ", hues: ["blue", "red"] },
    { code: "jm", name: "ジャマイカ", hues: ["yellow", "green"] },
    { code: "au", name: "オーストラリア", hues: ["blue", "red"] },
    { code: "nz", name: "ニュージーランド", hues: ["red", "blue"] },
    { code: "fj", name: "フィジー", hues: ["red", "cyan"] },
    { code: "pg", name: "パプアニューギニア", hues: ["red", "yellow"] },
    { code: "np", name: "ネパール", hues: ["red"] },
  ];

  const imageCache = new Map();

  function getLocalFlagUrl(code) {
    const cc = String(code).toLowerCase();
    return `assets/flags/${cc}.svg`;
  }

  function getFlagSvgUrls(code) {
    const cc = String(code).toLowerCase();
    return [
      getLocalFlagUrl(cc),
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
        const isExternal = /^https?:\/\//i.test(url);
        const res = isExternal ? await fetch(url, { mode: "cors" }) : await fetch(url);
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

  function classifyHue(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const df = mx - mn;

    let h = 0;
    if (df !== 0) {
      if (mx === rn) {
        h = (60 * ((gn - bn) / df) + 360) % 360;
      } else if (mx === gn) {
        h = (60 * ((bn - rn) / df) + 120) % 360;
      } else {
        h = (60 * ((rn - gn) / df) + 240) % 360;
      }
    }

    if (h < 15 || h >= 345) return "red";
    if (h < 40) return "orange";
    if (h < 70) return "yellow";
    if (h < 165) return "green";
    if (h < 205) return "cyan";
    if (h < 260) return "blue";
    return "purple";
  }

  function findValidPin(imageData, w, h, preferredHue = null) {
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
        const allBuckets = Array.from(buckets.values());
        let totalValidPoints = 0;
        for (const bkt of allBuckets) {
          totalValidPoints += bkt.length;
        }
        const minPoints = Math.max(10, Math.floor(totalValidPoints * 0.03));
        const significantBuckets = allBuckets.filter(
          (bkt) => bkt.length >= minPoints
        );
        const candidateBuckets =
          significantBuckets.length > 0 ? significantBuckets : allBuckets;

        let pool = candidateBuckets;
        if (preferredHue) {
          const matching = candidateBuckets.filter((bkt) => {
            const sample = bkt[0];
            return classifyHue(sample.r, sample.g, sample.b) === preferredHue;
          });
          if (matching.length > 0) {
            pool = matching;
          }
        }

        const chosenBucket = pool[Math.floor(Math.random() * pool.length)];
        const chosen =
          chosenBucket[Math.floor(Math.random() * chosenBucket.length)];

        return {
          x: chosen.px / w,
          y: chosen.py / h,
          px: chosen.px,
          py: chosen.py,
          rgb: { r: chosen.r, g: chosen.g, b: chosen.b },
          hue: classifyHue(chosen.r, chosen.g, chosen.b),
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
  window.FlagColorGame.classifyHue = classifyHue;
  window.FlagColorGame.findValidPin = findValidPin;
})();
