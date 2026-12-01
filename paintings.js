(function () {
  "use strict";

  const PAINTINGS = [
    {
      "id": "mona-lisa",
      "title": "モナ・リザ",
      "artist": "レオナルド・ダ・ヴィンチ",
      "localUrl": "assets/paintings/mona-lisa.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/960px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange",
        "red"
      ],
      "pins": [
        {
          "x": 0.457,
          "y": 0.1733,
          "hue": "yellow"
        },
        {
          "x": 0.4371,
          "y": 0.7867,
          "hue": "orange"
        },
        {
          "x": 0.0795,
          "y": 0.5733,
          "hue": "red"
        }
      ]
    },
    {
      "id": "starry-night",
      "title": "星月夜",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/starry-night.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "blue"
      ],
      "pins": [
        {
          "x": 0.8944,
          "y": 0.2044,
          "hue": "yellow"
        },
        {
          "x": 0.4155,
          "y": 0.1156,
          "hue": "blue"
        },
        {
          "x": 0.8239,
          "y": 0.3644,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "pearl-earring",
      "title": "真珠の耳飾りの少女",
      "artist": "ヨハネス・フェルメール",
      "localUrl": "assets/paintings/pearl-earring.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/960px-Meisje_met_de_parel.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "blue"
      ],
      "pins": [
        {
          "x": 0.4766,
          "y": 0.8333,
          "hue": "orange"
        },
        {
          "x": 0.7682,
          "y": 0.5133,
          "hue": "orange"
        },
        {
          "x": 0.6016,
          "y": 0.2111,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "the-scream",
      "title": "叫び",
      "artist": "エドヴァルド・ムンク",
      "localUrl": "assets/paintings/the-scream.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/960px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "red"
      ],
      "pins": [
        {
          "x": 0.6749,
          "y": 0.2422,
          "hue": "orange"
        },
        {
          "x": 0.1019,
          "y": 0.1356,
          "hue": "red"
        },
        {
          "x": 0.3664,
          "y": 0.0644,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "great-wave",
      "title": "富嶽三十六景 神奈川沖浪裏",
      "artist": "葛飾北斎",
      "localUrl": "assets/paintings/great-wave.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/960px-The_Great_Wave_off_Kanagawa.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange",
        "blue"
      ],
      "pins": [
        {
          "x": 0.6017,
          "y": 0.9106,
          "hue": "yellow"
        },
        {
          "x": 0.8817,
          "y": 0.0797,
          "hue": "orange"
        },
        {
          "x": 0.3617,
          "y": 0.2536,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "last-supper",
      "title": "最後の晩餐",
      "artist": "レオナルド・ダ・ヴィンチ",
      "localUrl": "assets/paintings/last-supper.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Last_Supper_by_Leonardo_da_Vinci.jpg/960px-Last_Supper_by_Leonardo_da_Vinci.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "red",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.825,
          "y": 0.5495,
          "hue": "orange"
        },
        {
          "x": 0.465,
          "y": 0.6216,
          "hue": "red"
        },
        {
          "x": 0.605,
          "y": 0.6396,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "creation-of-adam",
      "title": "アダムの創造",
      "artist": "ミケランジェロ",
      "localUrl": "assets/paintings/creation-of-adam.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg/960px-Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange",
        "red"
      ],
      "pins": [
        {
          "x": 0.8167,
          "y": 0.1245,
          "hue": "yellow"
        },
        {
          "x": 0.5767,
          "y": 0.4542,
          "hue": "orange"
        },
        {
          "x": 0.9567,
          "y": 0.1465,
          "hue": "red"
        }
      ]
    },
    {
      "id": "birth-of-venus",
      "title": "ヴィーナスの誕生",
      "artist": "サンドロ・ボッティチェリ",
      "localUrl": "assets/paintings/birth-of-venus.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg/960px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow",
        "red"
      ],
      "pins": [
        {
          "x": 0.47,
          "y": 0.8594,
          "hue": "orange"
        },
        {
          "x": 0.61,
          "y": 0.4456,
          "hue": "yellow"
        },
        {
          "x": 0.73,
          "y": 0.2069,
          "hue": "red"
        }
      ]
    },
    {
      "id": "sunflowers",
      "title": "ひまわり",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/sunflowers.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Vincent_Willem_van_Gogh_127.jpg/960px-Vincent_Willem_van_Gogh_127.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow"
      ],
      "pins": [
        {
          "x": 0.1485,
          "y": 0.8289,
          "hue": "yellow"
        },
        {
          "x": 0.395,
          "y": 0.5444,
          "hue": "yellow"
        },
        {
          "x": 0.4846,
          "y": 0.7578,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "the-kiss",
      "title": "接吻",
      "artist": "グスタフ・クリムト",
      "localUrl": "assets/paintings/the-kiss.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/960px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow"
      ],
      "pins": [
        {
          "x": 0.6503,
          "y": 0.4711,
          "hue": "yellow"
        },
        {
          "x": 0.294,
          "y": 0.08,
          "hue": "yellow"
        },
        {
          "x": 0.8998,
          "y": 0.8622,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "water-lilies",
      "title": "睡蓮",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/water-lilies.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "blue",
        "orange"
      ],
      "pins": [
        {
          "x": 0.6263,
          "y": 0.9156,
          "hue": "yellow"
        },
        {
          "x": 0.2589,
          "y": 0.9156,
          "hue": "blue"
        },
        {
          "x": 0.4426,
          "y": 0.88,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "impression-sunrise",
      "title": "印象・日の出",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/impression-sunrise.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Claude_Monet%2C_Impression%2C_soleil_levant.jpg/960px-Claude_Monet%2C_Impression%2C_soleil_levant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "cyan",
        "orange"
      ],
      "pins": [
        {
          "x": 0.6159,
          "y": 0.3111,
          "hue": "red"
        },
        {
          "x": 0.2284,
          "y": 0.2933,
          "hue": "cyan"
        },
        {
          "x": 0.6851,
          "y": 0.1156,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "night-watch",
      "title": "夜警",
      "artist": "レンブラント・ファン・レイン",
      "localUrl": "assets/paintings/night-watch.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/960px-The_Night_Watch_-_HD.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.905,
          "y": 0.7067,
          "hue": "orange"
        },
        {
          "x": 0.1788,
          "y": 0.12,
          "hue": "yellow"
        },
        {
          "x": 0.6257,
          "y": 0.72,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "las-meninas",
      "title": "ラス・メニーナス",
      "artist": "ディエゴ・ベラスケス",
      "localUrl": "assets/paintings/las-meninas.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg/960px-Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.555,
          "y": 0.8289,
          "hue": "orange"
        },
        {
          "x": 0.3248,
          "y": 0.8289,
          "hue": "yellow"
        },
        {
          "x": 0.11,
          "y": 0.4289,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "school-of-athens",
      "title": "アテナイの学堂",
      "artist": "ラファエロ・サンティ",
      "localUrl": "assets/paintings/school-of-athens.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg/960px-%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow",
        "blue"
      ],
      "pins": [
        {
          "x": 0.6103,
          "y": 0.5867,
          "hue": "orange"
        },
        {
          "x": 0.3724,
          "y": 0.48,
          "hue": "yellow"
        },
        {
          "x": 0.5172,
          "y": 0.1467,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "la-grande-jatte",
      "title": "グランド・ジャット島の日曜日の午後",
      "artist": "ジョルジュ・スーラ",
      "localUrl": "assets/paintings/la-grande-jatte.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg/960px-A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.48,
          "y": 0.1604,
          "hue": "red"
        },
        {
          "x": 0.3733,
          "y": 0.5414,
          "hue": "yellow"
        },
        {
          "x": 0.64,
          "y": 0.401,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "liberty-leading",
      "title": "民衆を導く自由の女神",
      "artist": "ウジェーヌ・ドラクロワ",
      "localUrl": "assets/paintings/liberty-leading.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg/960px-Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "yellow",
        "orange"
      ],
      "pins": [
        {
          "x": 0.4207,
          "y": 0.1511,
          "hue": "red"
        },
        {
          "x": 0.549,
          "y": 0.3822,
          "hue": "yellow"
        },
        {
          "x": 0.1497,
          "y": 0.8444,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "cafe-terrace",
      "title": "夜のカフェテラス",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/cafe-terrace.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg/960px-Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "blue",
        "yellow",
        "orange"
      ],
      "pins": [
        {
          "x": 0.5679,
          "y": 0.1178,
          "hue": "blue"
        },
        {
          "x": 0.3241,
          "y": 0.3133,
          "hue": "yellow"
        },
        {
          "x": 0.3241,
          "y": 0.5444,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "milkmaid",
      "title": "牛乳を注ぐ女",
      "artist": "ヨハネス・フェルメール",
      "localUrl": "assets/paintings/milkmaid.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg/960px-Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "blue",
        "orange"
      ],
      "pins": [
        {
          "x": 0.4988,
          "y": 0.3244,
          "hue": "yellow"
        },
        {
          "x": 0.3641,
          "y": 0.7511,
          "hue": "blue"
        },
        {
          "x": 0.6933,
          "y": 0.3778,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "arnolfini-portrait",
      "title": "アルノルフィーニ夫妻像",
      "artist": "ヤン・ファン・エイク",
      "localUrl": "assets/paintings/arnolfini-portrait.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Van_Eyck_-_Arnolfini_Portrait.jpg/960px-Van_Eyck_-_Arnolfini_Portrait.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "green",
        "orange"
      ],
      "pins": [
        {
          "x": 0.9179,
          "y": 0.4578,
          "hue": "red"
        },
        {
          "x": 0.6444,
          "y": 0.4444,
          "hue": "green"
        },
        {
          "x": 0.152,
          "y": 0.3111,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "american-gothic",
      "title": "アメリカン・ゴシック",
      "artist": "グラント・ウッド",
      "localUrl": "assets/paintings/american-gothic.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg/960px-Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow",
        "green"
      ],
      "pins": [
        {
          "x": 0.6756,
          "y": 0.32,
          "hue": "orange"
        },
        {
          "x": 0.1769,
          "y": 0.2533,
          "hue": "yellow"
        },
        {
          "x": 0.8686,
          "y": 0.16,
          "hue": "green"
        }
      ]
    },
    {
      "id": "garden-of-earthly-delights",
      "title": "快楽の園",
      "artist": "ヒエロニムス・ボス",
      "localUrl": "assets/paintings/garden-of-earthly-delights.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg/960px-The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "yellow",
        "green"
      ],
      "pins": [
        {
          "x": 0.955,
          "y": 0.8534,
          "hue": "orange"
        },
        {
          "x": 0.065,
          "y": 0.8358,
          "hue": "yellow"
        },
        {
          "x": 0.625,
          "y": 0.8534,
          "hue": "green"
        }
      ]
    },
    {
      "id": "primavera",
      "title": "プリマヴェーラ（春）",
      "artist": "サンドロ・ボッティチェリ",
      "localUrl": "assets/paintings/primavera.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Botticelli-primavera.jpg/960px-Botticelli-primavera.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.5533,
          "y": 0.6142,
          "hue": "red"
        },
        {
          "x": 0.2933,
          "y": 0.4772,
          "hue": "orange"
        },
        {
          "x": 0.1833,
          "y": 0.6142,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "napoleon-crossing-alps",
      "title": "サン＝ベルナール峠を越えるボナパルト",
      "artist": "ジャック＝ルイ・ダヴィッド",
      "localUrl": "assets/paintings/napoleon-crossing-alps.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg/960px-Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.6349,
          "y": 0.32,
          "hue": "red"
        },
        {
          "x": 0.4286,
          "y": 0.5333,
          "hue": "orange"
        },
        {
          "x": 0.8571,
          "y": 0.8,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "the-gleaners",
      "title": "落穂拾い",
      "artist": "ジャン＝フランソワ・ミレー",
      "localUrl": "assets/paintings/the-gleaners.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg/960px-Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange"
      ],
      "pins": [
        {
          "x": 0.16,
          "y": 0.6281,
          "hue": "yellow"
        },
        {
          "x": 0.38,
          "y": 0.5078,
          "hue": "orange"
        },
        {
          "x": 0.52,
          "y": 0.3474,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "irises",
      "title": "アイリス",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/irises.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Irises-Vincent_van_Gogh.jpg/960px-Irises-Vincent_van_Gogh.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "blue",
        "orange",
        "green"
      ],
      "pins": [
        {
          "x": 0.4686,
          "y": 0.7733,
          "hue": "blue"
        },
        {
          "x": 0.3362,
          "y": 0.92,
          "hue": "orange"
        },
        {
          "x": 0.601,
          "y": 0.08,
          "hue": "green"
        }
      ]
    },
    {
      "id": "bedroom-in-arles",
      "title": "ファン・ゴッホの寝室",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/bedroom-in-arles.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange",
        "red"
      ],
      "pins": [
        {
          "x": 0.6667,
          "y": 0.4133,
          "hue": "yellow"
        },
        {
          "x": 0.8148,
          "y": 0.7067,
          "hue": "orange"
        },
        {
          "x": 0.5185,
          "y": 0.5067,
          "hue": "red"
        }
      ]
    },
    {
      "id": "japanese-footbridge",
      "title": "睡蓮の池・日本の橋（晩年作）",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/japanese-footbridge.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Monet_-_The_Japanese_Footbridge.jpg/960px-Claude_Monet_-_The_Japanese_Footbridge.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "yellow",
        "orange",
        "red"
      ],
      "pins": [
        {
          "x": 0.1919,
          "y": 0.24,
          "hue": "yellow"
        },
        {
          "x": 0.596,
          "y": 0.08,
          "hue": "orange"
        },
        {
          "x": 0.8081,
          "y": 0.1733,
          "hue": "red"
        }
      ]
    },
    {
      "id": "moulin-de-la-galette",
      "title": "ムーラン・ド・ラ・ギャレットの舞踏会",
      "artist": "ピエール＝オーギュスト・ルノワール",
      "localUrl": "assets/paintings/moulin-de-la-galette.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg/960px-Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "orange",
        "blue",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.75,
          "y": 0.7651,
          "hue": "orange"
        },
        {
          "x": 0.12,
          "y": 0.3758,
          "hue": "blue"
        },
        {
          "x": 0.13,
          "y": 0.8188,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "composition-red-blue-yellow",
      "title": "赤・青・黄のコンポジション",
      "artist": "ピート・モンドリアン",
      "localUrl": "assets/paintings/composition-red-blue-yellow.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/960px-Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "cyan",
        "blue"
      ],
      "pins": [
        {
          "x": 0.4189,
          "y": 0.2533,
          "hue": "red"
        },
        {
          "x": 0.2027,
          "y": 0.92,
          "hue": "cyan"
        },
        {
          "x": 0.0946,
          "y": 0.7867,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "the-swing",
      "title": "ぶらんこ",
      "artist": "ジャン＝オノレ・フラゴナール",
      "localUrl": "assets/paintings/the-swing.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Fragonard%2C_The_Swing.jpg/960px-Fragonard%2C_The_Swing.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "green",
        "red",
        "orange"
      ],
      "pins": [
        {
          "x": 0.3148,
          "y": 0.4111,
          "hue": "green"
        },
        {
          "x": 0.6156,
          "y": 0.6778,
          "hue": "red"
        },
        {
          "x": 0.3983,
          "y": 0.6378,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "tahitian-women",
      "title": "タヒチの女たち（浜辺にて）",
      "artist": "ポール・ゴーギャン",
      "localUrl": "assets/paintings/tahitian-women.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Paul_Gauguin_-_Deux_Tahitiennes.jpg/960px-Paul_Gauguin_-_Deux_Tahitiennes.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "blue"
      ],
      "pins": [
        {
          "x": 0.7356,
          "y": 0.7556,
          "hue": "cyan"
        },
        {
          "x": 0.1149,
          "y": 0.2489,
          "hue": "green"
        },
        {
          "x": 0.5115,
          "y": 0.7822,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "san-giorgio-dusk",
      "title": "サン＝ジョルジョ・マッジョーレの夕暮れ",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/san-giorgio-dusk.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Claude_Monet%2C_Saint-Georges_majeur_au_cr%C3%A9puscule.jpg/960px-Claude_Monet%2C_Saint-Georges_majeur_au_cr%C3%A9puscule.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "purple",
        "cyan",
        "green"
      ],
      "pins": [
        {
          "x": 0.1667,
          "y": 0.3615,
          "hue": "purple"
        },
        {
          "x": 0.8467,
          "y": 0.0798,
          "hue": "cyan"
        },
        {
          "x": 0.2767,
          "y": 0.108,
          "hue": "green"
        }
      ]
    },
    {
      "id": "mucha-dance",
      "title": "四芸術：ダンス",
      "artist": "アルフォンス・ミュシャ",
      "localUrl": "assets/paintings/mucha-dance.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Alfons_Mucha_-_1898_-_Dance.jpg/960px-Alfons_Mucha_-_1898_-_Dance.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.5776,
          "y": 0.3822,
          "hue": "red"
        },
        {
          "x": 0.361,
          "y": 0.1689,
          "hue": "orange"
        },
        {
          "x": 0.2094,
          "y": 0.4889,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "water-lily-pond-1899",
      "title": "睡蓮の池、緑のハーモニー（1899）",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/water-lily-pond-1899.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Claude_Monet%2C_The_Water-Lily_Pond_%28National_Gallery%2C_London%29.jpg/960px-Claude_Monet%2C_The_Water-Lily_Pond_%28National_Gallery%2C_London%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.4267,
          "y": 0.1467,
          "hue": "cyan"
        },
        {
          "x": 0.1681,
          "y": 0.4267,
          "hue": "green"
        },
        {
          "x": 0.75,
          "y": 0.08,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "poppy-field",
      "title": "ひなげし（コクリコ）",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/poppy-field.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Claude_Monet_-_Poppy_Field_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Poppy_Field_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.478,
          "y": 0.0933,
          "hue": "cyan"
        },
        {
          "x": 0.1119,
          "y": 0.6667,
          "hue": "orange"
        },
        {
          "x": 0.5797,
          "y": 0.5867,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "ophelia",
      "title": "オフィーリア",
      "artist": "ジョン・エヴァレット・ミレー",
      "localUrl": "assets/paintings/ophelia.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg/960px-John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "green",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.695,
          "y": 0.875,
          "hue": "green"
        },
        {
          "x": 0.265,
          "y": 0.6103,
          "hue": "orange"
        },
        {
          "x": 0.305,
          "y": 0.8015,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "the-dream",
      "title": "夢",
      "artist": "アンリ・ルソー",
      "localUrl": "assets/paintings/the-dream.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg/960px-Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "red",
        "orange"
      ],
      "pins": [
        {
          "x": 0.115,
          "y": 0.4181,
          "hue": "cyan"
        },
        {
          "x": 0.625,
          "y": 0.4914,
          "hue": "red"
        },
        {
          "x": 0.165,
          "y": 0.5941,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "van-gogh-self-portrait",
      "title": "自画像（1889年・オルセー美術館）",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/van-gogh-self-portrait.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Self-Portrait_%28Van_Gogh_September_1889%29.jpg/960px-Self-Portrait_%28Van_Gogh_September_1889%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "blue"
      ],
      "pins": [
        {
          "x": 0.8021,
          "y": 0.2133,
          "hue": "cyan"
        },
        {
          "x": 0.369,
          "y": 0.3867,
          "hue": "green"
        },
        {
          "x": 0.738,
          "y": 0.88,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "almond-blossom",
      "title": "アーモンドの花",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/almond-blossom.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "yellow",
        "green"
      ],
      "pins": [
        {
          "x": 0.8842,
          "y": 0.1067,
          "hue": "cyan"
        },
        {
          "x": 0.1895,
          "y": 0.8133,
          "hue": "yellow"
        },
        {
          "x": 0.8526,
          "y": 0.4267,
          "hue": "green"
        }
      ]
    },
    {
      "id": "starry-night-rhone",
      "title": "ローヌ川の星月夜",
      "artist": "フィンセント・ファン・ゴッホ",
      "localUrl": "assets/paintings/starry-night-rhone.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Starry_Night_Over_the_Rhone.jpg/960px-Starry_Night_Over_the_Rhone.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "blue"
      ],
      "pins": [
        {
          "x": 0.4441,
          "y": 0.36,
          "hue": "cyan"
        },
        {
          "x": 0.2478,
          "y": 0.28,
          "hue": "blue"
        },
        {
          "x": 0.8985,
          "y": 0.32,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "woman-with-parasol",
      "title": "日傘をさす女",
      "artist": "クロード・モネ",
      "localUrl": "assets/paintings/woman-with-parasol.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "blue"
      ],
      "pins": [
        {
          "x": 0.3785,
          "y": 0.5044,
          "hue": "cyan"
        },
        {
          "x": 0.9088,
          "y": 0.8378,
          "hue": "green"
        },
        {
          "x": 0.7265,
          "y": 0.1578,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "blue-dancers",
      "title": "青い踊り子たち",
      "artist": "エドガー・ドガ",
      "localUrl": "assets/paintings/blue-dancers.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Edgar_Degas_-_Blue_Dancers_%281898_Pushkin_Museum%29.jpg/960px-Edgar_Degas_-_Blue_Dancers_%281898_Pushkin_Museum%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "blue"
      ],
      "pins": [
        {
          "x": 0.8122,
          "y": 0.08,
          "hue": "cyan"
        },
        {
          "x": 0.2227,
          "y": 0.1067,
          "hue": "green"
        },
        {
          "x": 0.5371,
          "y": 0.76,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "grande-odalisque",
      "title": "グランド・オダリスク",
      "artist": "ジャン＝オーギュスト・ドミニク・アングル",
      "localUrl": "assets/paintings/grande-odalisque.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Jean_Auguste_Dominique_Ingres%2C_La_Grande_Odalisque%2C_1814.jpg/960px-Jean_Auguste_Dominique_Ingres%2C_La_Grande_Odalisque%2C_1814.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "blue"
      ],
      "pins": [
        {
          "x": 0.695,
          "y": 0.9072,
          "hue": "cyan"
        },
        {
          "x": 0.935,
          "y": 0.476,
          "hue": "green"
        },
        {
          "x": 0.695,
          "y": 0.1168,
          "hue": "blue"
        }
      ]
    },
    {
      "id": "blue-horse-i",
      "title": "青い馬 I",
      "artist": "フランツ・マルク",
      "localUrl": "assets/paintings/blue-horse-i.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Marc%2C_Franz_-_Blue_Horse_I_-_Google_Art_Project.jpg/960px-Marc%2C_Franz_-_Blue_Horse_I_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "purple",
        "cyan",
        "green"
      ],
      "pins": [
        {
          "x": 0.6855,
          "y": 0.58,
          "hue": "purple"
        },
        {
          "x": 0.8991,
          "y": 0.1667,
          "hue": "cyan"
        },
        {
          "x": 0.3294,
          "y": 0.8867,
          "hue": "green"
        }
      ]
    },
    {
      "id": "irene-cahen-danvers",
      "title": "イレーヌ・カーン・ダンヴェール嬢",
      "artist": "ピエール＝オーギュスト・ルノワール",
      "localUrl": "assets/paintings/irene-cahen-danvers.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_1880%2C_Portrait_of_Mademoiselle_Ir%C3%A8ne_Cahen_d%27Anvers%2C_Sammlung_E.G._B%C3%BChrle.jpg/960px-Pierre-Auguste_Renoir%2C_1880%2C_Portrait_of_Mademoiselle_Ir%C3%A8ne_Cahen_d%27Anvers%2C_Sammlung_E.G._B%C3%BChrle.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "red",
        "orange",
        "yellow"
      ],
      "pins": [
        {
          "x": 0.8342,
          "y": 0.72,
          "hue": "red"
        },
        {
          "x": 0.4652,
          "y": 0.2,
          "hue": "orange"
        },
        {
          "x": 0.5455,
          "y": 0.72,
          "hue": "yellow"
        }
      ]
    },
    {
      "id": "red-fuji",
      "title": "富嶽三十六景 凱風快晴（赤富士）",
      "artist": "葛飾北斎",
      "localUrl": "assets/paintings/red-fuji.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Hokusai-Red-Fuji.jpg/960px-Hokusai-Red-Fuji.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "blue",
        "red",
        "orange"
      ],
      "pins": [
        {
          "x": 0.8133,
          "y": 0.1531,
          "hue": "blue"
        },
        {
          "x": 0.5133,
          "y": 0.5679,
          "hue": "red"
        },
        {
          "x": 0.6833,
          "y": 0.8049,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "composition-viii",
      "title": "コンポジション VIII",
      "artist": "ワシリー・カンディンスキー",
      "localUrl": "assets/paintings/composition-viii.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Kandinsky_-_Composition_8%2C_July_1923.jpg/960px-Kandinsky_-_Composition_8%2C_July_1923.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "green",
        "red"
      ],
      "pins": [
        {
          "x": 0.8083,
          "y": 0.4233,
          "hue": "cyan"
        },
        {
          "x": 0.2783,
          "y": 0.5744,
          "hue": "green"
        },
        {
          "x": 0.2083,
          "y": 0.341,
          "hue": "red"
        }
      ]
    },
    {
      "id": "plum-estate-kameido",
      "title": "名所江戸百景 亀戸梅屋舗",
      "artist": "歌川広重",
      "localUrl": "assets/paintings/plum-estate-kameido.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Ando_Hiroshige_-_Plum_Garden%2C_Kameido_-_Google_Art_Project.jpg/960px-Ando_Hiroshige_-_Plum_Garden%2C_Kameido_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "green",
        "red",
        "orange"
      ],
      "pins": [
        {
          "x": 0.8632,
          "y": 0.9356,
          "hue": "green"
        },
        {
          "x": 0.4332,
          "y": 0.1356,
          "hue": "red"
        },
        {
          "x": 0.1987,
          "y": 0.3089,
          "hue": "orange"
        }
      ]
    },
    {
      "id": "sudden-shower-ohashi",
      "title": "名所江戸百景 大はしあたけの夕立",
      "artist": "歌川広重",
      "localUrl": "assets/paintings/sudden-shower-ohashi.jpg",
      "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg/960px-Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "hues": [
        "cyan",
        "blue",
        "red"
      ],
      "pins": [
        {
          "x": 0.8889,
          "y": 0.32,
          "hue": "cyan"
        },
        {
          "x": 0.202,
          "y": 0.1733,
          "hue": "blue"
        },
        {
          "x": 0.9091,
          "y": 0.12,
          "hue": "red"
        }
      ]
    }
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

  function findPaintingPin(imageData, w, h, drawRect, painting, preferredHue = null) {
    const { isValidPinColor, classifyHue } = window.FlagColorGame;
    const { drawX, drawY, drawW, drawH } = drawRect;

    const rawPins = (painting.pins || []).slice();
    for (let i = rawPins.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rawPins[i], rawPins[j]] = [rawPins[j], rawPins[i]];
    }

    let orderedPins = rawPins;
    if (preferredHue) {
      const matching = rawPins.filter((pin) => pin.hue === preferredHue);
      const others = rawPins.filter((pin) => pin.hue !== preferredHue);
      orderedPins = [...matching, ...others];
    }

    let fallbackPin = null;
    for (const pin of orderedPins) {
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
        const liveHue = classifyHue(avgRgb.r, avgRgb.g, avgRgb.b);
        const result = {
          x: px / w,
          y: py / h,
          px,
          py,
          rgb: avgRgb,
          hue: liveHue,
        };
        if (!preferredHue || liveHue === preferredHue) {
          return result;
        }
        if (!fallbackPin) {
          fallbackPin = result;
        }
      }
    }

    if (fallbackPin) {
      return fallbackPin;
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
          best = {
            x: px / w,
            y: py / h,
            px,
            py,
            rgb: avgRgb,
            chroma,
            hue: classifyHue(avgRgb.r, avgRgb.g, avgRgb.b),
          };
        }
      }
    }

    return best
      ? { x: best.x, y: best.y, px: best.px, py: best.py, rgb: best.rgb, hue: best.hue }
      : null;
  }

  window.FlagColorGame = window.FlagColorGame || {};
  window.FlagColorGame.PAINTINGS = PAINTINGS;
  window.FlagColorGame.loadPaintingImage = loadPaintingImage;
  window.FlagColorGame.getAverageRgb = getAverageRgb;
  window.FlagColorGame.findPaintingPin = findPaintingPin;
})();
