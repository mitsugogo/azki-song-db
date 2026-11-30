import { describe, expect, it } from "vitest";
import {
  formatLiveCallV2Time,
  getLiveCallV2Countdown,
  getLiveCallV2View,
  isLiveCallV2Continuous,
  LIVE_CALL_V2_TAIL_SECONDS,
  parseLiveCallV2,
} from "../liveCallV2";

describe("parseLiveCallV2", () => {
  it("空入力やタイムスタンプのない入力は null", () => {
    expect(parseLiveCallV2("")).toBeNull();
    expect(parseLiveCallV2(undefined)).toBeNull();
    expect(parseLiveCallV2("   \n  ")).toBeNull();
    expect(parseLiveCallV2("# メモだけ\nコール")).toBeNull();
    expect(parseLiveCallV2("[00:10.00]\n[00:20.00]")).toBeNull();
  });

  it("行の時刻をコール開始時刻として使う", () => {
    const lines = parseLiveCallV2("[00:48.00]{WOW WOW～}\n[00:51.00]");
    expect(lines).toEqual([
      {
        time: 48,
        end: 51,
        segments: [{ type: "call", text: "WOW WOW～", start: 48 }],
      },
    ]);
  });

  it("<mm:ss.xx> をコール開始時刻として使う", () => {
    const lines = parseLiveCallV2(
      "[00:57.10]（クラップ）<00:57.80>{でっかい！}\n[00:58.60]",
    );
    expect(lines?.[0]).toEqual({
      time: 57.1,
      end: 58.6,
      segments: [
        { type: "text", text: "（クラップ）" },
        { type: "call", text: "でっかい！", start: 57.8 },
      ],
    });
  });

  it("消去マーカーがなければ次の行まで表示を続ける", () => {
    const lines = parseLiveCallV2("[00:01.00]{A}\n[00:03.50]{B}\n[00:05.00]");
    expect(lines?.map((line) => [line.time, line.end])).toEqual([
      [1, 3.5],
      [3.5, 5],
    ]);
  });

  it("最後の行に消去マーカーがなければ最後のコールから一定秒数で消す", () => {
    const lines = parseLiveCallV2("[00:10.00]{A} <00:11.00>{B}");
    expect(lines?.[0].end).toBe(11 + LIVE_CALL_V2_TAIL_SECONDS);
  });

  it("時刻順に並べ替え、同時刻の消去マーカーは行を消さない", () => {
    const lines = parseLiveCallV2(
      "[00:05.00]{B}\n[00:05.00]\n[00:01.00]{A}\n[00:06.00]",
    );
    expect(lines?.map((line) => [line.time, line.end])).toEqual([
      [1, 5],
      [5, 6],
    ]);
  });

  it("h:mm:ss 形式・小数なし・\\n を扱う", () => {
    const lines = parseLiveCallV2("[1:02:03]{La\\nLa}\n[1:02:05]");
    expect(lines?.[0]).toEqual({
      time: 3723,
      end: 3725,
      segments: [{ type: "call", text: "La\nLa", start: 3723 }],
    });
  });

  it("CRLF・空行・コメント行・不正な行を無視する", () => {
    const lines = parseLiveCallV2(
      "# 画面の中と向こうの君へ\r\n\r\n[00:01.00]{A}\r\nこれは無視\r\n[xx:yy]{B}\r\n[00:02.00]",
    );
    expect(lines).toHaveLength(1);
    expect(lines?.[0].end).toBe(2);
  });

  it("1行に複数のコールを書ける", () => {
    const lines = parseLiveCallV2("[00:10.00]{ハイ！} <00:11.50>{ハイ！}");
    expect(lines?.[0].segments).toEqual([
      { type: "call", text: "ハイ！", start: 10 },
      { type: "call", text: "ハイ！", start: 11.5 },
    ]);
  });

  it("複数タイムスタンプの行は、<...> も同じだけずらして複製する", () => {
    const lines = parseLiveCallV2(
      "[00:10.00][01:10.00]<00:10.50>{にゃー！}\n[00:12.00][01:12.00]",
    );
    expect(lines).toEqual([
      {
        time: 10,
        end: 12,
        segments: [{ type: "call", text: "にゃー！", start: 10.5 }],
      },
      {
        time: 70,
        end: 72,
        segments: [{ type: "call", text: "にゃー！", start: 70.5 }],
      },
    ]);
  });
});

