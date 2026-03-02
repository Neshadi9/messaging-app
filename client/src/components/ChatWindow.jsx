import React from "react";
import MessageInput from "./MessageInput";
import MessageItem from "./MessageItem";
import { formatHeaderDate } from "../utils/dateFormatter";

const ChatWindow = ({
  selectedUser,
  chatLog,
  scrollRef,
  onSendMessage,
  myId,
}) => {
  if (!selectedUser) {
    return <div className="no-chat">Select a user to start chatting</div>;
  }

  const filteredMessages = chatLog.filter(
    (m) =>
      String(m.sender?._id || m.sender) === String(selectedUser._id) ||
      String(m.receiver?._id || m.receiver) === String(selectedUser._id),
  );

  return (
    <div className="chat-window">
      <div className="chat-header">Chatting with {selectedUser.username}</div>

      <div className="message-area">
        <div style={{ marginTop: "auto" }} />
        {filteredMessages.map((m, i) => {
          const prevMsg = filteredMessages[i - 1];
          const showDateHeader =
            !prevMsg ||
            new Date(m.createdAt).toDateString() !==
              new Date(prevMsg.createdAt).toDateString();

          return (
            <React.Fragment key={m._id || i}>
              {showDateHeader && (
                <div className="date-separator">
                  <span>{formatHeaderDate(m.createdAt)}</span>
                </div>
              )}

              <MessageItem message={m} myId={myId} />
            </React.Fragment>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <MessageInput onSend={onSendMessage} selectedUser={selectedUser} />
    </div>
  );
};

export default ChatWindow;
