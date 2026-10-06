// EXTENSION POINT. Notifications are not built in v1 (see docs/decisions.md).
// Later, a real sink (email, Slack) implements NotificationSink and is passed
// to the agents and the dashboard. Nothing calls notify() yet.
export type NotificationEvent = {
  kind: "draft_ready" | "publish_failed";
  workspaceSlug: string;
  contentItemId?: string;
  message: string;
};

export interface NotificationSink {
  notify(event: NotificationEvent): Promise<void>;
}

export const noopNotifications: NotificationSink = {
  async notify() {
    // Intentionally empty in v1.
  },
};
