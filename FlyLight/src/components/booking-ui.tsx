import type { PropsWithChildren, ReactNode } from "react";
import { Link, type Href } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
  Text,
  View,
  type PressableProps,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const palette = {
  background: "#1c1f24",
  surface: "#2c2f38",
  surfaceDark: "#202329",
  line: "#34373f",
  text: "#f0f1f3",
  muted: "#777b84",
  coral: "#ff967d",
  coralLight: "#ffd1ad",
  green: "#a1d1a2",
  mint: "#bee5e2",
  yellow: "#f8d180",
};

export function Label({ children, style }: PropsWithChildren<{ style?: StyleProp<TextStyle> }>) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Copy({
  children,
  style,
  numberOfLines,
}: PropsWithChildren<{
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}>) {
  return (
    <Text numberOfLines={numberOfLines} style={[styles.copy, style]}>
      {children}
    </Text>
  );
}

export function Page({
  children,
  scroll = true,
  contentStyle,
  footer,
}: PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: ViewStyle;
  footer?: ReactNode;
}>) {
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.pageContent, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.pageContent, styles.fill, contentStyle]}>{children}</View>
  );
  return (
    <SafeAreaView style={styles.page} edges={["top", "left", "right"]}>
      {content}
      {footer}
      <View style={styles.homeIndicator}>
        <View style={styles.homeIndicatorBar} />
      </View>
    </SafeAreaView>
  );
}

export function Header({
  title,
  backHref,
  right,
  left,
  children,
}: PropsWithChildren<{
  title?: string;
  backHref?: Href;
  right?: ReactNode;
  left?: ReactNode;
}>) {
  return (
    <View style={styles.header}>
      {left ? (
        <View style={styles.headerBack}>{left}</View>
      ) : backHref ? (
        <Link href={backHref} asChild>
          <Pressable
            style={styles.headerBack}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
        </Link>
      ) : (
        <View style={styles.headerBack} />
      )}
      <View style={styles.headerCenter}>
        {title ? <Copy style={styles.headerTitle}>{title}</Copy> : children}
      </View>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function ActionButton({
  children,
  href,
  onPress,
  style,
  disabled = false,
  variant = "primary",
}: PropsWithChildren<{
  href?: Href;
  onPress?: PressableProps["onPress"];
  style?: ViewStyle;
  disabled?: boolean;
  variant?: "primary" | "quiet" | "outline";
}>) {
  const button = (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={StyleSheet.flatten([
        styles.actionButton,
        variant === "primary" && styles.actionPrimary,
        variant === "quiet" && styles.actionQuiet,
        variant === "outline" && styles.actionOutline,
        style,
      ])}
      accessibilityRole="button"
    >
      <Text
        style={[
          styles.actionText,
          variant === "primary" && styles.actionPrimaryText,
          variant === "outline" && styles.actionOutlineText,
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
  if (href) {
    return (
      <Link href={href} asChild>
        {button}
      </Link>
    );
  }
  return button;
}

export function Field({
  label,
  value,
  placeholder,
  style,
  inputStyle,
  right,
  leftIcon = false,
  accessibilityLabel,
  ...props
}: Omit<TextInputProps, "style"> & {
  label?: string;
  style?: ViewStyle;
  right?: ReactNode;
  inputStyle?: StyleProp<TextStyle>;
  leftIcon?: boolean;
}) {
  return (
    <View style={[styles.field, style]}>
      {label ? <Label>{label}</Label> : null}
      <View style={styles.fieldInputRow}>
        {leftIcon ? <Text style={styles.searchIcon}>⌕</Text> : null}
        <TextInput
          value={value}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          style={[styles.fieldInput, inputStyle]}
          {...props}
        />
        {right}
      </View>
    </View>
  );
}

export function BrandPlaceholder({ name }: { name: string }) {
  return (
    <View style={styles.brandPlaceholder}>
      <Text style={styles.brandPlaceholderText}>{name.slice(0, 2).toUpperCase()}</Text>
    </View>
  );
}

export function BottomTabs({ active }: { active: "book" | "trips" }) {
  return (
    <View style={styles.bottomTabs}>
      <Link href="/" asChild>
        <Pressable
          style={styles.bottomTab}
          accessibilityRole="tab"
          accessibilityLabel="Réserver"
          accessibilityState={{ selected: active === "book" }}
        >
          <Text style={[styles.bottomTabIcon, active === "book" && styles.selectedTab]}>✈</Text>
          <Text style={[styles.bottomTabText, active === "book" && styles.selectedTab]}>
            Réserver
          </Text>
        </Pressable>
      </Link>
      <Link href="/trips" asChild>
        <Pressable
          style={styles.bottomTab}
          accessibilityRole="tab"
          accessibilityLabel="Tickets"
          accessibilityState={{ selected: active === "trips" }}
        >
          <Text style={[styles.bottomTabIcon, active === "trips" && styles.selectedTab]}>▣</Text>
          <Text style={[styles.bottomTabText, active === "trips" && styles.selectedTab]}>
            Tickets
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: palette.background,
  },
  pageContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 18,
  },
  fill: {
    flex: 1,
  },
  homeIndicator: {
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  homeIndicatorBar: {
    width: 136,
    height: 5,
    borderRadius: 4,
    backgroundColor: "#f4f4f5",
  },
  header: {
    height: 56,
    marginHorizontal: -24,
    paddingHorizontal: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
    flexDirection: "row",
    alignItems: "center",
  },
  headerBack: {
    width: 36,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  backGlyph: {
    color: palette.text,
    fontSize: 38,
    lineHeight: 40,
    fontWeight: "400",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerRight: {
    width: 36,
    alignItems: "flex-end",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  copy: {
    color: palette.text,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  },
  label: {
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  actionButton: {
    minHeight: 52,
    borderRadius: 17,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPrimary: {
    backgroundColor: palette.coral,
  },
  actionQuiet: {
    backgroundColor: palette.surface,
  },
  actionOutline: {
    borderWidth: 1.5,
    borderColor: "#ed747d",
  },
  actionText: {
    color: palette.text,
    fontSize: 17,
    fontWeight: "700",
  },
  actionPrimaryText: {
    color: "#22242a",
  },
  actionOutlineText: {
    color: "#ed747d",
  },
  field: {
    minHeight: 72,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: palette.surface,
    gap: 4,
  },
  fieldInputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fieldInput: {
    flex: 1,
    minWidth: 0,
    color: palette.text,
    fontSize: 16,
    padding: 0,
  },
  searchIcon: {
    color: palette.muted,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: "700",
    marginRight: 12,
  },
  brandPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eaf0f3",
  },
  brandPlaceholderText: {
    color: "#53778b",
    fontSize: 10,
    fontWeight: "900",
  },
  bottomTabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
    paddingTop: 10,
    paddingBottom: 8,
  },
  bottomTab: {
    alignItems: "center",
    gap: 3,
    minWidth: 84,
  },
  bottomTabIcon: {
    color: palette.text,
    fontSize: 22,
    fontWeight: "700",
  },
  bottomTabText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: "700",
  },
  selectedTab: {
    color: palette.coral,
  },
});
