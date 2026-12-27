import { Image, type ImageProps } from "expo-image";
import { StyleSheet, View, type ImageSourcePropType } from "react-native";

/**
 * Full-bleed gradient image backdrop yang selalu mengisi 100% lebar & tinggi
 * kontainer di Android, iOS, dan Web (menghindari bug intrinsic-size Image Android).
 */
export function GradientBackdrop({ source }: { source: ImageSourcePropType }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        contentFit="fill"
        source={source as ImageProps["source"]}
        style={styles.fill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: "100%",
    height: "100%",
  },
});
