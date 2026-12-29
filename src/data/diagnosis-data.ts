import {
  AffiliateItem,
  AxisKey,
  MoralQuestionDef,
  PhaseKey,
  QuestionDef,
  ScenarioConfig,
  ScenarioKey,
} from "@/types/diagnosis";

export const PHASES: { key: PhaseKey; label: string; days: number }[] = [
  { key: "28h", label: "28時間後", days: 1 },
  { key: "28d", label: "28日後", days: 28 },
  { key: "28w", label: "28週後", days: 196 },
];

export const SCENARIOS: Record<ScenarioKey, ScenarioConfig> = {
  walking: {
    key: "walking",
    label: "歩くゾンビ",
    badge: "STD",
    description: "王道ルール。判断力・備蓄・移動手段が素直に効く基準モード。",
    axisWeights: { PHY: 1.0, MOB: 1.0, SUP: 1.0, TAC: 1.0 },
    phaseDecay: { "28h": 0.94, "28d": 0.72, "28w": 0.54 },
  },
  running: {
    key: "running",
    label: "走るゾンビ",
    badge: "SPRINT",
    description: "走力・体格（PHY）依存度を大幅引き上げ。28時間後の脱落率が跳ね上がる。",
    axisWeights: { PHY: 1.85, MOB: 1.25, SUP: 0.75, TAC: 0.9 },
    phaseDecay: { "28h": 0.58, "28d": 0.44, "28w": 0.3 },
  },
};

export const LITE_QUESTIONS: QuestionDef[] = [
  { id: "q1_body", kind: "lite", category: "フィジカル", prompt: "Q1. 身長と体重を入力してください", inputType: "body" },
  {
    id: "q2_run", kind: "lite", category: "フィジカル", prompt: "Q2. 現在の走力に一番近いものは？", inputType: "single",
    options: [
      { id: "none", label: "走れない", deltas: { PHY: 0 } },
      { id: "short", label: "1〜3kmならなんとか", deltas: { PHY: 8 } },
      { id: "10k", label: "10kmを完走できる", deltas: { PHY: 18 } },
      { id: "athlete", label: "レース常連・準アスリート級", deltas: { PHY: 25 } },
    ],
  },
  {
    id: "q3_strength", kind: "lite", category: "フィジカル", prompt: "Q3. 筋力・フィジカルの自信は？", inputType: "single",
    options: [
      { id: "low", label: "ほぼない", deltas: { PHY: 0 } },
      { id: "daily", label: "日常レベル", deltas: { PHY: 6 } },
      { id: "habit", label: "筋トレ・運動習慣あり", deltas: { PHY: 12 } },
      { id: "high", label: "かなり強い", deltas: { PHY: 15 } },
    ],
  },
  {
    id: "q4_license", kind: "lite", category: "機動力", prompt: "Q4. 運転できる免許・乗り物は？（複数選択可）", inputType: "multi",
    options: [
      { id: "at", label: "普通免許（AT）", deltas: { MOB: 10 } },
      { id: "mt", label: "普通免許（MT）", deltas: { MOB: 14 } },
      { id: "heavy", label: "中型・大型・牽引", deltas: { MOB: 18 } },
      { id: "moto", label: "二輪免許", deltas: { MOB: 12 } },
      { id: "none", label: "なし", deltas: { MOB: 0 } },
    ],
  },
  {
    id: "q5_shelter", kind: "lite", category: "判断", prompt: "Q5. 異変発生。塀の向こうで隣人の犬が激しく吠え始めた。最初の行動は？", inputType: "single",
    options: [
      { id: "home", label: "自宅の雨戸と玄関を施錠して籠城する", deltas: { TAC: 12, SUP: 6 } },
      { id: "check_street", label: "門扉の外に出て近所の様子を見に行く", deltas: { TAC: -5 } },
      { id: "backroad", label: "裏口・駐車場から人通りの少ない裏道へ退避する", deltas: { TAC: 20, MOB: 4 } },
      { id: "main_road", label: "荷物を積んで正面の車道へ一気に飛び出す", deltas: { TAC: -8, MOB: 4 } },
    ],
  },
  {
    id: "q6_food", kind: "lite", category: "備蓄", prompt: "Q6. 自宅に今すぐ使える食料・水の目安は？", inputType: "single",
    options: [
      { id: "zero", label: "ほぼない", deltas: { SUP: 0 } },
      { id: "2d", label: "1〜2日分", deltas: { SUP: 6 } },
      { id: "7d", label: "3〜7日分", deltas: { SUP: 14 } },
      { id: "14d_filter", label: "2週間以上＋浄水手段あり", deltas: { SUP: 20 } },
    ],
  },
  {
    id: "q7_skills", kind: "lite", category: "スキル", prompt: "Q7. 使えるサバイバル系スキル・資格は？（複数選択可）", inputType: "multi",
    options: [
      { id: "cook", label: "自炊・火起こし", deltas: { SUP: 6, TAC: 4 } },
      { id: "firstaid", label: "応急処置・医療知識", deltas: { TAC: 8, SUP: 4 } },
      { id: "outdoor", label: "登山・野営・車中泊", deltas: { TAC: 10, SUP: 6 } },
      { id: "hunting_license", label: "猟銃免許・射撃経験", deltas: { TAC: 11, SUP: 4 } },
      { id: "diy_craft", label: "工作・DIY・工具扱い", deltas: { TAC: 7, MOB: 3, SUP: 3 } },
      { id: "none", label: "特になし", deltas: { TAC: 0 } },
    ],
  },
  {
    id: "q8_door", kind: "lite", category: "判断", prompt: "Q8. 深夜、さっきまで吠えていた隣人の犬が急に黙り、直後に玄関ドアを叩く音が。どうする？", inputType: "single",
    options: [
      { id: "open", label: "すぐドアを開けて外を確認する", deltas: { TAC: -10 } },
      { id: "peep", label: "覗き穴やインターホン越しに様子を見る", deltas: { TAC: 8 } },
      { id: "hide", label: "照明を落とし、息を潜めて玄関から離れる", deltas: { TAC: 15 } },
    ],
  },
];

