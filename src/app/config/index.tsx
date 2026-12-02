import { ConfigShell } from "@/components/config/ConfigShell";
import { Panel } from "@/components/Panel/Panel";
import { NavButton } from "@/components/ui/NavButton";
import { Text } from "@/components/themed-text";
import { useThemeStyles, sharedStyles } from "@/theme/styles";
import { View } from "react-native";

export default function ConfigIndexPage() {
  const themedStyles = useThemeStyles();
  return (
    <ConfigShell title="Configuration">
      <Panel style={sharedStyles.column}>
        <View style={[themedStyles.card, sharedStyles.column]}>
          <Text style={[sharedStyles.heading2, sharedStyles.leftAligned]}>
            Foot sizes
          </Text>
          <Text>Saved foot measurements.</Text>
          <View style={sharedStyles.rowWrap}>
            <NavButton href="/config/foot-sizes">Manage</NavButton>
            <NavButton href="/config/foot-sizes/new">Create new</NavButton>
          </View>
        </View>

        <View style={[themedStyles.card, sharedStyles.column]}>
          <Text style={[sharedStyles.heading2, sharedStyles.leftAligned]}>
            Yarn profiles
          </Text>
          <Text>Saved yarn manufacturers, weights and mixes.</Text>
          <View style={sharedStyles.rowWrap}>
            <NavButton href="/config/yarn-profiles">Manage</NavButton>
            <NavButton href="/config/yarn-profiles/new">Create new</NavButton>
          </View>
        </View>
      </Panel>
    </ConfigShell>
  );
}
