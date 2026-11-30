import { describe, expect, it } from "vitest";
import { parseLiveCallV2Entries } from "../liveCallV2";
import {
  applyLiveCallV2Tap,
  convertLiveCallV1ToV2,
  formatLrcTime,
  getLiveCallV2SyncTargets,
  serializeLiveCallV2Entries,
  shiftLiveCallV2Entries,
} from "../liveCallV2Sync";

describe("formatLrcTime", () => {
  it("mm:ss.xx / h:mm:ss.xx で表す", () => {
    expect(formatLrcTime(57.8)).toBe("00:57.80");
    expect(formatLrcTime(0)).toBe("00:00.00");
    expect(formatLrcTime(3723.456)).toBe("1:02:03.46");
    expect(formatLrcTime(59.999)).toBe("01:00.00");
  });
});

describe("serializeLiveCallV2Entries", () => {
  it("読み込んだテキストを同じ形に書き戻す", () => {
    const source = [
      "[00:10.00]（クラップ）",
      "[00:20.00]",
      "",
      "[00:48.00]{WOW WOW～}",
      "[00:57.10]（せーの） <00:57.80>{でっかい！}",
      "[01:00.00]",
    ].join("\n");
    expect(serializeLiveCallV2Entries(parseLiveCallV2Entries(source))).toBe(
      source,
    );
  });
});

describe("convertLiveCallV1ToV2", () => {
  it("空行のかたまりごとに最後の終了時刻で消し、重複行をまとめる", () => {
    const v1 = [
      "0:00:10 - 0:00:20 （リズムに乗ってクラップ）",
      "",
      "0:00:57 - 0:00:58 でっかい！",
      "0:00:59 - 0:01:00 生かした！",
      "",
      "0:03:36 - 0:03:44 ららら",
      "",
      "0:03:07 - 0:03:09 WOW",
      "",
      "0:03:36 - 0:03:44 ららら",
    ].join("\n");
    expect(convertLiveCallV1ToV2(v1)).toBe(
      [
        "[00:10.00]（リズムに乗ってクラップ）",
        "[00:20.00]",
        "",
        "[00:57.00]{でっかい！}",
        "[00:59.00]{生かした！}",
        "[01:00.00]",
        "",
        "[03:07.00]{WOW}",
        "[03:09.00]",
        "",
        "[03:36.00]{ららら}",
        "[03:44.00]",
      ].join("\n"),
    );
  });

  it("かっこ書きでも叫ぶものはコール、注意書きは補足にする", () => {
    const v1 = [
      "0:00:09 - 0:00:12 （発行体ソーラーサイクル）",
      "0:00:13 - 0:00:16 （Brighten up your star!）",
      "",
      "0:03:14 - 0:03:23 （※ここはコールないので注意）",
      "0:03:27 - 0:03:28 にゃー！",
    ].join("\n");
    expect(convertLiveCallV1ToV2(v1)).toBe(
      [
        "[00:09.00]{（発行体ソーラーサイクル）}",
        "[00:13.00]{（Brighten up your star!）}",
        "[00:16.00]",
        "",
        "[03:14.00]（※ここはコールないので注意）",
        "[03:27.00]{にゃー！}",
        "[03:28.00]",
      ].join("\n"),
    );
  });

  it("空行がなくても、前のコールから4秒より空けば一度消す", () => {
    const v1 = ["0:00:58 - 0:01:07 Whoa...", "0:02:45 - 0:02:54 Whoa..."].join(
      "\n",
    );
    expect(convertLiveCallV1ToV2(v1)).toBe(
      [
        "[00:58.00]{Whoa...}",
        "[01:07.00]",
        "",
        "[02:45.00]{Whoa...}",
        "[02:54.00]",
      ].join("\n"),
    );
  });

  it("開始と終了が同じ行も1秒は表示する", () => {
    const v1 = ["0:02:08 - 0:02:09 ハイ！", "0:02:10 - 0:02:10 ハイ！"].join(
      "\n",
    );
    expect(convertLiveCallV1ToV2(v1)).toBe(
      ["[02:08.00]{ハイ！}", "[02:10.00]{ハイ！}", "[02:11.00]"].join("\n"),
    );
  });

  it("同じ時刻で内容の違う行は、同じ行にコールを並べる", () => {
    const v1 = [
      "0:03:00 - 0:03:01 にゃー！",
      "0:03:02 - 0:03:03 いける！",
      "0:03:02 - 0:03:03 にゃー！",
    ].join("\n");
    expect(convertLiveCallV1ToV2(v1)).toBe(
      [
        "[03:00.00]{にゃー！}",
        "[03:02.00]{いける！} {にゃー！}",
        "[03:03.00]",
      ].join("\n"),
    );
  });

  it("\\n を含むコールはエスケープしたまま書き戻す", () => {
    const v1 = "0:00:00 - 0:00:18 La-li-la \\nFal-li-hee";
    expect(convertLiveCallV1ToV2(v1)).toBe(
      "[00:00.00]{La-li-la \\nFal-li-hee}\n[00:18.00]",
    );
  });
});