export const EXTENDED_QUESTIONS: QuestionDef[] = [
  {
    id: "e1_car", kind: "extended", category: "車種", prompt: "E1. 自宅駐車場にある／使える四輪車のタイプは？", inputType: "single",
    options: [
      { id: "none", label: "なし", deltas: { MOB: 0 } },
      { id: "kei", label: "軽自動車（すり抜け◎）", deltas: { MOB: 6, TAC: 2 } },
      { id: "sedan", label: "セダン（段差・冠水に注意）", deltas: { MOB: 4 } },
      { id: "suv", label: "SUV（悪路・車中泊◎）", deltas: { MOB: 10, SUP: 4 } },
      { id: "truck", label: "トラック（積載◎・略奪注意）", deltas: { MOB: 8, SUP: 6, TAC: -2 } },
    ],
  },
  {
    id: "e2_bike", kind: "extended", category: "バイク", prompt: "E2. バイクの所有・運用可否は？", inputType: "single",
    options: [
      { id: "none", label: "なし", deltas: { MOB: 0 } },
      { id: "scooter", label: "原付・スクーター", deltas: { MOB: 5 } },
      { id: "adv", label: "オフロード・アドベンチャー", deltas: { MOB: 10 } },
      { id: "onroad", label: "大型オンロード", deltas: { MOB: 7 } },
    ],
  },
  {
    id: "e3_bicycle", kind: "extended", category: "自転車", prompt: "E3. 自転車の所有・運用可否は？", inputType: "single",
    options: [
      { id: "none", label: "なし", deltas: { MOB: 0 } },
      { id: "mama", label: "シティサイクル（ママチャリ）", deltas: { MOB: 3 } },
      { id: "road_cross", label: "クロス・ロードバイク", deltas: { MOB: 6, PHY: 2 } },
      { id: "mtb", label: "MTB", deltas: { MOB: 8, PHY: 2 } },
      { id: "ebike", label: "電動アシスト", deltas: { MOB: 5 } },
    ],
  },
  {
    id: "e4_maint", kind: "extended", category: "車両整備", prompt: "E4. 車両のメンテナンス・冬装備は？", inputType: "single",
    options: [
      { id: "neglect", label: "放置気味", deltas: { MOB: -2 } },
      { id: "basic", label: "定期点検のみ", deltas: { MOB: 3 } },
      { id: "winter_gear", label: "悪路タイヤ・車載工具・電源あり", deltas: { MOB: 7, SUP: 4 } },
    ],
  },
  {
    id: "e5_power", kind: "extended", category: "電源・通信", prompt: "E5. 非常用電源・明かり・通信手段は？", inputType: "single",
    options: [
      { id: "none", label: "なし", deltas: { SUP: 0 } },
      { id: "mobab", label: "モバイルバッテリー程度", deltas: { SUP: 3 } },
      { id: "solar_po", label: "ポタ電・ソーラー・手回しラジオ", deltas: { SUP: 9, TAC: 2 } },
    ],
  },
  {
    id: "e6_sleep", kind: "extended", category: "防寒・睡眠", prompt: "E6. 寝袋・防寒着の備えは？", inputType: "single",
    options: [
      { id: "summer", label: "薄手・夏物中心", deltas: { SUP: -2 } },
      { id: "blanket", label: "毛布・街着レベル", deltas: { SUP: 2 } },
      { id: "shlaf", label: "3シーズン〜冬用シュラフ・レイヤリング", deltas: { SUP: 8, PHY: 2 } },
    ],
  },
  {
    id: "e7_med", kind: "extended", category: "衛生・浄水", prompt: "E7. 救急セット・常備薬・浄水手段は？", inputType: "single",
    options: [
      { id: "none", label: "ほぼなし", deltas: { SUP: 0 } },
      { id: "basic", label: "絆創膏・市販薬程度", deltas: { SUP: 2 } },
      { id: "full", label: "救急箱＋浄水器／消毒薬", deltas: { SUP: 8, TAC: 3 } },
    ],
  },
  {
    id: "e8_tools", kind: "extended", category: "工具・DIY", prompt: "E8. 刃物・工具・修理経験は？", inputType: "single",
    options: [
      { id: "none", label: "なし", deltas: { TAC: 0 } },
      { id: "cutter", label: "カッター・軍手程度", deltas: { TAC: 2, SUP: 2 } },
      { id: "pro", label: "マルチツール・ノコギリ・補修慣れ", deltas: { TAC: 7, SUP: 4 } },
    ],
  },
  {
    id: "e9_party", kind: "extended", category: "同行者", prompt: "E9. 発災時の同行者・連携体制は？", inputType: "single",
    options: [
      { id: "solo", label: "単独前提（身軽さ重視）", deltas: { MOB: 4, TAC: 2 } },
      { id: "pair", label: "家族・パートナーと連携", deltas: { SUP: 5, TAC: 5 } },
      { id: "group", label: "大人数グループ", deltas: { SUP: 4, MOB: -4, TAC: 2 } },
    ],
  },
  {
    id: "e10_mental", kind: "extended", category: "メンタル", prompt: "E10. ストレス・孤立への耐性は？", inputType: "single",
    options: [
      { id: "panic", label: "パニックになりやすい", deltas: { TAC: -6 } },
      { id: "normal", label: "普通", deltas: { TAC: 0 } },
      { id: "calm", label: "冷静・ルーティン維持できる", deltas: { TAC: 6, SUP: 3 } },
    ],
  },
  {
    id: "e11_geo", kind: "extended", category: "地理", prompt: "E11. 自宅周辺の逃げ道・裏道の土地勘は？", inputType: "single",
    options: [
      { id: "new", label: "引っ越したばかり", deltas: { MOB: -3 } },
      { id: "commute", label: "通勤・散歩圏内は把握", deltas: { MOB: 4 } },
      { id: "local_pro", label: "裏道・林道まで熟知", deltas: { MOB: 7, TAC: 4 } },
    ],
  },
];

