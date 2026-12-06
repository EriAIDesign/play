import { onLang, t, tf, tr, trHtml } from './i18n.js';

const START_SCORE = 28;

const btn = (id, cls, aria, inner) =>
  `<button class="cx ${cls}" type="button" data-issue="${id}" aria-label="${aria}">${inner}</button>`;
const decoy = (cls, inner) => `<button class="cx ${cls}" type="button">${inner}</button>`;
const title = (id, aria, text, sub) => btn(id, 'cx-title', aria, `<span class="cx-title__text">${text}</span><span class="cx-title__sub">${sub}</span>`);
const field = (id, aria, { label, ph, typed, error, shift = false }) => btn(
  id,
  `cx-field ${error ? 'cx-field--error' : 'cx-field--ph'}${shift ? ' cx-field--shift' : ''}`,
  aria,
  `<span class="cx-label">${label}</span><span class="cx-input">${ph ? `<span class="cx-ph">${ph}</span>` : ''}<span class="cx-typed">${typed || ''}</span></span>${error ? `<span class="cx-error"><span aria-hidden="true">⚠︎</span> ${error}</span>` : ''}`,
);
const actions = (id, aria, { weak, loud, primary, later = '', pin = false }) => btn(
  id,
  `cx-actions${pin ? ' cx-actions--pin' : ''}`,
  aria,
  `<span class="cx-btn cx-btn--ok">${weak}</span><span class="cx-btn cx-btn--cancel">${loud}</span><span class="cx-btn cx-btn--primary">${primary}</span><span class="cx-btn cx-btn--later">${later}</span>`,
);
const banner = (id, aria, { big, slim, place = '' }) => btn(
  id,
  `cx-banner${place ? ` cx-banner--${place}` : ''}`,
  aria,
  `<span class="cx-banner__big">${big}</span><span class="cx-banner__x" aria-hidden="true">×</span><span class="cx-banner__slim">${slim}</span>`,
);
const swap = (id, cls, aria, bad, good) => btn(
  id,
  cls,
  aria,
  `<span class="cx-when-bad">${bad}</span><span class="cx-when-good">${good}</span>`,
);
const days = (n) => Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join('');