describe("applyLiveCallV2Tap", () => {
  const source = [
    "[00:10.00]（クラップ）",
    "[00:20.00]",
    "[00:57.00]{でっかい！}",
    "[00:59.00]{生かした！} <00:59.50>{オイ}",
    "[01:00.00]",
  ].join("\n");
  const entries = parseLiveCallV2Entries(source);
  const targets = getLiveCallV2SyncTargets(entries);

  it("コールのない行と消去行も含めて対象を順番に並べる", () => {
    expect(targets.map((target) => target.label)).toEqual([
      "（クラップ）",
      "（コールを消す）",
      "でっかい！",
      "生かした！",
      "オイ",
      "（コールを消す）",
    ]);
    expect(
      getLiveCallV2SyncTargets(entries, { includeClears: false }).map(
        (target) => target.kind,
      ),
    ).toEqual(["line", "call", "call", "call"]);
  });

  it("消去行をタップすると、その時刻だけが動く", () => {
    const next = applyLiveCallV2Tap(entries, targets[5], 60.42);
    const text = serializeLiveCallV2Entries(next);
    expect(text).toContain("[00:59.00]{生かした！} <00:59.50>{オイ}");
    expect(text.endsWith("[01:00.42]")).toBe(true);
  });

  it("行の時刻と一緒に動かし、行の最後の対象なら直後の消去行もずらす", () => {
    const next = applyLiveCallV2Tap(entries, targets[0], 10.4);
    expect(serializeLiveCallV2Entries(next).split("\n").slice(0, 2)).toEqual([
      "[00:10.40]（クラップ）",
      "[00:20.40]",
    ]);
  });

  it("最初のコールを動かすと行の時刻も動く", () => {
    const next = applyLiveCallV2Tap(entries, targets[2], 57.234);
    expect(serializeLiveCallV2Entries(next)).toContain(
      "[00:57.23]{でっかい！}",
    );
  });

  it("2つ目以降のコールは <...> だけを動かし、最後なら消去行もずらす", () => {
    const next = applyLiveCallV2Tap(entries, targets[4], 59.8);
    const text = serializeLiveCallV2Entries(next);
    expect(text).toContain("[00:59.00]{生かした！} <00:59.80>{オイ}");
    expect(text).toContain("[01:00.30]");
  });

  it("途中のコールでは消去行を動かさない", () => {
    const next = applyLiveCallV2Tap(entries, targets[3], 59.2);
    const text = serializeLiveCallV2Entries(next);
    expect(text).toContain("[00:59.20]{生かした！} <00:59.50>{オイ}");
    expect(text).toContain("[01:00.00]");
  });

  it("元の配列は変更しない", () => {
    applyLiveCallV2Tap(entries, targets[1], 1);
    expect(serializeLiveCallV2Entries(entries)).toBe(
      serializeLiveCallV2Entries(parseLiveCallV2Entries(source)),
    );
  });
});

describe("shiftLiveCallV2Entries", () => {
  it("すべての時刻を同じだけずらす", () => {
    const entries = parseLiveCallV2Entries(
      "[00:57.00]{A} <00:58.00>{B}\n[01:00.00]",
    );
    expect(
      serializeLiveCallV2Entries(shiftLiveCallV2Entries(entries, -0.1)),
    ).toBe("[00:56.90]{A} <00:57.90>{B}\n[00:59.90]");
  });
});
