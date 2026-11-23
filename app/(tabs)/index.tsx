import { router } from "expo-router";
import { Bell } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeTab() {
  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <View className="flex-1 px-6 pb-28">
        <View className="h-14 flex-row items-center justify-end">
          <TouchableOpacity
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            className="h-12 w-12 items-center justify-center "
          >
            <Bell color="#3B2428" size={30} strokeWidth={1.8} />
            <View className="absolute right-2 top-1 h-3 w-3 rounded-full bg-[#F8E8D2] border border-[#3B2428]" />
          </TouchableOpacity>
        </View>

        <View className="flex-1 items-center justify-center">
          <View className="flex justify-center pb-10">
            <Text className="mb-3 text-center text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
              Gather around
            </Text>
            <Text className="text-center text-[64px] font-bold lowercase leading-[72px] tracking-[-3px] text-[#3B2428]">
              sahra
            </Text>
            <Text className="mt-3 text-center text-base text-[#582F31]">
              Your next game night starts here.
            </Text>
          </View>

          <View className="gap-4 w-full">
            <TouchableOpacity
              onPress={() => router.push("/create")}
              className="min-h-16 flex-row items-center justify-center rounded-2xl bg-[#F8E8D2] border border-[#3B2428] px-5"
            >
              <Text className="text-lg font-semibold text-[#3B2428]">
                Create room
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => router.push("/join")}
              className="min-h-16 flex-row items-center justify-center rounded-2xl border border-[#3B2428] bg-[#B9534D] px-5"
            >
              <Text className="text-lg font-semibold text-[#FFF4E4]">
                Join a room
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