export const MORAL_EXTREME_QUESTIONS: MoralQuestionDef[] = [
  {
    id: "d1_infected_family", kind: "moral", category: "倫理・家族", prompt: "D1. 自宅で共に過ごしていた家族・友人が感染したと分かった。いつ終わらせられる？", inputType: "single",
    options: [
      { id: "instant", label: "判明した瞬間に終わらせる", deltas: { TAC: 8 }, ruthlessDelta: 3 },
      { id: "symptoms", label: "症状が出始めたら終わらせる", deltas: { TAC: 4 }, ruthlessDelta: 1 },
      { id: "asked", label: "本人に頼まれないと無理", deltas: { TAC: -2 }, ruthlessDelta: -1 },
      { id: "never", label: "絶対にできない（逃げ道を探す）", deltas: { TAC: -8 }, ruthlessDelta: -3 },
    ],
  },
  {
    id: "d2_stranger_family", kind: "moral", category: "倫理・対人", prompt: "D2. 門扉の向こうで見知らぬ家族が食料を求めてきた（善人か不明）。どうする？", inputType: "single",
    options: [
      { id: "refuse", label: "黙って追い返す・無視する", deltas: { SUP: 5 }, ruthlessDelta: 2 },
      { id: "small", label: "少しだけ渡してすぐ離れる", deltas: { TAC: 4 }, ruthlessDelta: 0 },
      { id: "trade", label: "警戒しつつ交換条件を出す", deltas: { TAC: 6 }, ruthlessDelta: 1 },
      { id: "accept", label: "自宅に招き入れて助ける", deltas: { SUP: -6, TAC: -4 }, ruthlessDelta: -3 },
    ],
  },
  {
    id: "d3_barking_dog", kind: "moral", category: "倫理・隣犬", prompt: "D3. 塀の向こうで隣人の犬がよく吠え、ゾンビを引き寄せている。どうする？", inputType: "single",
    options: [
      { id: "close_window", label: "窓とカーテンを閉め切り、自宅から距離を取る", deltas: { TAC: 5 }, ruthlessDelta: 1 },
      { id: "muzzle_indoor", label: "室内に入れて口輪や毛布で音を遮断する", deltas: { SUP: -2, TAC: 4 }, ruthlessDelta: -1 },
      { id: "hard_choice", label: "群れを呼ぶ前に、心を鬼にして処分する", deltas: { TAC: 6 }, ruthlessDelta: 3 },
      { id: "warn_owner", label: "飼い主に声をかけ、一緒に車へ乗せる", deltas: { TAC: -6 }, ruthlessDelta: -2 },
    ],
  },
  {
    id: "d4_amputation", kind: "moral", category: "極限・切断", prompt: "D4. 手足を噛まれた。全身に回る前にどうする？", inputType: "single",
    options: [
      { id: "self_cut", label: "自分で即座に切断する", deltas: { TAC: 10, SUP: -6 }, ruthlessDelta: 2 },
      { id: "ask_cut", label: "仲間に頼んで切ってもらう", deltas: { TAC: 5, SUP: -4 }, ruthlessDelta: 0 },
      { id: "cannot", label: "切れない（最期の時間を過ごす）", deltas: { TAC: -6 }, ruthlessDelta: -2 },
      { id: "hide", label: "噛まれたことを隠して同行する", deltas: { TAC: -10 }, ruthlessDelta: 2 },
    ],
  },
  {
    id: "d5_barricade", kind: "moral", category: "極限・門扉", prompt: "D5. 自宅の門扉と駐車場の間で仲間が足を挟まれ、群れが迫っている。", inputType: "single",
    options: [
      { id: "unlatch", label: "門扉のかんぬきを下ろして自分だけ家へ戻る", deltas: { MOB: 5 }, ruthlessDelta: 3 },
      { id: "pull_out", label: "駐車場へ飛び出して引きずり出そうとする", deltas: { PHY: -6, TAC: -4 }, ruthlessDelta: -3 },
      { id: "lure_away", label: "塀の逆側から音を出して群れを引き離す", deltas: { TAC: 6 }, ruthlessDelta: 1 },
    ],
  },
  {
    id: "d6_child_suspect", kind: "moral", category: "極限・隔離", prompt: "D6. 子どもが感染しているかもしれない。検査手段はない。", inputType: "single",
    options: [
      { id: "quarantine", label: "別室に隔離して様子を見る", deltas: { TAC: 4 }, ruthlessDelta: -1 },
      { id: "expel", label: "自宅から切り離して外へ出す", deltas: { TAC: 2 }, ruthlessDelta: 3 },
      { id: "secret", label: "誰にも言わず自分が抱え込む", deltas: { SUP: -5, TAC: -5 }, ruthlessDelta: -2 },
    ],
  },
  {
    id: "d7_last_med", kind: "moral", category: "極限・配分", prompt: "D7. 自宅の救急箱に残った最後の鎮痛剤・抗生剤が1回分。誰に使う？", inputType: "single",
    options: [
      { id: "self", label: "自分に使う", deltas: { PHY: 6, SUP: 4 }, ruthlessDelta: 2 },
      { id: "ally", label: "重傷の同行者に譲る", deltas: { TAC: 4 }, ruthlessDelta: -3 },
      { id: "split", label: "2人で分けて気合で乗り切る", deltas: { PHY: -3, SUP: -3 }, ruthlessDelta: 0 },
    ],
  },
  {
    id: "d8_door_scream", kind: "moral", category: "極限・玄関", prompt: "D8. 自宅の玄関ドアを閉める直前、門扉の向こうから「助けて」と叫び声が。どうする？", inputType: "single",
    options: [
      { id: "close", label: "振り返らずに玄関を閉める", deltas: { TAC: 5 }, ruthlessDelta: 2 },
      { id: "pull", label: "駐車場へ出て引きずり込む", deltas: { PHY: -4, TAC: -4 }, ruthlessDelta: -2 },
      { id: "distract", label: "窓から物音で陽動してから閉める", deltas: { TAC: 9 }, ruthlessDelta: 0 },
    ],
  },
];

