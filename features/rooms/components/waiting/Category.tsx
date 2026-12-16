import { Pressable, Text, View } from "react-native";

interface CategoryProps {
  category: string;
  subcategories: readonly string[];
  selectedSubcategories: string[];
  onSubcategoryPress: (subcategory: string) => void;
  disabled?: boolean;
}

export default function Category({
  category,
  subcategories,
  selectedSubcategories,
  onSubcategoryPress,
  disabled = false,
}: CategoryProps) {
  return (
    <View className="mb-5">
      <Text className="mb-3 text-base font-semibold capitalize text-[#3B2428]">
        {category}
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {subcategories.map((subcategory) => {
          const isSelected = selectedSubcategories.includes(subcategory);

          return (
            <Pressable
              accessibilityLabel={`Select ${subcategory}`}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected: isSelected }}
              className={`min-h-11 min-w-24 items-center justify-center rounded-xl border px-3 ${
                isSelected
                  ? "border-[#3B2428] bg-[#3B2428]"
                  : "border-[#3B2428]/40 bg-white/30"
              }`}
              disabled={disabled}
              key={subcategory}
              onPress={() => onSubcategoryPress(subcategory)}
            >
              <Text
                className={`text-sm font-semibold capitalize ${
                  isSelected ? "text-[#F8E8D2]" : "text-[#3B2428]"
                }`}
              >
                {subcategory}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
