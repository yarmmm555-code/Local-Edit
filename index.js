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
        { name: "text", displayName: "text", description: "New text",
          displayDescription: "New text", type: 3, required: true },
        { name: "id", displayName: "id", description: "Message ID (empty = last message)",
          displayDescription: "Message ID (empty = last message)", type: 3, required: false },
      ],
      execute: (args) => {
        try {
          const text = (args.find(a => a.name === "text") || {}).value;
          let id = (args.find(a => a.name === "id") || {}).value;
          const channel_id = SelectedChannel.getChannelId();
          if (id) id = String(id).trim();
          if (!id) {
            const all = MessageStore.getMessages(channel_id);
            const arr = all.toArray ? all.toArray() : all._array;
            const last = arr && arr[arr.length - 1];
            if (!last) return { content: "ما لقيت رسائل بالقناة" };
            id = last.id;
          }
          const msg = MessageStore.getMessage(channel_id, id);
          if (!msg) return { content: "ما لقيت الرسالة، تأكد من الـ ID وإنك في نفس القناة" };
          FluxDispatcher.dispatch({
            type: "MESSAGE_UPDATE",
            message: { id, channel_id, content: text },
          });
          return { content: "تم التعديل محليًا" };
        } catch (e) {
          return { content: "خطأ: " + e.message };
        }
      },
    });
  };

  exports.onUnload = () => unregister && unregister();
  return exports;
})({});