const CASES = [
  {
    id: 'signup',
    jaName: '登録画面',
    issues: [
      { id: 'banner', problem: '割り込みバナーが入力欄を隠している', fix: '閉じるボタンに頼らず、入力の邪魔をしない位置に小さく置く' },
      { id: 'contrast', problem: '見出しが薄くて読めない（コントラスト比 約1.6:1）', fix: '文字と背景のコントラストを4.5:1以上に' },
      { id: 'label', problem: 'プレースホルダーだけで、入力中に何の欄か分からない', fix: 'ラベルは欄の外に常に表示する' },
      { id: 'error', problem: '赤い枠だけで、何がダメなのか分からない', fix: '色だけに頼らず、アイコンと言葉で直し方まで伝える' },
      { id: 'target', problem: 'チェックボックスが小さすぎて押せない（約10px）', fix: 'タップ領域は44×44pt以上。文字ごと押せるように' },
      { id: 'priority', problem: 'ボタンの強さが逆。「OK」「キャンセル」も曖昧', fix: '主な行動を1つだけ強く、動詞のラベルで「登録する」' },
    ],
    mount() {
      return [
        decoy('cx-logo', '<span class="cx-logo__mark" aria-hidden="true">✿</span> Tsumiki'),
        title('contrast', '見出しを診る', 'アカウント作成', '30秒で完了します'),
        field('label', 'ニックネーム欄を診る', { label: 'ニックネーム', ph: 'ニックネーム', typed: 'まき' }),
        field('error', 'パスワード欄を診る', { label: 'パスワード', typed: '•••••', error: '8文字以上で入力してください', shift: true }),
        btn('target', 'cx-check', '同意チェックを診る', '<span class="cx-check__box" aria-hidden="true"></span><span class="cx-check__text">利用規約に同意します</span>'),
        actions('priority', 'ボタンを診る', { weak: 'OK', loud: 'キャンセル', primary: '登録する', later: 'あとで', pin: true }),
        banner('banner', 'クーポンのバナーを診る', { big: '🎉 今だけ！<br>アプリ限定クーポン', slim: '🎉 クーポンは登録後に届きます' }),
      ].join('');
    },
  },
  {
    id: 'checkout',
    jaName: 'お会計',
    issues: [
      { id: 'banner', problem: '「送料無料」の帯が、合計金額の上にかぶさっている', fix: '金額は隠さず、帯は合計の下に小さく置く' },
      { id: 'contrast', problem: '「お支払い」が薄くて、何の画面かすぐ分からない', fix: '見出しは太く濃く。合計より先に目に入るように' },
      { id: 'qty', problem: '個数の＋と−が小さく、隣の商品と押し間違える', fix: 'ステッパーは44pt四方。今の個数を数字で大きく' },
      { id: 'fee', problem: '送料が「別途」だけで、いくら払うかこの画面で出ない', fix: '送料込みの支払総額を、ボタンの直前に出す' },
      { id: 'remove', problem: '「削除」が薄い小さな文字で、カートに残ったまま', fix: '商品ごとに「削除」と書き、誤って押しにくい位置に' },
      { id: 'priority', problem: '大きいボタンが「戻る」で、「支払う」が小さい', fix: '支払うを1つだけ強く。「戻る」は静かな文字に' },
    ],
    mount() {
      return [
        decoy('cx-logo', '<span class="cx-logo__mark" aria-hidden="true">✿</span> Tsumiki店'),
        title('contrast', '見出しを診る', 'お支払い', 'カート 1点'),
        '<div class="cx-static">麻のトート</div>',
        swap('qty', 'cx-stepper', '個数のボタンを診る', '<i>−</i><b>2</b><i>+</i>', '2個'),
        swap('remove', 'cx-mini', '削除を診る', '削除', 'この商品を削除'),
        swap('fee', 'cx-fee', '合計金額を診る', '<b>¥1,280</b><small>送料別途</small>', '支払総額 ¥1,780（送料 ¥500）'),
        actions('priority', 'ボタンを診る', { weak: '支払う', loud: '戻る', primary: '¥1,780 を支払う', later: 'カートに戻る' }),
        banner('banner', '送料の帯を診る', { big: '送料無料まであと¥2,720', slim: '送料 ¥500 · 合計の下に表示' }),
      ].join('');
    },
  },
  {
    id: 'settings',
    jaName: '設定',
    issues: [
      { id: 'contrast', problem: '「設定」が背景に溶けて、画面の名前が読めない', fix: 'タイトルは濃い黒。今どの画面かは常に見えるように' },
      { id: 'toggle', problem: 'スイッチが極小で、オンとオフが色の違いだけ', fix: 'スイッチは指で押せる大きさ。状態は色と言葉の両方で' },
      { id: 'jargon', problem: '「プッシュを最適化」など、何が変わるか書いていない', fix: '項目はふつうの言葉で。オフにしたときの結果も一行で' },
      { id: 'danger', problem: 'アカウント削除が、通知の設定と並んで同じ見た目', fix: '消す操作は離して置く。赤い文字と、実行前の確認に' },
      { id: 'banner', problem: '「おすすめ設定に戻す」がスイッチの列を隠している', fix: '案内は設定そのものを遮らない。閉じなくても操作できる位置に' },
    ],
    mount() {
      return [
        title('contrast', '見出しを診る', '設定', 'アカウント'),
        swap('toggle', 'cx-row', 'スイッチを診る', '<span>通知</span><span class="cx-switch" aria-hidden="true"></span>', '<span>通知</span><span class="cx-switch cx-switch--lg">オフ</span>'),
        swap('jargon', 'cx-row', '項目の文言を診る', '<span>プッシュを最適化</span>', '<span>新着だけ知らせる。オフにすると沈黙します</span>'),
        swap('danger', 'cx-row cx-row--danger', '削除の項目を診る', '<span>アカウント削除</span>', '<span>アカウントを削除…</span>'),
        banner('banner', 'おすすめ設定の案内を診る', { big: 'おすすめ設定に戻す', slim: '案内はスイッチの下へ', place: 'high' }),
      ].join('');
    },
  },
  {
    id: 'permission',
    jaName: '通知の許可',
    issues: [
      { id: 'timing', problem: 'アプリを開いた直後に、通知のお願いが画面を覆っている', fix: '許可は、予約の直前など必要な場面で聞く' },
      { id: 'contrast', problem: 'ダイアログの見出しが薄く、何を聞かれているか読めない', fix: '見出しは「通知を送ってよいか」とはっきり濃く' },
      { id: 'why', problem: '理由がなく、注意書きだけが長く並んでいる', fix: '何の通知が、いつ届くかを一文で先に書く' },
      { id: 'priority', problem: '「許可しない」がオレンジで大きく、「許可する」が小さい', fix: 'どちらも同じ強さで並べ、押し間違えを防ぐ' },
      { id: 'check', problem: '「お得情報も受け取る」が最初からオンで、印も極小', fix: 'おまけの受信はオフから。何が届くかを分けて書く' },
      { id: 'dismiss', problem: '閉じる×が小さく、断り方が見つからない', fix: '閉じるは44pt。×だけでなく「今はしない」と書く' },
    ],
    mount() {
      return [
        banner('timing', '通知の割り込みを診る', { big: '今すぐ通知をオンに', slim: '予約の直前に、閉じられる形で聞く', place: 'inline' }),
        title('contrast', '見出しを診る', 'お知らせ', '重要なお願いです'),
        swap('why', 'cx-fee', '説明文を診る', '本機能の利用には各種通知、関連情報、将来の機能追加に関するご案内への同意が必要となる場合があります。', '予約の1時間前に、この端末へ一度だけ知らせます'),
        btn('check', 'cx-check', 'おまけの同意を診る', '<span class="cx-check__box" aria-hidden="true"></span><span class="cx-check__text">お得情報も受け取る</span>'),
        actions('priority', 'ボタンを診る', { weak: '許可する', loud: '許可しない', primary: '予約の通知だけ許可', later: '今はしない', pin: true }),
        swap('dismiss', 'cx-mini', '閉じるを診る', '×', '今はしない'),
      ].join('');
    },
  },
  {
    id: 'search',
    jaName: '検索結果',
    issues: [
      { id: 'label', problem: '検索中に文字が消え、何を探していたか欄を見ても分からない', fix: 'ラベルは欄の外に残す。検索語も結果の上に残す' },
      { id: 'ad', problem: '広告が検索結果と同じカードで、「広告」と書いていない', fix: '広告は見た目を分け、「広告」と先に読める位置に' },
      { id: 'banner', problem: 'クーポンの帯が、1件目の商品名を隠している', fix: '帯は結果に重ねない。閉じなくても読める位置に' },
      { id: 'filter', problem: '絞り込みのチップが小さく、今どれが選ばれているか不明', fix: '選ばれている条件は濃く、押せる高さを44ptに' },
      { id: 'contrast', problem: '件数の文字が薄く、0件なのか見落としやすい', fix: '件数は濃く出す。0件なら、条件を減らす一手も添える' },
      { id: 'priority', problem: '並び替えボタンが「OK」で、何をするボタンか不明', fix: '「安い順」のように、押したあとの結果が分かる名前に' },
    ],
    mount() {
      return [
        title('contrast', '件数の表示を診る', '検索', '0件かもしれません'),
        field('label', '検索欄を診る', { label: '検索語', ph: '検索', typed: 'トート' }),
        swap('filter', 'cx-chips', '絞り込みを診る', '<span class="cx-chip">すべて</span><span class="cx-chip">安い</span><span class="cx-chip">近い</span>', '安い順 · 選択中'),
        swap('ad', 'cx-result', '広告の見た目を診る', '<span class="cx-result__k">おすすめ</span>麻のトート ¥2,800', '<span><span class="cx-result__ad">広告</span>麻のトート · 宣伝です</span>'),
        '<div class="cx-static">生成りトート ¥3,200</div>',
        actions('priority', '並び替えを診る', { weak: 'OK', loud: '決定', primary: '安い順に並べる', later: 'おすすめ順', pin: true }),
        banner('banner', 'クーポンの帯を診る', { big: '🎉 検索した人限定クーポン', slim: 'クーポンは結果の下に', place: 'high' }),
      ].join('');
    },
  },
  {
    id: 'booking',
    jaName: '予約',
    issues: [
      { id: 'banner', problem: '「空きわずか」が日付の上に乗り、選べる日が見えない', fix: '残数は日付のマスの中に小さく。日付そのものは隠さない' },
      { id: 'target', problem: '日付のマスが約12pxで、隣の日を押してしまう', fix: '日付は44pt四方。曜日も一緒に読めるように' },
      { id: 'contrast', problem: '選んだ日の色が背景と近く、選ばれたか分からない', fix: '選択中は塗りと太字。選ぶ前の日とも差を付ける' },
      { id: 'past', problem: '過ぎた時間が赤い枠だけで、なぜ押せないか書いていない', fix: '「終了」と書き、押せないことを色以外でも伝える' },
      { id: 'meta', problem: '所要時間がなく、14:00が30分なのか2時間なのか不明', fix: '日付・開始・分数を、ボタンの上にまとめて出す' },
      { id: 'priority', problem: '「キャンセル」が大きく、「予約する」が小さい灰色', fix: '予約するを1つだけ強く。キャンセルは戻る文字に' },
    ],
    mount() {
      return [
        title('contrast', '選択中の日を診る', '12', '選択中？'),
        swap('target', 'cx-cal', '日付の大きさを診る', `<span class="cx-cal__grid">${days(21)}</span>`, '12月12日（土）'),
        swap('past', 'cx-times', '過ぎた時間を診る', '<i>9:00</i><i class="is-red">11:00</i><i>14:00</i>', '11:00は終了しています'),
        swap('meta', 'cx-fee', '所要時間を診る', '14:00', '12月12日 14:00から60分'),
        actions('priority', 'ボタンを診る', { weak: '予約', loud: 'キャンセル', primary: 'この時間で予約する', later: '日時を選び直す', pin: true }),
        banner('banner', '空きわずかの帯を診る', { big: '空きわずか！', slim: '残り2 · 日付のマスの中へ', place: 'high' }),
      ].join('');
    },
  },
  {
    id: 'wall',
    jaName: 'クッキーと有料壁',
    issues: [
      { id: 'paywall', problem: '記事の途中に登録の壁が乗り、本文が読めない', fix: '続きの前に、何が無料でどこから有料かを先に示す' },
      { id: 'cookie', problem: 'クッキーの帯が画面下の操作をすべて隠している', fix: '帯は内容を隠さない高さに。スクロールしても本文が読めるように' },
      { id: 'choice', problem: '「すべて同意」だけが大きく、拒否が端の小さな文字', fix: '同意と拒否は同じ大きさ。どちらも動詞で書く' },
      { id: 'price', problem: '料金が壁の中になく、「登録」のあとで初めて分かる', fix: '月額を、登録ボタンのすぐ上に数字で出す' },
      { id: 'contrast', problem: '記事の見出しが薄く、壁の宣伝のほうがよく読める', fix: '本文の見出しを濃く。宣伝は本文より強くしない' },
      { id: 'dismiss', problem: '壁を閉じる×が小さく、無料の範囲に戻れない', fix: '閉じるは44pt。「無料の範囲で読む」を文字でも置く' },
    ],
    mount() {
      return [
        title('contrast', '記事の見出しを診る', '日曜の道具', '読みもの'),
        '<p class="cx-copy">麻紐の結び方を、写真の順番どおりに書いています。続きはすぐ下です。</p>',
        `<div class="cx-float cx-float--mid">${[
          swap('paywall', 'cx-fee', '有料の壁を診る', '続きを読むには登録', 'ここから先が有料です'),
          swap('price', 'cx-fee', '料金の表示を診る', '登録してはじめる', '月額 ¥480 · いつでも解約'),
          swap('dismiss', 'cx-mini', '閉じるを診る', '×', '無料の範囲で読む'),
        ].join('')}</div>`,
        `<div class="cx-float cx-float--low">${[
          swap('cookie', 'cx-fee', 'クッキーの帯を診る', 'クッキーを使用します。詳細はこちら。', '必要なものだけ。本文はそのまま読めます'),
          actions('choice', '同意ボタンを診る', { weak: '拒否', loud: 'すべて同意', primary: '必要なものだけ', later: 'すべて拒否' }),
        ].join('')}</div>`,
      ].join('');
    },
  },
  {
    id: 'onboard',
    jaName: '初回案内',
    issues: [
      { id: 'contrast', problem: '説明が薄い灰色で、イラストのほうが先に目に入る', fix: '一文は濃く短く。イラストは文章の邪魔をしない' },
      { id: 'skip', problem: '「スキップ」が右上の極小文字で、ほぼ見えない', fix: 'スキップは押せる大きさで、初回から常に同じ位置に' },
      { id: 'progress', problem: '点が4pxだけで、全何枚中の何枚目か分からない', fix: '「2 / 4」と数字でも示す。今の位置が触って分かる大きさに' },
      { id: 'priority', problem: '価値が分かる前に「購入する」が一番大きい', fix: '最初の画面は「次へ」。購入は、中身を見てから' },
      { id: 'label', problem: 'この先に何が起きるか、アプリの名前すら出ていない', fix: '最初に「何ができるか」を一文。ボタンは次の動作を書く' },
    ],
    mount() {
      return [
        swap('skip', 'cx-skip', 'スキップを診る', 'スキップ', 'スキップ'),
        btn('contrast', 'cx-slide', '説明文を診る', '<span class="cx-slide__art" aria-hidden="true"></span><span class="cx-title__text">はじめる</span><span class="cx-title__sub">スワイプしてね</span>'),
        swap('label', 'cx-fee', '導入文を診る', 'つぎへ', 'Tsumiki · 困ったことを、道具にします'),
        swap('progress', 'cx-dots', 'ページ位置を診る', '<i></i><i></i><i></i><i></i>', '2 / 4'),
        actions('priority', 'ボタンを診る', { weak: '次へ', loud: '購入する', primary: '次へ', later: 'スキップ', pin: true }),
      ].join('');
    },
  },
  {
    id: 'error',
    jaName: 'エラーページ',
    issues: [
      { id: 'vague', problem: '「問題が発生しました」だけで、何が失敗したか分からない', fix: '何をしようとして、何が起きたかをふつうの言葉で' },
      { id: 'code', problem: '英語のコードだけが小さく、直す手がかりにならない', fix: 'コードは控えに回し、まず日本語で次の行動を書く' },
      { id: 'priority', problem: '「ホームへ」が大きく、入れた内容に戻れそうにない', fix: '「もう一度試す」を強く。離れるボタンは弱くする' },
      { id: 'recover', problem: '待っていれば直るのか、入力が悪いのか、書いていない', fix: '自分で直せるならその手順。無理なら連絡先を同じ画面に' },
      { id: 'contact', problem: '「お問い合わせ」が小さく、助けを呼ぶ場所が分かりにくい', fix: '問い合わせはボタンの大きさで。何を伝えればよいかも添える' },
      { id: 'banner', problem: '失敗した画面にクーポンがかぶさり、状況が読めない', fix: 'エラー中は宣伝を出さない。復旧の操作をいちばん上に' },
    ],
    mount() {
      return [
        title('vague', 'エラー文言を診る', '問題が発生しました', 'sorry'),
        swap('code', 'cx-code', 'エラーコードを診る', 'ERR_UNKNOWN_9F', '保存に失敗しました。入力は残っています'),
        swap('recover', 'cx-fee', '次の行動を診る', '時間をおいて再度お試しください', 'もう一度送信する。ダメなら問い合わせへ'),
        swap('contact', 'cx-mini', '問い合わせを診る', 'お問い合わせ', '問い合わせる（今の画面のまま）'),
        actions('priority', 'ボタンを診る', { weak: '再試行', loud: 'ホームへ', primary: 'もう一度試す', later: 'ホームへ戻る' }),
        banner('banner', 'クーポンの帯を診る', { big: '🎉 今なら送料無料', slim: 'エラー中は宣伝を出さない', place: 'high' }),
      ].join('');
    },
  },
  {
    id: 'chat',
    jaName: 'チャット',
    issues: [
      { id: 'overlap', problem: 'チャットの窓が、入力しようとしていた欄にかぶさっている', fix: '窓は画面の端に小さくすぼめ、作業中の欄は隠さない' },
      { id: 'bot', problem: '人の名前で話しているが、自動応答だとどこにも書いていない', fix: '最初の一文で自動応答だと名乗る。人に代わる条件も書く' },
      { id: 'label', problem: '入力欄が「メッセージ」の薄い文字だけで、送信先が不明', fix: '欄の外に「サポートへのメッセージ」と残す' },
      { id: 'priority', problem: '送るボタンが「OK」で、送ったのか閉じたのか分からない', fix: 'ボタンは「送る」。送ったあとは自分の発言として残す' },
      { id: 'dismiss', problem: '閉じるが小さく、窓を消すと会話も消えるのか不安', fix: '閉じるは44pt。「会話は残ります」と短く添える' },
    ],
    mount() {
      return [
        swap('bot', 'cx-fee', '話し手の表示を診る', '美咲です。ご用件をどうぞ', '自動応答です。人に代わるときはそう書きます'),
        field('label', '入力欄を診る', { label: 'サポートへのメッセージ', ph: 'メッセージ', typed: '届きません' }),
        actions('priority', '送信ボタンを診る', { weak: 'OK', loud: 'キャンセル', primary: '送る', later: '下書きのまま閉じる', pin: true }),
        swap('dismiss', 'cx-mini', '閉じるを診る', '×', '閉じる · 会話は残ります'),
        banner('overlap', 'チャットの窓を診る', { big: '美咲です<br>今なら初月無料', slim: '窓はすぼめて、入力欄は隠さない', place: 'chat' }),
      ].join('');
    },
  },
  {
    id: 'delivery',
    jaName: '配送',
    issues: [
      { id: 'contrast', problem: '「配送状況」が薄く、今どこにあるのか見出しで分からない', fix: '見出しは濃く。「配達中」など今の状態をいちばん大きく' },
      { id: 'where', problem: 'ステップが全部同じ灰色で、今どの段階か追えない', fix: '完了・今・これからを、色だけでなく言葉で分ける' },
      { id: 'banner', problem: '関連商品の広告が、伝票番号と到着予定を隠している', fix: '広告は追跡の外へ。番号と予定は常に見える位置に' },
      { id: 'when', problem: '「近日中」だけで、どの日のどの時間帯か書いていない', fix: '日付と時間帯を出す。遅れるときは遅れると書く' },
      { id: 'target', problem: '「受け取り場所を変更」が小さく、配達前に間に合わない', fix: '変更は状態のすぐ下に、押せるボタンで' },
      { id: 'priority', problem: '「評価する」が大きく、まだ届いていないのに星が主役', fix: '評価は届いたあと。今は変更と問い合わせを先に' },
    ],
    mount() {
      return [
        title('contrast', '見出しを診る', '配送状況', '近日中'),
        swap('where', 'cx-steps', '配送ステップを診る', '<span class="cx-steps__bad">受付 · 発送 · 配達 · 完了</span>', '<span class="cx-steps__good">今は配達中</span>'),
        swap('when', 'cx-fee', '到着予定を診る', '近日中にお届け', '今日 18:00–20:00 · 遅れはありません'),
        swap('target', 'cx-mini', '受け取り変更を診る', '受け取り場所を変更', '受け取り場所を変更'),
        '<div class="cx-static">伝票 103-224</div>',
        actions('priority', 'ボタンを診る', { weak: '変更', loud: '評価する', primary: '受け取りを変更', later: '届いてから評価' }),
        banner('banner', '広告を診る', { big: '関連商品を見る', slim: '広告は追跡の外へ' }),
      ].join('');
    },
  },
  {
    id: 'password',
    jaName: 'パスワード再設定',
    issues: [
      { id: 'contrast', problem: '「再設定」が薄く、ログイン画面と見分けがつかない', fix: '見出しは濃く、「メールで再設定する」と目的を書く' },
      { id: 'label', problem: 'メール欄がプレースホルダーだけで、入力すると項目名が消える', fix: 'ラベルは欄の上に固定。入力例に頼らない' },
      { id: 'error', problem: '赤い枠だけで、届かない理由が分からない', fix: '「@より後ろを確認」のように、直し方を枠の下に' },
      { id: 'eye', problem: 'パスワードを表示する印が小さすぎて見つけられない', fix: '切り替えは言葉で「表示」。44ptの押せる領域に' },
      { id: 'banner', problem: 'セキュリティ商品の広告が、送信ボタンにかぶさっている', fix: '再設定が終わるまで広告は出さない' },
      { id: 'priority', problem: '「キャンセル」が大きく、「送信」が小さい', fix: '送信を1つだけ強く。キャンセルは戻る文字に' },
    ],
    mount() {
      return [
        title('contrast', '見出しを診る', '再設定', 'ログイン'),
        field('label', 'メール欄を診る', { label: 'メールアドレス', ph: 'mail@', typed: 'mai@' }),
        field('error', '入力エラーを診る', { label: 'メールアドレス', typed: 'mai@', error: '@より後ろを確認してください', shift: true }),
        swap('eye', 'cx-mini', '表示の切り替えを診る', '👁', 'パスワードを表示'),
        actions('priority', 'ボタンを診る', { weak: '送信', loud: 'キャンセル', primary: '再設定メールを送る', later: 'ログインに戻る', pin: true }),
        banner('banner', '広告を診る', { big: 'セキュリティソフトを購入', slim: '再設定が終わるまで広告は出さない', place: 'low' }),
      ].join('');
    },
  },
];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function initClinic({ reducedMotion, siteUrl }) {
  const $ = (id) => document.getElementById(id);
  const phone = $('cx-phone');
  const screen = $('cx-screen');
  const caseRoot = $('cx-case');
  const list = $('cx-list');
  const empty = $('cx-empty');
  const timeEl = $('cx-time');
  const meter = $('cx-meter');
  const fill = $('cx-meter-fill');
  const scoreEl = $('cx-score');
  const foundEl = $('cx-found');
  const totalEl = $('cx-total');
  const cert = $('cx-cert');
  const cursor = $('cx-cursor');
  const autoBtn = $('cx-auto');
  const hintBtn = $('cx-hint');
  const nextBtn = $('cx-next');
  const announce = $('cx-announce');
  const patientEls = [...document.querySelectorAll('[data-cx-patient]')];

  let bag = shuffle(CASES);
  let index = 0;
  let current = bag[0];
  let found = [];
  let t0 = 0;
  let timerRaf = 0;
  let generation = 0;
  let auto = false;

  const fmt = (ms) => {
    const s = ms / 1000;
    return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  };

  const tick = () => {
    timeEl.textContent = fmt(performance.now() - t0);
    timerRaf = requestAnimationFrame(tick);
  };

  const startTimer = () => {
    if (t0) return;
    t0 = performance.now();
    if (!reducedMotion) tick();
  };

  const setScore = () => {
    const total = current.issues.length;
    const score = Math.round(START_SCORE + ((100 - START_SCORE) * found.length) / total);
    fill.style.width = `${score}%`;
    scoreEl.textContent = score;
    meter.setAttribute('aria-valuenow', String(score));
    foundEl.textContent = String(found.length);
    totalEl.textContent = String(total);
  };

  const pin = (el, n) => {
    const s = screen.getBoundingClientRect();
    const place = (node, rect) => {
      node.style.left = `${Math.min(Math.max(rect.right - s.left - 8, 16), s.width - 16)}px`;
      node.style.top = `${Math.min(Math.max(rect.top - s.top + 8, 16), s.height - 16)}px`;
    };
    const p = document.createElement('span');
    p.className = 'cx-pin';
    p.textContent = n;
    place(p, el.getBoundingClientRect());
    screen.appendChild(p);
    setTimeout(() => {
      p.classList.add('is-done');
      place(p, el.getBoundingClientRect());
    }, 650);
  };

  const puff = (el, text) => {
    const s = screen.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const p = document.createElement('span');
    p.className = 'cx-puff';
    p.textContent = text;
    const left = Math.min(Math.max(r.left - s.left + r.width / 2, 48), s.width - 48);
    p.style.left = `${left}px`;
    p.style.top = `${Math.max(r.top - s.top, 28)}px`;
    screen.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  };

  const clearFloats = () => {
    caseRoot.querySelectorAll('.cx-float').forEach((float) => {
      const issues = [...float.querySelectorAll('[data-issue]')];
      if (issues.length && issues.every((n) => n.classList.contains('is-fixed'))) float.classList.add('is-clear');
    });
  };

  const finish = (gen) => {
    const finalMs = performance.now() - t0;
    cancelAnimationFrame(timerRaf);
    timeEl.textContent = fmt(finalMs);
    const time = fmt(finalMs);
    const name = tr(current.jaName);
    const n = current.issues.length;
    setTimeout(() => {
      if (gen !== generation) return;
      const wasAuto = auto;
      phone.classList.add('is-healed');
      $('cx-cert-case').textContent = tf('cert.patient', { name });
      document.querySelector('.certificate__main').innerHTML = tf('cert.line', { n, time });
      $('cx-cert-note').textContent = wasAuto ? t('cert.note.auto') : t('cert.note.manual');
      const text = wasAuto
        ? tf('share.auto', { name, time })
        : tf('share.manual', { name, n, time });
      $('cx-share').href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(`${siteUrl}#clinic`)}`;
      cert.hidden = false;
      announce.textContent = tf('done.announce', { name, n, time });
      auto = false;
      autoBtn.disabled = false;
      nextBtn.disabled = false;
      if (!wasAuto) cert.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }, reducedMotion ? 40 : 500);
  };

  const diagnose = (el, gen = generation) => {
    const key = el.dataset.issue;
    startTimer();
    if (!key) {
      puff(el, t('puff.clear'));
      el.classList.remove('is-probe');
      void el.offsetWidth;
      el.classList.add('is-probe');
      return;
    }
    if (found.includes(key)) {
      puff(el, t('puff.done'));
      return;
    }
    const issue = current.issues.find((item) => item.id === key);
    if (!issue) return;
    found.push(key);
    const n = found.length;
    navigator.vibrate?.(14);
    pin(el, n);
    requestAnimationFrame(() => {
      if (gen !== generation) return;
      el.classList.add('is-fixed');
      clearFloats();
    });
    const li = document.createElement('li');
    li.innerHTML = `<span class="chart__num" aria-hidden="true">${n}</span><span class="chart__problem"></span><span class="chart__fix"></span>`;
    li.querySelector('.chart__problem').textContent = tr(issue.problem);
    li.querySelector('.chart__fix').textContent = tr(issue.fix);
    list.appendChild(li);
    empty.hidden = true;
    announce.textContent = tf('found.line', { n, problem: tr(issue.problem), fix: tr(issue.fix) });
    setScore();
    if (found.length === current.issues.length) finish(gen);
  };

  const showCase = ({ say = false } = {}) => {
    generation += 1;
    auto = false;
    found = [];
    t0 = 0;
    cancelAnimationFrame(timerRaf);
    timeEl.textContent = '0:00.0';
    current = bag[index];
    caseRoot.innerHTML = `<div class="cx-app" data-case="${current.id}">${trHtml(current.mount())}</div>`;
    for (const issue of current.issues) {
      const count = caseRoot.querySelectorAll(`[data-issue="${CSS.escape(issue.id)}"]`).length;
      if (count !== 1) throw new Error(`${current.id}: ${issue.id} mounted ${count}`);
    }
    screen.querySelectorAll('.cx-pin, .cx-puff').forEach((n) => n.remove());
    phone.classList.remove('is-healed');
    cursor.classList.remove('is-on', 'is-tap');
    list.replaceChildren();
    empty.hidden = false;
    cert.hidden = true;
    autoBtn.disabled = false;
    nextBtn.disabled = false;
    patientEls.forEach((el) => { el.textContent = tr(current.jaName); });
    setScore();
    if (say) announce.textContent = tf('next.patient', { name: tr(current.jaName) });
  };

  const advance = () => {
    index += 1;
    if (index < bag.length) return;
    const lastId = bag[bag.length - 1].id;
    bag = shuffle(CASES);
    if (bag[0].id === lastId && bag.length > 1) {
      const swapAt = 1 + Math.floor(Math.random() * (bag.length - 1));
      [bag[0], bag[swapAt]] = [bag[swapAt], bag[0]];
    }
    index = 0;
  };

  screen.addEventListener('click', (event) => {
    const el = event.target.closest('.cx');
    if (!el || !screen.contains(el) || auto) return;
    diagnose(el);
  });

  hintBtn.addEventListener('click', () => {
    const next = current.issues.find((item) => !found.includes(item.id));
    if (!next) return;
    const el = screen.querySelector(`[data-issue="${CSS.escape(next.id)}"]`);
    el.classList.remove('cx-hint-glow');
    void el.offsetWidth;
    el.classList.add('cx-hint-glow');
    el.focus({ preventScroll: true });
  });

  nextBtn.addEventListener('click', () => {
    advance();
    showCase({ say: true });
  });

  $('cx-reset').addEventListener('click', () => {
    showCase();
    screen.querySelector('.cx')?.focus({ preventScroll: true });
  });

  const wait = (ms) => new Promise((resolve) => {
    setTimeout(resolve, reducedMotion ? Math.min(ms, 80) : ms);
  });

  const moveCursor = (el) => {
    const p = phone.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left - p.left + Math.min(r.width * 0.55, r.width - 18), 20), p.width - 36);
    const y = Math.min(Math.max(r.top - p.top + r.height * 0.45, 24), p.height - 36);
    cursor.style.transform = `translate(${x}px, ${y}px)`;
  };

  autoBtn.addEventListener('click', async () => {
    if (auto) return;
    showCase();
    const gen = generation;
    auto = true;
    autoBtn.disabled = true;
    const p = phone.getBoundingClientRect();
    cursor.style.transition = 'none';
    cursor.style.transform = `translate(${p.width / 2}px, ${p.height - 28}px)`;
    void cursor.offsetWidth;
    cursor.style.transition = '';
    cursor.classList.add('is-on');
    await wait(250);
    if (gen !== generation) return;
    startTimer();
    for (const issue of current.issues) {
      if (gen !== generation) return;
      const el = screen.querySelector(`[data-issue="${CSS.escape(issue.id)}"]`);
      moveCursor(el);
      await wait(620);
      if (gen !== generation) return;
      cursor.classList.remove('is-tap');
      void cursor.offsetWidth;
      cursor.classList.add('is-tap');
      diagnose(el, gen);
      await wait(380);
    }
    if (gen !== generation) return;
    cursor.classList.remove('is-on');
  });

  showCase();
  onLang(() => { showCase(); });
}
