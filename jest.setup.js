// react-native loads components lazily. Load them here so compiling them
// doesn't count against the first test's timeout.
const RN = require("react-native");

for (const name of [
  "View",
  "Text",
  "TextInput",
  "Pressable",
  "ScrollView",
  "Modal",
  "Switch",
  "Image",
  "ActivityIndicator",
  "StyleSheet",
  "Animated",
]) {
  void RN[name];
}