describe("getLiveCallV2View", () => {
  const lines = parseLiveCallV2(
    [
      "[00:10.00]{A}",
      "[00:12.00]",
      "[00:20.00]<00:21.00>{B}",
      "[00:22.00]{C}",
      "[00:23.00]",
    ].join("\n"),
  )!;

  it("表示区間の中なら、その行が現在の行", () => {
    expect(getLiveCallV2View(lines, 10)).toEqual({
      activeIndex: 0,
      focusIndex: 0,
    });
    expect(getLiveCallV2View(lines, 22.5)).toEqual({
      activeIndex: 2,
      focusIndex: 2,
    });
  });

  it("消去後は何も出さない", () => {
    expect(getLiveCallV2View(lines, 13)).toEqual({
      activeIndex: -1,
      focusIndex: -1,
    });
  });

  it("次のコールのカウントダウン中は、その行を中央に出す", () => {
    expect(getLiveCallV2View(lines, 8.5)).toEqual({
      activeIndex: -1,
      focusIndex: 0,
    });
    // B のコールは 21 なので、カウントダウンが始まる 19 から出す
    expect(getLiveCallV2View(lines, 18.5).focusIndex).toBe(-1);
    expect(getLiveCallV2View(lines, 19)).toEqual({
      activeIndex: -1,
      focusIndex: 1,
    });
    expect(getLiveCallV2View(lines, 7.9).focusIndex).toBe(-1);
  });

  it("前の行のコールがまだ来ていなければ、次の行のカウントダウン中も前の行を中央に残す", () => {
    // B のコールは 21、C のコールは 22（C は 20 からカウントダウン）
    expect(getLiveCallV2View(lines, 19.5)).toEqual({
      activeIndex: -1,
      focusIndex: 1,
    });
    expect(getLiveCallV2View(lines, 20.5)).toEqual({
      activeIndex: 1,
      focusIndex: 1,
    });
  });

  it("前の行のコールを言い終えたら、カウントダウン中の次の行を中央に出す", () => {
    const spaced = parseLiveCallV2(
      "[00:48.00]{WOW WOW～}\n[00:54.00]{WOW WOW～}\n[00:55.00]",
    )!;
    expect(getLiveCallV2View(spaced, 51.9).focusIndex).toBe(0);
    expect(getLiveCallV2View(spaced, 52)).toEqual({
      activeIndex: 0,
      focusIndex: 1,
    });
  });

  it("前の行のコール直後は中央に残し、次の行は下の段でカウントダウンする", () => {
    const close = parseLiveCallV2(
      "[00:57.00]{でっかい！}\n[00:59.00]{生かした！}\n[01:00.00]",
    )!;
    // 生かした！のカウントダウンは 57 から始まるが、でっかい！ を言っている 58 までは残す
    expect(getLiveCallV2View(close, 57.5)).toEqual({
      activeIndex: 0,
      focusIndex: 0,
    });
    expect(getLiveCallV2View(close, 58)).toEqual({
      activeIndex: 0,
      focusIndex: 1,
    });
  });

  it("コールが詰まっていても、前の行を飛ばして次の行を中央に出さない", () => {
    // 報告のあった ω猫 の 11〜14
    const close = parseLiveCallV2(
      [
        "[00:51.92]{にゃん！}",
        "[00:54.38]{にゃん！}",
        "[00:55.23]{（にゃん！）にゃん！}",
        "[00:59.21]{にゃんにゃん！}",
        "[01:00.00]",
      ].join("\n"),
    )!;
    const focusOverTime: number[] = [];
    for (let time = 52.4; time < 56; time += 0.05) {
      focusOverTime.push(getLiveCallV2View(close, time).focusIndex);
    }
    // 中央の行は前に戻らない
    focusOverTime.forEach((focus, index) => {
      if (index > 0)
        expect(focus).toBeGreaterThanOrEqual(focusOverTime[index - 1]);
    });
    // 12 のコール（54.38）までは 12 が中央
    expect(getLiveCallV2View(close, 53.5).focusIndex).toBe(1);
    expect(getLiveCallV2View(close, 54.4).focusIndex).toBe(1);
    // 13 のコール（55.23）より前に 13 が中央へ来る
    expect(getLiveCallV2View(close, 55.0).focusIndex).toBe(2);
  });

  it("<...> が行の時刻より十分後なら、行の時刻から中央に出す", () => {
    const delayed = parseLiveCallV2("[00:10.00]<00:15.00>{A}\n[00:16.00]")!;
    expect(getLiveCallV2View(delayed, 9.9).focusIndex).toBe(-1);
    expect(getLiveCallV2View(delayed, 10).focusIndex).toBe(0);
  });

  it("最後の行の後は何も出さない", () => {
    expect(getLiveCallV2View(lines, 30).focusIndex).toBe(-1);
  });
});

describe("isLiveCallV2Continuous", () => {
  it("消去行を挟むと続いていない扱いになる", () => {
    const lines = parseLiveCallV2(
      "[00:01.00]{A}\n[00:02.00]{B}\n[00:03.00]\n[00:05.00]{C}\n[00:06.00]",
    )!;
    expect(isLiveCallV2Continuous(lines[0], lines[1])).toBe(true);
    expect(isLiveCallV2Continuous(lines[1], lines[2])).toBe(false);
  });
});

describe("getLiveCallV2Countdown", () => {
  it("コールの2秒前から 1 → 0 に減る", () => {
    expect(getLiveCallV2Countdown(10, 7.9)).toBeNull();
    expect(getLiveCallV2Countdown(10, 8)).toBe(1);
    expect(getLiveCallV2Countdown(10, 9)).toBe(0.5);
    expect(getLiveCallV2Countdown(10, 10)).toBeNull();
  });
});

describe("formatLiveCallV2Time", () => {
  it("m:ss / h:mm:ss で表す", () => {
    expect(formatLiveCallV2Time(57.8)).toBe("0:57");
    expect(formatLiveCallV2Time(3723)).toBe("1:02:03");
  });
});
