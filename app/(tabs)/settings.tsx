import { useState, type ReactNode } from "react";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  Gamepad2,
  Info,
  UserRound,
  Volume2,
} from "lucide-react-native";
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const iconColor = "#3B2428";

function SettingAccordion({
  title,
  description,
  icon,
  expanded,
  onPress,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  expanded: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <View className="overflow-hidden rounded-3xl border border-[#3B2428] bg-[#F8E8D2]">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        className="flex-row items-center p-5"
        onPress={onPress}
      >
        {icon}
        <View className="ml-4 flex-1">
          <Text className="font-semibold text-[#3B2428]">{title}</Text>
          <Text className="mt-1 text-sm text-[#582F31]">{description}</Text>
        </View>
        {expanded ? (
          <ChevronUp color={iconColor} size={20} />
        ) : (
          <ChevronDown color={iconColor} size={20} />
        )}
      </Pressable>
      {expanded ? (
        <View className="mx-5 h-px bg-[#3B2428]/15" />
      ) : null}
      {expanded ? <View className="px-5 pb-5 pt-3">{children}</View> : null}
    </View>
  );
}

function ToggleRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View className="flex-row items-center py-2">
      <View className="mr-3 flex-1">
        <Text className="font-medium text-[#3B2428]">{title}</Text>
        <Text className="mt-1 text-sm text-[#582F31]">{description}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        onValueChange={onValueChange}
        thumbColor={value ? "#F8E8D2" : "#FFF4E4"}
        trackColor={{ false: "#C9A99A", true: "#B9534D" }}
        value={value}
      />
    </View>
  );
}

export default function SettingsTab() {
  const [expandedSetting, setExpandedSetting] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [gameInvites, setGameInvites] = useState(true);
  const [gameUpdates, setGameUpdates] = useState(false);
  const [gameSounds, setGameSounds] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [playStyle, setPlayStyle] = useState("Casual");

  const toggleSetting = (setting: string) => {
    setExpandedSetting((current) => (current === setting ? null : setting));
  };

  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 16,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-[34px] font-bold tracking-[-1px] text-[#3B2428]">
          Settings
        </Text>
        <Text className="mt-1 text-base text-[#582F31]">
          Make game night yours.
        </Text>

        <View className="mt-8">
          <SettingAccordion
            title="Player profile"
            description="Set up your Sahra identity"
            icon={<UserRound color={iconColor} size={21} strokeWidth={1.8} />}
            expanded={expandedSetting === "profile"}
            onPress={() => toggleSetting("profile")}
          >
            <Text className="mb-2 font-semibold text-[#3B2428]">
              Player name
            </Text>
            <TextInput
              accessibilityLabel="Player name"
              className="rounded-2xl border border-[#3B2428]/30 bg-white/40 px-4 py-3 text-base text-[#3B2428]"
              onChangeText={setPlayerName}
              placeholder="Enter your name"
              placeholderTextColor="#8B6B64"
              value={playerName}
            />
            <Text className="mt-2 text-sm text-[#582F31]">
              Your name will be shown to other players.
            </Text>
          </SettingAccordion>
        </View>

        <Text className="mb-3 mt-9 text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
          Preferences
        </Text>
        <View className="gap-3">
          <SettingAccordion
            title="Notifications"
            description="Game invites and updates"
            icon={<Bell color={iconColor} size={21} strokeWidth={1.8} />}
            expanded={expandedSetting === "notifications"}
            onPress={() => toggleSetting("notifications")}
          >
            <ToggleRow
              title="Game invites"
              description="Get notified when friends invite you"
              value={gameInvites}
              onValueChange={setGameInvites}
            />
            <View className="my-2 h-px bg-[#3B2428]/15" />
            <ToggleRow
              title="Game updates"
              description="Get reminders and room activity updates"
              value={gameUpdates}
              onValueChange={setGameUpdates}
            />
          </SettingAccordion>

          <SettingAccordion
            title="Sound & haptics"
            description="Audio and touch feedback"
            icon={<Volume2 color={iconColor} size={21} strokeWidth={1.8} />}
            expanded={expandedSetting === "sound"}
            onPress={() => toggleSetting("sound")}
          >
            <ToggleRow
              title="Game sounds"
              description="Play sounds during a game"
              value={gameSounds}
              onValueChange={setGameSounds}
            />
            <View className="my-2 h-px bg-[#3B2428]/15" />
            <ToggleRow
              title="Haptic feedback"
              description="Vibrate gently for game interactions"
              value={hapticFeedback}
              onValueChange={setHapticFeedback}
            />
          </SettingAccordion>

          <SettingAccordion
            title="Game preferences"
            description="Choose how you like to play"
            icon={<Gamepad2 color={iconColor} size={21} strokeWidth={1.8} />}
            expanded={expandedSetting === "game-preferences"}
            onPress={() => toggleSetting("game-preferences")}
          >
            <Text className="font-semibold text-[#3B2428]">Play style</Text>
            <Text className="mt-1 text-sm text-[#582F31]">
              Choose the pace that feels right for you.
            </Text>
            <View className="mt-4 flex-row gap-3">
              {["Casual", "Competitive"].map((style) => {
                const selected = playStyle === style;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`flex-1 items-center rounded-2xl border px-3 py-3 ${
                      selected
                        ? "border-[#3B2428] bg-[#B9534D]"
                        : "border-[#3B2428]/30 bg-white/30"
                    }`}
                    key={style}
                    onPress={() => setPlayStyle(style)}
                  >
                    <Text
                      className={`font-semibold ${
                        selected ? "text-[#FFF4E4]" : "text-[#3B2428]"
                      }`}
                    >
                      {style}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </SettingAccordion>
        </View>

        <Text className="mb-3 mt-9 text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
          More
        </Text>
        <View className="overflow-hidden rounded-3xl border border-[#3B2428] bg-[#F8E8D2]">
          <Pressable className="flex-row items-center p-5">
            <CircleHelp color={iconColor} size={21} strokeWidth={1.8} />
            <View className="ml-4 flex-1">
              <Text className="font-semibold text-[#3B2428]">Help</Text>
              <Text className="mt-1 text-sm text-[#582F31]">
                Find answers and get support
              </Text>
            </View>
            <ChevronRight color="#8B6B64" size={19} strokeWidth={1.8} />
          </Pressable>
          <View className="mx-5 h-px bg-[#3B2428]/15" />
          <Pressable className="flex-row items-center p-5">
            <Info color={iconColor} size={21} strokeWidth={1.8} />
            <View className="ml-4 flex-1">
              <Text className="font-semibold text-[#3B2428]">About Sahra</Text>
              <Text className="mt-1 text-sm text-[#582F31]">
                Learn more about the game
              </Text>
            </View>
            <ChevronRight color="#8B6B64" size={19} strokeWidth={1.8} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