export const PHASE_TEMPLATES_HOME: Record<
  PhaseKey,
  {
    events: Record<ScenarioKey, string>;
    deathByScenarioAndAxis: Record<ScenarioKey, Record<AxisKey, string>>;
  }
> = {
  "28h": {
    events: {
      walking: "窓のカーテン越しに通りがざわつき始め、玄関と門扉の戸締まりが最初の分岐点になる。",
      running: "通りの向こうから全力疾走の足音が迫り、門扉を閉めるか駐車場から発進するかの数秒が勝負になる。",
    },
    deathByScenarioAndAxis: {
      walking: {
        PHY: "門扉から駐車場まで荷物を抱えて移動する間に息が上がり、塀越しに迫った群れを振り切れず終了。",
        MOB: "駐車場で車の切り返しにもたついた隙に門扉の外を塞がれ、発進できずタイムアップ。",
        SUP: "玄関の鍵を閉めただけで水も明かりも手元に足りず、停電した初日の夜に身動きが取れなくなる。",
        TAC: "窓の隙間から外を覗こうと明かりを点けた直後、玄関前へ群れを引き寄せて突破される。",
      },
      running: {
        PHY: "駐車場へ飛び出した初動20mで息が上がり、門扉を飛び越えた疾走群に一瞬で追いつかれて即終了。",
        MOB: "駐車場の車のドアを閉める3秒が間に合わず、塀際から駆けてきた個体に窓を割られて脱落。",
        SUP: "持ち出す荷物の取捨選択を誤って動きが鈍り、門扉前で高速追跡に追いつかれて退場。",
        TAC: "玄関を閉めるか外へ出るか迷った数秒が命取り。門扉を突き破った高速タックルを受けて終了。",
      },
    },
  },
  "28d": {
    events: {
      walking: "停電と断水が常態化。自宅の備蓄・非常用電源・衛生管理と移動手段の限界が同時に押し寄せる。",
      running: "外へ出られる時間が極端に限られ、水・電源・防寒・車両メンテの小さな不備が致命傷に変わる。",
    },
    deathByScenarioAndAxis: {
      walking: {
        PHY: "水タンクの運搬と冷え込みで体力を消耗し、発熱した夜に玄関の施錠確認を落として終了。",
        MOB: "駐車場の車・二輪がバッテリー上がりとパンクで不動になり、補給に出られず自宅ごと詰み。",
        SUP: "自宅の備蓄を早々に食べ尽くし、浄水なしの溜め水で体調を崩して動けなくなり敗北。",
        TAC: "窓の遮光と生活音の管理が甘く、調理の明かりと匂いで玄関前へ群れを呼び寄せて突破される。",
      },
      running: {
        PHY: "寒さと睡眠不足で基礎体力が底をつき、体調悪化のまま物資整理中に玄関側を破られる。",
        MOB: "駐車場の車両メンテ不足で燃料漏れと始動不良が重なり、移動手段を失って補給が途絶える。",
        SUP: "非常用電源と飲料水が同時に尽き、暗闇の室内で衛生状態が悪化して脱落。",
        TAC: "換気や明かりの漏れを見落とし、門扉の外から位置を特定されて侵入を許す。",
      },
    },
  },
  "28w": {
    events: {
      walking: "自宅の窓枠や門扉の傷みが目立ち、部品欠品と隣人・同行者との距離感が静かに限界へ近づく。",
      running: "長期の緊張と孤立でメンタルが摩耗。家の傷みや工具不足を放置した小さな綻びが命取りになる。",
    },
    deathByScenarioAndAxis: {
      walking: {
        PHY: "長引く栄養不足と疲労の蓄積で窓の補強作業が追いつかず、傷んだ建具から侵入を許して終了。",
        MOB: "交換部品と燃料の欠品で駐車場の移動手段が完全に止まり、孤立した自宅で物資が尽きる。",
        SUP: "常備薬と衛生用品が底をつき、小さな擦り傷や歯痛を放置したまま体調を崩して脱落。",
        TAC: "同行者や隣人との連絡ルールが崩れて保管場所が漏れ、翌朝には門扉を開け放たれて詰み。",
      },
      running: {
        PHY: "慢性的な睡眠不足と体力低下で判断が鈍り、傷んだ雨戸の補修を先送りした夜に陥落。",
        MOB: "工具と補修部品の欠品で門扉と車両の維持ができず、孤立したまま補給網から脱落。",
        SUP: "長期の衛生悪化と栄養偏りで免疫が落ち、室内で寝込んだまま防備を維持できず終了。",
        TAC: "孤立と疑心暗鬼で周囲との連携が破綻し、見張りの穴を突かれて玄関から崩される。",
      },
    },
  },
};

