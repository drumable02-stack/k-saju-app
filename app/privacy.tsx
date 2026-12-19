import { ScrollView, Linking } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Card, Label, Btn } from "../src/ui";
import copy from "../src/faceCopy.json";
import policy from "../src/privacy.json";
export default function Privacy() {
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const local = copy[lang as keyof typeof copy] ?? copy.en;
  return (
    <ScrollView
      contentContainerStyle={{
        backgroundColor: "#0E1015",
        padding: 18,
        gap: 16,
        paddingBottom: 60,
      }}
    >
      <Stack.Screen
        options={{ headerShown: true, title: "개인정보처리방침 · Privacy" }}
      />
      <Card>
        <Label bold size={20}>
          {local.ui[0]} · {local.ui[1]}
        </Label>
        <Label>{local.privacy}</Label>
      </Card>
      {[policy.ko, policy.en].map((rows) => (
        <Card key={rows[0][0]}>
          {rows.map(([title, body], i) => (
            <Label key={title}>
              <Label bold size={i ? 18 : 22}>
                {title}
              </Label>
              {"\n"}
              {body}
            </Label>
          ))}
        </Card>
      ))}
      {policy.links.map(([title, url]) => (
        <Btn key={url} title={title} on={() => Linking.openURL(url)} />
      ))}
    </ScrollView>
  );
}
