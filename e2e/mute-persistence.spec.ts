import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { setupApiMocks } from "./mocks";

// 配信アーカイブの途中から始まる曲は、自動操作のブラウザでは YouTube の
// 再生が始まらないことがある。動画の先頭から始まるオリ曲MVに絞って検証する。
const openWatchWithSongsFromStart = async (page: Page) => {
  await page.goto(`/watch?q=${encodeURIComponent("tag:オリ曲MV")}`);
  await page.waitForSelector("text=/\\d+曲\\/\\d+曲/", { timeout: 10000 });

  const songItems = page.locator("#song-list li");
  await expect(songItems.nth(1)).toBeVisible();
  await expect(songItems.first()).toHaveAttribute("data-start-time", "0");
  await expect(songItems.nth(1)).toHaveAttribute("data-start-time", "0");
  return songItems;
};

// 再生直後に別の動画へ切り替えると、自動操作のブラウザでは新しい動画の
// プレイヤーが準備完了にならないことがある。再生位置が進むまで待ってから操作する。
const waitForPlaybackProgress = async (page: Page) => {
  await page.waitForSelector('button[aria-label="一時停止"]', {
    timeout: 15000,
  });
  const timeElement = page
    .locator("span")
    .filter({ hasText: /^\d+:\d+$/ })
    .first();
  await expect
    .poll(
      async () => {
        const [min, sec] = ((await timeElement.textContent()) ?? "0:0")
          .split(":")
          .map(Number);
        return min * 60 + sec;
      },
      { timeout: 15000 },
    )
    .toBeGreaterThanOrEqual(2);
};

test.describe("Mute persistence across video change", () => {
  test.beforeEach(async ({ page }) => {
    await setupApiMocks(page);
  });

  // Playwright の Chromium では、再生中に別の動画へ切り替えると新しい動画の
  // プレイヤーが準備完了にならず、旧動画のままコントロールバーが消える。
  // 実ブラウザでは再現しないため、切り替えを安定して検証できるまで保留する。
  test.fixme("muting persists and is applied after switching videos", async ({
    page,
  }) => {
    const songItems = await openWatchWithSongsFromStart(page);

    // Click the first song to start playback
    const firstVideoId = await songItems.first().getAttribute("data-video-id");
    await songItems.first().click();
    await waitForPlaybackProgress(page);

    // find the volume/mute button (label could be ミュート or ミュート解除 or 音量調整)
    const volButton = page
      .getByRole("button", { name: /ミュート|ミュート解除|音量調整/ })
      .first();

    // Click to mute
    await volButton.click();

    // persisted flag should be set
    const persistedMuted = await page.evaluate(() =>
      localStorage.getItem("player-muted"),
    );
    expect(persistedMuted).toBe("true");

    // Switch to a song in a different video
    await page
      .locator(`#song-list li:not([data-video-id="${firstVideoId}"])`)
      .first()
      .click();

    // 一覧はクリック後に並び替わるため、実際に選ばれた動画は URL から取る
    let secondVideoId: string | null = null;
    await expect
      .poll(() => {
        secondVideoId = new URL(page.url()).searchParams.get("v");
        return secondVideoId;
      })
      .not.toBe(firstVideoId);

    // Wait for the player to load the new video and start playing
    await expect(
      page.locator(`iframe[src*="/embed/${secondVideoId}"]`),
    ).toBeAttached({ timeout: 15000 });
    await waitForPlaybackProgress(page);

    // After switching, the mute state should still be applied in localStorage
    const persistedMutedAfter = await page.evaluate(() =>
      localStorage.getItem("player-muted"),
    );
    expect(persistedMutedAfter).toBe("true");

    // And the UI volume button should reflect muted state (ミュート解除 label when muted)
    const volBtnLabel = await page
      .getByRole("button", { name: /ミュート|ミュート解除|音量調整/ })
      .first()
      .getAttribute("aria-label");
    expect(volBtnLabel).toMatch(/ミュート解除|音量調整/);
  });

  test("volume slider -> 0 でミュートが永続化される", async ({ page }) => {
    // play first song
    const songItems = await openWatchWithSongsFromStart(page);
    await songItems.first().click();
    await waitForPlaybackProgress(page);

    const volumeBar = page.locator("input.youtube-volume-bar");
    await volumeBar.fill("0");
    // debounce に合わせて少し待つ
    await page.waitForTimeout(700);

    const persistedMuted = await page.evaluate(() =>
      localStorage.getItem("player-muted"),
    );
    expect(persistedMuted).toBe("true");

    const volBtnLabel = await page
      .getByRole("button", { name: /ミュート|ミュート解除|音量調整/ })
      .first()
      .getAttribute("aria-label");
    expect(volBtnLabel).toMatch(/ミュート解除|音量調整/);
  });
});
