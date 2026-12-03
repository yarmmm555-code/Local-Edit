(function (exports) {
  const { registerCommand } = vendetta.commands;
  const { findByStoreName } = vendetta.metro;
  const FluxDispatcher = vendetta.metro.common.FluxDispatcher;
  const MessageStore = findByStoreName("MessageStore");
  const SelectedChannelStore = findByStoreName("SelectedChannelStore");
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
      execute: (args, ctx) => {
        try {
          const text = (args.find(a => a.name === "text") || {}).value;
          let id = (args.find(a => a.name === "id") || {}).value;
          const channel_id = (ctx && ctx.channel && ctx.channel.id) || SelectedChannelStore.getChannelId();
          id = id ? String(id).replace(/\D/g, "") : "";
          if (!id) {
            const all = MessageStore.getMessages(channel_id);
            const arr = all.toArray ? all.toArray() : (all._array || []);
            const last = arr[arr.length - 1];
            if (!last) return { content: "ما لقيت رسائل بالقناة " + channel_id };
            id = last.id;
          }
          const msg = MessageStore.getMessage(channel_id, id);
          if (!msg) return { content: "ما لقيت الرسالة | id=" + id + " | channel=" + channel_id };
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
