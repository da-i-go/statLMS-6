window.SITE_CONFIG = {
  // ===== 第6回 =====

  // GitHub Pages公開時に、login側の index.html URL をここへ貼ってください。
  // 例: "https://ユーザー名.github.io/login/index.html"
  LOGIN_URL: "https://da-i-go.github.io/statLMS-6/login/index.html",

  // GASウェブアプリのURL（スプレッドシート照合・進捗記録の共通API）。
  // GASを再デプロイしてURLが変わったときだけ差し替えてください。
  API_URL:
    "https://script.google.com/macros/s/AKfycbx8b_17MyBUxJtJhJ21KFSfJguUBSGKHBg-WjLHHylbqho1pFjZKIMjvqlMWzUWNFcC/exec",

  // ★ サイトの公開期限（JST +09:00）。login側の config.js と同じ日時にしてください。
  //   問題一覧の「お知らせ」に表示され、期限後は各ページが期限切れ画面へ飛びます。
  SITE_DEADLINE: "2027-01-29T18:00:00+09:00",

  // 修了ページに表示するGoogleフォームのURLをここへ貼ってください。
  // QRコード画像は problem/complete/qr/survey-qr.png として保存してください。
  SURVEY_URL: "https://x.gd/5ZDPe",

  // ★ 症例の一覧。症例を増減するときはここだけ編集してください。
  //   id はスプレッドシートの列名になります（第6回なら 6-1, 6-2, ... ）。
  //   id は「数字-数字」の形式を守ってください（GAS側がこの形式で列を自動追加します）。
  //   各症例の解答ページ（case*/answer.html）内の problemId も同じ値に合わせること。
  //
  // ===== question（画像を見てから解答へ進むときに出す設問）=====
  //   画像ビューア（viewer.html）の下に表示され、ひとつ選ぶと解答ページへ進みます。
  //   ・id      … 設問の種類。第6回は "stat-content"（報告内容）で固定。
  //               第7回で「報告する／しない」を聞くときは "stat-report" を使う想定。
  //   ・options … その症例の選択肢。症例ごとに中身を書き換えてください。
  //               option の id は半角英数字とハイフンのみ。あとから変えないこと
  //               （過去の回答データと突き合わせられなくなります）。
  //               label は画面に出る文字。こちらは直しても大丈夫です。
  //   ・「報告対象なし」を入れておくと「STAT報告すべきでない症例」も出題できます。
  //     不要な症例では消してください。
  //   ・正解が毎回同じ位置に来ないように並べ替えてください。
  //
  //   ★ 選択肢は、同じ内容をスプレッドシートの Questions シートにも登録してください。
  //     （GAS側が登録外の値をはじくため。未登録だと回答が記録できません）
  //   ★ 正解はここには書かないこと。HTMLのソースから読めてしまいます。
  //     正解は Questions シートの「正解」列だけに書いてください。
  //   ★ question を書かない症例は、従来どおり「解答」ボタンだけが出ます。
  CASES: [
    {
      id: "6-1",
      title: "症例 1",
      href: "case1/index.html",
      question: {
        id: "stat-content",
        text: "この症例でSTAT報告する内容をひとつ選んでください",
        options: [
          { id: "tension-pneumothorax", label: "緊張性気胸" },
          { id: "aortic-dissection", label: "大動脈解離" },
          { id: "intraperitoneal-hemorrhage", label: "腹腔内出血" },
          { id: "none", label: "報告対象なし" },
        ],
      },
    },
    {
      id: "6-2",
      title: "症例 2",
      href: "case2/index.html",
      question: {
        id: "stat-content",
        text: "この症例でSTAT報告する内容をひとつ選んでください",
        options: [
          { id: "brain-tumor", label: "脳腫瘍" },
          { id: "hemorrhage", label: "出血" },
          { id: "none", label: "報告対象なし" },
        ],
      },
    },
    {
      id: "6-3",
      title: "症例 3",
      href: "case3/index.html",
      question: {
        id: "stat-content",
        text: "この症例でSTAT報告する内容をひとつ選んでください",
        options: [
          { id: "free-air", label: "消化管穿孔（free air）" },
          { id: "intraperitoneal-hemorrhage", label: "腹腔内出血" },
          { id: "bowel-obstruction", label: "腸閉塞" },
          { id: "none", label: "報告対象なし" },
        ],
      },
    },
  ],
};
