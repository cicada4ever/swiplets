import {
  BottomSheet,
  Button,
  Form,
  HStack,
  Host,
  List,
  NavigationStack,
  ProgressView,
  Section,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
} from "@expo/ui/swift-ui";
import {
  buttonStyle,
  disabled,
  labelStyle,
  navigationTitle,
} from "@expo/ui/swift-ui/modifiers";
import { useEffect, useState } from "react";
import { dataDirectory } from "@swipt/api/file-system";
import { actions, exit } from "@swipt/api/swiplet";

import type extension from "./extension";
import type { InstalledApplication } from "@swipt/api/ios/device";

const { listInstalledApps, launchApp } = actions<typeof extension>();
const favoritesFile = dataDirectory.file("favorites.json");

const preferredApps = [
  ["appstore"],
  ["letterboxd"],
  ["clock"],
  ["camera"],
  ["serializd", "serialized"],
  ["github"],
  ["calculator"],
  ["ashell", "a-shell"],
];

function normalized(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function defaultFavorites(apps: InstalledApplication[]) {
  return preferredApps.flatMap((aliases) => {
    const match = apps.find((app) =>
      aliases.some((alias) => normalized(app.name).includes(alias)),
    );
    return match ? [match.bundleId] : [];
  });
}

function symbolFor(app: InstalledApplication) {
  const name = normalized(app.name);
  if (name.includes("appstore")) return "app.fill";
  if (name.includes("letterboxd")) return "film";
  if (name === "clock") return "clock.fill";
  if (name.includes("camera")) return "camera.fill";
  if (name.includes("serializ")) return "tv.fill";
  if (name.includes("github")) return "chevron.left.forwardslash.chevron.right";
  if (name.includes("calculator")) return "calculator.fill";
  if (name.includes("ashell")) return "terminal.fill";
  return "app.fill";
}

export default function App() {
  const [apps, setApps] = useState<InstalledApplication[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [launching, setLaunching] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const installed = await listInstalledApps();
      if (!active) return;

      const sorted = [...installed].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      setApps(sorted);

      let saved: string[] | null = null;
      try {
        const parsed: unknown = JSON.parse(await favoritesFile.text());
        if (
          Array.isArray(parsed) &&
          parsed.every((item) => typeof item === "string")
        ) {
          saved = parsed;
        }
      } catch {
        // First launch: use the requested favorites that are installed.
      }

      if (active) {
        setFavoriteIds(saved ?? defaultFavorites(sorted));
        setReady(true);
      }
    };

    load().catch((error: Error) => {
      reportError(error);
      if (active) setReady(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const saveFavorites = (next: string[]) => {
    setFavoriteIds(next);
    favoritesFile.write(JSON.stringify(next)).catch(reportError);
  };

  const toggleFavorite = (bundleId: string) => {
    const next = favoriteIds.includes(bundleId)
      ? favoriteIds.filter((id) => id !== bundleId)
      : [...favoriteIds, bundleId];
    saveFavorites(next);
  };

  const openApp = async (app: InstalledApplication) => {
    setLaunching(app.bundleId);
    try {
      await launchApp({ bundleId: app.bundleId });
    } catch (error) {
      reportError(error);
    } finally {
      setLaunching(null);
    }
  };

  const favorites = apps.filter((app) => favoriteIds.includes(app.bundleId));
  const rows: InstalledApplication[][] = [];
  for (let index = 0; index < favorites.length; index += 2) {
    rows.push(favorites.slice(index, index + 2));
  }

  return (
    <Host style={{ flex: 1 }}>
      <NavigationStack>
        <Toolbar modifiers={[navigationTitle("Favorite Apps")]}>
          <Form>
            <Section
              header={
                <HStack>
                  <Text>Favorites</Text>
                  <Spacer />
                  <Button
                    label="Manage"
                    systemImage="slider.horizontal.3"
                    onPress={() => setEditing(true)}
                    modifiers={[labelStyle("titleAndIcon")]}
                  />
                </HStack>
              }
            >
              {!ready ? (
                <ProgressView />
              ) : rows.length === 0 ? (
                <Text>Choose apps with Manage to build your launch grid.</Text>
              ) : (
                rows.map((row, index) => (
                  <HStack key={index}>
                    {row.map((app) => (
                      <Button
                        key={app.bundleId}
                        label={app.name}
                        systemImage={symbolFor(app)}
                        onPress={() => openApp(app)}
                        modifiers={[
                          buttonStyle("bordered"),
                          disabled(launching !== null),
                        ]}
                      />
                    ))}
                    {row.length === 1 ? <Spacer /> : null}
                  </HStack>
                ))
              )}
              {launching !== null ? <ProgressView /> : null}
            </Section>
          </Form>
          <Toolbar.Content>
            <ToolbarItem placement="topBarLeading">
              <Button
                label="Back"
                systemImage="chevron.left"
                onPress={exit}
              />
            </ToolbarItem>
            <ToolbarItem placement="topBarTrailing">
              <Button
                label="Manage Apps"
                systemImage="slider.horizontal.3"
                onPress={() => setEditing(true)}
                modifiers={[labelStyle("iconOnly")]}
              />
            </ToolbarItem>
          </Toolbar.Content>
        </Toolbar>

        <BottomSheet isPresented={editing} onIsPresentedChange={setEditing}>
          <NavigationStack>
            <Toolbar modifiers={[navigationTitle("Choose Apps")]}>
              <List>
                {apps.map((app) => {
                  const selected = favoriteIds.includes(app.bundleId);
                  return (
                    <Button
                      key={app.bundleId}
                      label={app.name}
                      systemImage={
                        selected ? "checkmark.circle.fill" : "circle"
                      }
                      onPress={() => toggleFavorite(app.bundleId)}
                      modifiers={[buttonStyle("plain")]}
                    />
                  );
                })}
              </List>
              <Toolbar.Content>
                <ToolbarItem placement="confirmationAction">
                  <Button
                    label="Done"
                    onPress={() => setEditing(false)}
                  />
                </ToolbarItem>
              </Toolbar.Content>
            </Toolbar>
          </NavigationStack>
        </BottomSheet>
      </NavigationStack>
    </Host>
  );
}
