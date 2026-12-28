import * as device from "@swipt/api/ios/device";
import {
  defineAction,
  defineExtension,
  type Schema,
} from "@swipt/api/swiplet";

const bundleIdSchema: Schema<{ bundleId: string }> = {
  "~standard": {
    version: 1,
    vendor: "favorite-apps",
    validate(value) {
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        return { issues: [{ message: "expected an object with bundleId" }] };
      }

      const bundleId = (value as Record<string, unknown>).bundleId;
      if (typeof bundleId !== "string" || bundleId.trim() === "") {
        return {
          issues: [
            { message: "expected a non-empty bundle identifier", path: ["bundleId"] },
          ],
        };
      }

      return { value: { bundleId: bundleId.trim() } };
    },
    jsonSchema: {
      input: () => ({
        type: "object",
        properties: {
          bundleId: {
            type: "string",
            description: "The installed application's bundle identifier.",
          },
        },
        required: ["bundleId"],
        additionalProperties: false,
      }),
      output: () => ({ type: "null" }),
    },
  },
};

export default defineExtension({
  actions: {
    listInstalledApps: defineAction({
      title: "List Installed Apps",
      description: "Returns the applications installed on this iPhone.",
      run: () => device.installedApplications(),
    }),

    launchApp: defineAction({
      title: "Launch App",
      description: "Opens an installed application by its bundle identifier. Expose this action in Shortcuts so it can be added to the Home Screen, Control Center, or Lock Screen.",
      expose: ["shortcuts"],
      input: bundleIdSchema,
      run: ({ bundleId }, { signal }) =>
        device.launchApplication(bundleId, { signal }),
    }),
  },
});