export const AFFILIATE_CATALOG: AffiliateItem[] = [
  { id: "phy-gear", kind: "gear", axis: "PHY", phase: "28h", title: "グリップ力重視のトレイル・ランニングシューズ", searchQuery: "トレイルランニング シューズ メンズ", pitch: "自宅の駐車場や濡れたアスファルトも滑らず逃げ切るための足回り。", jokeBonusDays: 6 },
  { id: "phy-media", kind: "media", axis: "PHY", phase: "28h", title: "『28日後...』Blu-ray / DVD", searchQuery: "28日後 DVD Blu-ray", pitch: "走る恐怖を予習して、初動の心拍数を上げておく教則枠。", jokeBonusDays: 2 },
  { id: "mob-gear", kind: "gear", axis: "MOB", phase: "28d", title: "パンク修理キット＆携帯ポンプセット", searchQuery: "自転車 パンク修理キット 携帯ポンプ", pitch: "駐車場の二輪を止めないための応急メンテナンス保険。", jokeBonusDays: 9 },
  { id: "mob-media", kind: "media", axis: "MOB", phase: "28d", title: "道路地図・地形図の読み方ガイド", searchQuery: "地形図 読み方 登山 地図", pitch: "通信が死んだあとに自宅の裏道へ抜けるための基礎体力。", jokeBonusDays: 5 },
  { id: "sup-gear", kind: "gear", axis: "SUP", phase: "28d", title: "携帯用浄水器（ストロー・スクイズ型）", searchQuery: "携帯浄水器 アウトドア", pitch: "28日目の「水どうする問題」を黙らせる最優先ギア。", jokeBonusDays: 14 },
  { id: "sup-media", kind: "media", axis: "SUP", phase: "28w", title: "サバイバル・ブッシュクラフト入門書", searchQuery: "ブッシュクラフト 入門 本", pitch: "火起こし・遮蔽・衛生を自宅籠城でも活かせる一冊。", jokeBonusDays: 10 },
  { id: "tac-gear", kind: "gear", axis: "TAC", phase: "28w", title: "マルチツール＆LEDヘッドライト", searchQuery: "マルチツール LED ヘッドライト", pitch: "暗闇の玄関確認と窓・門扉の簡易補修をまとめてカバー。", jokeBonusDays: 11 },
  { id: "tac-media", kind: "media", axis: "TAC", phase: "28w", title: "ディストピア・群像劇の傑作小説／映像BOX", searchQuery: "ディストピア 小説 名作", pitch: "ゾンビより怖い「人間の判断ミスと裏切り」を予習する枠。", jokeBonusDays: 4 },
];

export function buildAmazonUrl(searchQuery: string): string {
  const tag = process.env.NEXT_PUBLIC_AMAZON_ASSOC_TAG?.trim();
  const params = new URLSearchParams({ k: searchQuery });
  if (tag) params.set("tag", tag);
  return `https://www.amazon.co.jp/s?${params.toString()}`;
}
