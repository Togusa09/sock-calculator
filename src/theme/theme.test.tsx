import { AppText } from "@/components/themed-text";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useFieldControlStyle, useThemeStyles } from "@/theme/styles";
import { render } from "@testing-library/react-native";
import { TextInput, View } from "react-native";

jest.mock("@/hooks/use-color-scheme", () => ({
  useColorScheme: jest.fn(),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function ThemedSurface() {
  const fieldControl = useFieldControlStyle();
  const styles = useThemeStyles();

  return (
    <View testID="card" style={styles.card}>
      <AppText>Theme label</AppText>
      <TextInput testID="field" style={fieldControl} />
    </View>
  );
}

describe("system color themes", () => {
  beforeEach(() => {
    jest.mocked(useColorScheme).mockReturnValue("light");
  });

  it("uses the light palette when the system is in light mode", async () => {
    const { getByText, getByTestId } = await render(<ThemedSurface />);

    expect(getByText("Theme label")).toHaveStyle({
      color: "#24231f",
    });
    expect(getByTestId("card")).toHaveStyle({
      backgroundColor: "#fffdf8",
      borderColor: "#ddd8ca",
    });
    expect(getByTestId("field")).toHaveStyle({
      backgroundColor: "#faf8f2",
      color: "#24231f",
    });
  });

  it("uses the dark palette when the system is in dark mode", async () => {
    jest.mocked(useColorScheme).mockReturnValue("dark");
    const { getByText, getByTestId } = await render(<ThemedSurface />);

    expect(getByText("Theme label")).toHaveStyle({
      color: "#f2efe9",
    });
    expect(getByTestId("card")).toHaveStyle({
      backgroundColor: "#24231f",
      borderColor: "#4a453e",
    });
    expect(getByTestId("field")).toHaveStyle({
      backgroundColor: "#302e2a",
      color: "#f2efe9",
    });
  });
});
