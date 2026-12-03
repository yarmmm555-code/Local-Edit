(function (exports) {
  const { registerCommand } = vendetta.commands;
  const { findByProps } = vendetta.metro;
  const FluxDispatcher = findByProps("dispatch", "subscribe");
  const MessageStore = findByProps("getMessage", "getMessages");
  const SelectedChannel = findByProps("getChannelId");
  let unregister;

  exports.onLoad = () => {
    unregister = registerCommand({
      name: "localedit",
      displayName: "localedit",
      description: "Edit a message locally",
      displayDescription: "Edit a message locally",
      applicationId: "-1",
      inputType: 1,
      type: 1,
      options: [
        { name: "id", displayName: "id", description: "Message ID",
          displayDescription: "Message ID", type: 3, required: true },
        { name: "text", displayName: "text", description: "New text",
          displayDescription: "New text", type: 3, required: true },
      ],
      execute: (args) => {
        const id = args.find(a => a.name === "id").value;
        const text = args.find(a => a.name === "text").value;
        const channel_id = SelectedChannel.getChannelId();
        const msg = MessageStore.getMessage(channel_id, id);
        if (!msg) return { content: "ما لقيت الرسالة" };
        FluxDispatcher.dispatch({
          type: "MESSAGE_UPDATE",
          message: { ...msg, content: text, channel_id },
        });
      },
    });
  };

  exports.onUnload = () => unregister?.();
  return exports;
})({});
