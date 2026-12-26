import { useLocalStorage } from "@mantine/hooks";
import type { ReleaseVariantKind } from "../[locale]/discography/utils/releaseVariants";

export const PREFERRED_RELEASE_VARIANT_STORAGE_KEY =
  "preferred-release-variant";

/**
 * MV・アニAZ・アートトラックなどの切り替えで、最後に選んだ種類を保持する。
 * その種類がない曲を再生しても、選んだ種類は変えない。
 */
export default function usePreferredReleaseVariant() {
  const [preferredKind, setPreferredKind] =
    useLocalStorage<ReleaseVariantKind | null>({
      key: PREFERRED_RELEASE_VARIANT_STORAGE_KEY,
      defaultValue: null,
      // 最初に再生する曲を選ぶ時点で、保存済みの値が必要になる。
      getInitialValueInEffect: false,
    });

  return { preferredKind, setPreferredKind };
}
