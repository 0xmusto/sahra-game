import { Text, View } from "react-native";

import { categories } from "../../data/categories";
import Category from "./Category";
import { useRoom } from "../../context/RoomContext";

export default function CreateRoomCategories() {
  const { selectedSubcategories, toggleSubcategory, isHost } = useRoom();

  return (
    <View className="mt-8 rounded-[28px] border border-[#3B2428] bg-[#F8E8D2] p-5">
      <Text className="mb-5 text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
        Categories
      </Text>
      {Object.entries(categories).map(([category, subcategories]) => (
        <Category
          key={category}
          category={category}
          onSubcategoryPress={toggleSubcategory}
          selectedSubcategories={selectedSubcategories}
          subcategories={subcategories}
          disabled={!isHost}
        />
      ))}
    </View>
  );
}
