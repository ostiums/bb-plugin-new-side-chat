import {
  definePluginApp,
  experimental_showErrorToast,
  ThreadChat,
  type ExperimentalThreadActionTabProps,
  type PluginCommandContext,
} from "@get-bb/plugin-sdk/app";
import { z } from "zod";

const sendToMainTitle = "Send to main thread";
const title = "New Side Chat";
const tab = {
  id: "side-chat",
  context: { kind: "thread" },
  availability: "action",
} as const;
const chatSchema = z.object({ threadId: z.string().min(1) });

const tabSchema = chatSchema.extend({ sourceThreadId: z.string().min(1) });

async function openSideChat({
  threadId,
  sdk,
  panel,
}: Pick<PluginCommandContext, "threadId" | "sdk" | "panel">) {
  if (threadId === null) return;

  try {
    const chat = await sdk.plugins.callRpc({
      pluginId: "side-chat",
      method: "createSideChat",
      input: { sourceThreadId: threadId, anchorText: "" },
      outputSchema: chatSchema,
    });
    const params = { ...chat, sourceThreadId: threadId };
    if (!panel.openTab({ tab, title: "Side chat", params })) {
      throw new Error("The current view could not open the side chat.");
    }
  } catch (error) {
    experimental_showErrorToast({
      error,
      fallbackMessage: "Could not start side chat",
    });
  }
}

function SideChatPanel({ params, threadId }: ExperimentalThreadActionTabProps) {
  const chat = tabSchema.safeParse(params);
  if (!chat.success || chat.data.sourceThreadId !== threadId) {
    return <p role="alert">Open this side chat from its original thread.</p>;
  }
  const { threadId: sideChatThreadId, sourceThreadId } = chat.data;

  return (
    <ThreadChat
      threadId={sideChatThreadId}
      variant="compact"
      layout="contained"
      permissionPolicy="editable"
      className="h-full min-h-0"
      experimental_messageActions={[
        {
          id: "send-to-main",
          title: sendToMainTitle,
          icon: "ArrowTurnBackward",
          experimental_item: ({ message, sdk }) => {
            const text = message.text.trim();
            if (message.role !== "assistant" || !text) return null;
            return {
              label: sendToMainTitle,
              async run() {
                try {
                  await sdk.threads.send({
                    threadId: sourceThreadId,
                    mode: "queue-if-active",
                    input: [{ type: "text", text, mentions: [] }],
                    senderThreadId: sideChatThreadId,
                  });
                } catch (error) {
                  experimental_showErrorToast({
                    error,
                    fallbackMessage: "Could not send to main thread",
                  });
                }
              },
            };
          },
        },
      ]}
    />
  );
}

export default definePluginApp((app) => {
  app.commands.register({
    id: "new-side-chat",
    title,
    defaultShortcut: { key: "t", alt: true },
    isAvailable: ({ threadId }) => threadId !== null,
    run: openSideChat,
  });
  app.slots.experimental_tab({
    ...tab,
    title,
    icon: "SideChat",
    layout: "flush",
    component: SideChatPanel,
    run: openSideChat,
  });
});
