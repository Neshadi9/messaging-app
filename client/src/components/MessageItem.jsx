import { formatTime } from "../utils/dateFormatter";

const idOf = (x) => (x && typeof x === "object" ? x._id : x);

const MessageItem = ({ message, myId }) => {
  const isOwnMessage = String(idOf(message.sender)) === String(myId);

  return (
    <div className={`msg ${isOwnMessage ? "sent" : "received"}`}>
      <div className="msg-content">{message.text}</div>

      <div className="msg-meta">
        <span className="msg-time">{formatTime(message.createdAt)}</span>

        {isOwnMessage && (
          <span className={`status-label ${message.read ? "read" : ""}`}>
            {!message.read
              ? message.status === "sending"
                ? "..."
                : "✓"
              : "✓✓"}
          </span>
        )}
      </div>
    </div>
  );
};

export default MessageItem;
