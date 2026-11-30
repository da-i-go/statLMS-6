/**
 * problem リポジトリ共通ガード＋共通処理
 *
 * 役割
 *  1) サイトの期限切れ判定（config.js の SITE_DEADLINE）→ login/expired.html へ
 *  2) 未ログイン判定（sessionStorage）→ login/index.html へ
 *  3) 各ページで使う共通処理を window.STAT にまとめて公開
 *
 * 使い方：各HTMLの <head> で config.js のあとに読み込むだけ。
 *   <script src="config.js"></script>   （case配下なら ../config.js）
 *   <script src="guard.js"></script>    （case配下なら ../guard.js）
 *
 * ※ 置き場所は problem リポジトリの直下に固定。
 *   自分自身のURLから problem のルートを求めるので、case配下でもパス調整は不要です。
 */
(function () {
  const cfg = window.SITE_CONFIG || {};

  // このスクリプト自身の場所 = problem リポジトリのルート
  const script = document.currentScript;
  const problemRoot =
    script && script.src
      ? new URL(".", script.src)
      : new URL("./", location.href);

  const IS_LOCAL =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";

  function loginUrl() {
    // ローカル確認中は、公開URLが設定されていても隣のフォルダを見る
    // （そうしないと動作確認のたびに公開サイトへ飛んでしまう）
    if (cfg.LOGIN_URL && !IS_LOCAL) {
      return new URL(cfg.LOGIN_URL, location.href).toString();
    }
    return new URL("../login/index.html", problemRoot).toString();
  }

  function expiredUrl() {
    return new URL("expired.html", loginUrl()).toString();
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatDeadlineJP(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad2(
      d.getHours(),
    )}:${pad2(d.getMinutes())}`;
  }

  function isExpired(iso) {
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return false;
    return Date.now() >= t;
  }

  const CASES = Array.isArray(cfg.CASES) ? cfg.CASES : [];
  const SITE_DEADLINE = cfg.SITE_DEADLINE || "";
  const API = cfg.API_URL || "";

  // 進捗＋回答の一時キャッシュ（タブを閉じると消える）
  // 問題一覧が取得した結果を各症例ページで使い回すために使います。
  const STATE_KEY = "statState";

  const STAT = {
    API,
    CASES,
    SITE_DEADLINE,
    deadlineText: formatDeadlineJP(SITE_DEADLINE),
    requiredProblemIds: CASES.map((c) => c.id),
    uid: sessionStorage.getItem("uid") || "",
    name: sessionStorage.getItem("name") || "",
    isLocal: IS_LOCAL,
    loginUrl,
    expiredUrl,
    formatDeadlineJP,
    isExpired,

    logout() {
      sessionStorage.clear();
    },

    /**
     * 進捗と回答をまとめて取得し、sessionStorage にキャッシュする。
     * 戻り: { done:{...}, answers:{...} } ／ 失敗時は null
     */
    async fetchState() {
      if (!API) return null;
      try {
        const r = await fetch(API + "?route=status", {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ uid: STAT.uid }),
        });
        const j = await r.json();
        if (!j.ok) return null;

        const state = {
          uid: STAT.uid,
          done: j.done || {},
          answers: j.answers || {}, // 旧GAS（answers未対応）なら空になる
          ts: Date.now(),
        };
        try {
          sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
        } catch (e) {
          /* プライベートモード等で保存できなくても動作は続ける */
        }
        return state;
      } catch (e) {
        console.warn("[status] fetch failed:", e);
        return null;
      }
    },

    /**
     * 直前に取得した進捗＋回答を返す（無ければ null）。
     * 問題一覧ページが取得した結果を症例ページで使い回すためのもの。
     */
    getCachedState() {
      try {
        const raw = sessionStorage.getItem(STATE_KEY);
        if (!raw) return null;
        const state = JSON.parse(raw);
        if (!state || state.uid !== STAT.uid) return null;
        return { done: state.done || {}, answers: state.answers || {} };
      } catch (e) {
        return null;
      }
    },

    /** 進捗を取得：{ "6-1": "○", ... } を返す（失敗時は {}） */
    async fetchStatus() {
      const state = await STAT.fetchState();
      return state ? state.done : {};
    },

    /**
     * このページが属する症例の設定を config.js の CASES から返す（無ければ null）。
     * フォルダ名（case1 など）と CASES の href を突き合わせているので、
     * 症例ページ側に症例IDを書き足す必要はありません。
     */
    currentCase() {
      const parts = location.pathname.split("/").filter(Boolean);
      const dir = parts.length >= 2 ? parts[parts.length - 2] : "";
      if (!dir) return null;
      return (
        CASES.find((c) => String(c.href || "").split("/")[0] === dir) || null
      );
    },

    /**
     * 選択式の回答を送信する（初回のみ記録。GAS側で判定）。
     * 結果が返るまで待つので、呼び出し側は await してから画面遷移してください。
     * 戻り: { ok:true, first, choiceId, choiceLabel } ／ { ok:false, error }
     */
    async submitAnswer(problemId, questionId, choiceId) {
      if (!API) return { ok: false, error: "APIのURLが設定されていません" };
      if (!problemId || !questionId || !choiceId) {
        return { ok: false, error: "選択されていません" };
      }
      if (sessionStorage.getItem("authenticated") !== "true") {
        return { ok: false, error: "ログインが切れています" };
      }
      try {
        const r = await fetch(API + "?route=answer", {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            uid: STAT.uid,
            problemId,
            questionId,
            choiceId,
          }),
        });
        const j = await r.json();
        if (j && j.ok) {
          STAT.cacheAnswer(problemId, questionId, j.choiceId, j.choiceLabel);
        }
        return j || { ok: false, error: "応答がありません" };
      } catch (e) {
        console.warn("[answer] post failed:", e);
        return {
          ok: false,
          error: "通信に失敗しました。もう一度お試しください",
        };
      }
    },

    /** 送信済みの回答をキャッシュへ反映（戻って表示したときのため） */
    cacheAnswer(problemId, questionId, choiceId, choiceLabel) {
      try {
        const raw = sessionStorage.getItem(STATE_KEY);
        const state = raw
          ? JSON.parse(raw)
          : { uid: STAT.uid, done: {}, answers: {} };
        state.uid = STAT.uid;
        if (!state.done) state.done = {};
        if (!state.answers) state.answers = {};
        if (!state.answers[problemId]) state.answers[problemId] = {};
        state.answers[problemId][questionId] = {
          id: choiceId,
          label: choiceLabel,
        };
        sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
      } catch (e) {
        /* 保存できなくても動作は続ける */
      }
    },

    /** 実施済みを記録（解答ページ／修了ページから呼ぶ） */
    markDone(problemId) {
      if (!API || !problemId) return;
      if (sessionStorage.getItem("authenticated") !== "true") return;
      fetch(API + "?route=done", {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          uid: STAT.uid,
          problemId,
          page: location.pathname + location.search,
        }),
      }).catch(console.warn);
    },
  };

  window.STAT = STAT;

  // ---------- 1) 期限切れ ----------
  if (SITE_DEADLINE && isExpired(SITE_DEADLINE)) {
    sessionStorage.clear();
    const url = new URL(expiredUrl());
    url.searchParams.set("deadline", SITE_DEADLINE);
    url.searchParams.set("deadlineText", STAT.deadlineText);
    url.searchParams.set("ts", String(Date.now()));
    location.replace(url.toString());
    return;
  }

  // ---------- 2) 未ログイン ----------
  // ローカル確認用: URL末尾に ?force=1 を付けると認証チェックを飛ばせます。
  // （公開後のGitHub Pages上では無効。直リンクで入られないようにするため）
  const params = new URLSearchParams(location.search);
  if (IS_LOCAL && params.get("force") === "1") return;

  if (sessionStorage.getItem("authenticated") !== "true") {
    location.replace(loginUrl());
  }
})();
