import { useEffect, useState, useContext, useRef, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import { io } from "socket.io-client";
import API from "../api";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

const idOf = (x) => (x && typeof x === "object" ? x._id : x);

const Chat = () => {
  const { user, logout } = useContext(AuthContext);
  const myId = user?._id ?? user?.id;

  const socketRef = useRef(null);
  const scrollRef = useRef(null);
  const selectedUserIdRef = useRef(null);

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [chatLog, setChatLog] = useState([]);
  const [notification, setNotification] = useState({});

  const navigate = useNavigate();

  // Keep latest selected user id in a ref for socket handlers
  useEffect(() => {
    selectedUserIdRef.current = selectedUser?._id ?? null;
  }, [selectedUser]);

  // Connect socket once per myId
  useEffect(() => {
    if (!myId) return;

    const s = io("http://localhost:5000", { query: { userId: myId } });
    socketRef.current = s;

    const onReceive = (data) => {
      const selectedUserId = selectedUserIdRef.current;
      const senderId = idOf(data.sender);

      // If I'm currently viewing that sender, append + mark read immediately
      if (selectedUserId && String(senderId) === String(selectedUserId)) {
        setChatLog((prev) => [...prev, { ...data, read: true }]);

        // Mark messages from sender -> me as read on server
        API.put(`/messages/read/${senderId}`).catch(console.error);

        // Notify sender that I read them (payload naming depends on your backend)
        s.emit("mark_as_read", { senderId, receiverId: myId });
      } else {
        // Otherwise increase notification badge
        setNotification((prev) => ({
          ...prev,
          [senderId]: (prev[senderId] || 0) + 1,
        }));
      }
    };

    const onConfirmed = (confirmation) => {
      setChatLog((prev) =>
        prev.map((msg) =>
          String(msg._id) === String(confirmation.tempId)
            ? { ...msg, _id: confirmation.realId, status: "sent" }
            : msg,
        ),
      );
    };

    // Handle read receipts from server:
    // Supports payloads like:
    //   { readBy }
    //   { readerId }
    //   { senderId, receiverId }
    const onMessagesRead = (payload) => {
      const selectedUserId = selectedUserIdRef.current;
      if (!selectedUserId) return;

      const readBy =
        payload?.readBy ?? payload?.readerId ?? payload?.receiverId;
      const senderIdFromPayload = payload?.senderId;

      // If backend sends senderId/receiverId, ensure *I* was sender and selected user was receiver
      if (senderIdFromPayload && String(senderIdFromPayload) !== String(myId))
        return;

      // Only update if the reader is the user I'm currently chatting with
      if (!readBy || String(readBy) !== String(selectedUserId)) return;

      setChatLog((prev) =>
        prev.map((msg) => {
          const senderId = idOf(msg.sender);
          const receiverId = idOf(msg.receiver);

          // Mark only MY messages to that user as read
          return String(senderId) === String(myId) &&
            String(receiverId) === String(readBy)
            ? { ...msg, read: true }
            : msg;
        }),
      );
    };

    s.on("receive_message", onReceive);
    s.on("message_confirmed", onConfirmed);
    s.on("messages_read", onMessagesRead);

    return () => {
      s.off("receive_message", onReceive);
      s.off("message_confirmed", onConfirmed);
      s.off("messages_read", onMessagesRead);
      s.close();
      socketRef.current = null;
    };
  }, [myId]);

  // Scroll to bottom on new messages
  const [hasScrolledInit, setHasScrolledInit] = useState(false);

  useEffect(() => {
    if (chatLog.length > 0) {
      if (!hasScrolledInit) {
        scrollRef.current?.scrollIntoView({ behavior: "auto" });
        setHasScrolledInit(true);
      } else {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [chatLog, hasScrolledInit]);

  // Reset initial scroll flag when user changes
  useEffect(() => {
    setHasScrolledInit(false);
  }, [selectedUser]);

  // Load history (with stale-request guard) and avoid overwriting read states
  useEffect(() => {
    const selectedId = selectedUser?._id;
    if (!selectedId || !myId) return;

    let cancelled = false;

    (async () => {
      try {
        setChatLog([]);
        const { data } = await API.get(`/messages/${selectedId}`);
        if (cancelled) return;

        // Make sure history has consistent status + avoid read glitches
        const normalized = data.map((m) => {
          const senderId = idOf(m.sender);
          const receiverId = idOf(m.receiver);

          return {
            ...m,
            status: "sent",
            // If these are messages FROM selected user TO me, and we just opened the chat,
            // treat them as read locally (prevents UI flip-flop).
            read:
              String(senderId) === String(selectedId) &&
              String(receiverId) === String(myId)
                ? true
                : m.read,
          };
        });

        setChatLog(normalized);
      } catch (err) {
        if (!cancelled) console.error("Failed to load history", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedUser, myId]);

  // Initialize sidebar users + initial notifications
  useEffect(() => {
    if (!myId) return;

    (async () => {
      try {
        const res = await API.get("/auth/users");
        const data = res.data;

        const otherUsers = data.filter((u) => String(u._id) !== String(myId));

        const initialNotifications = {};
        for (const u of otherUsers) {
          if (u.unreadCount > 0) initialNotifications[u._id] = u.unreadCount;
        }

        setNotification(initialNotifications);
        setUsers(otherUsers);
      } catch (err) {
        console.error("Error initializing sidebar:", err);
      }
    })();
  }, [myId]);

  const handleSendMessage = useCallback(
    (text) => {
      const s = socketRef.current;
      const selectedId = selectedUser?._id;

      if (!s || !s.connected) return;
      if (!text?.trim() || !selectedId || !myId) return;

      const tempId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      const msgData = {
        _id: tempId,
        sender: myId,
        receiver: selectedId,
        text,
        createdAt: new Date().toISOString(),
        status: "sending",
        read: false,
      };

      setChatLog((prev) => [...prev, msgData]);
      s.emit("send_message", { ...msgData, tempId });
    },
    [selectedUser, myId],
  );

  const handleUserSelect = useCallback(
    async (selected) => {
      const s = socketRef.current;
      const selectedId = selected?._id;

      setSelectedUser(selected);

      // clear badge locally
      setNotification((prev) => {
        const { [selectedId]: _ignored, ...rest } = prev;
        return rest;
      });

      try {
        // Mark messages from selected -> me as read on server
        await API.put(`/messages/read/${selectedId}`);

        // Notify selected user (server should forward to them)
        s?.emit("mark_as_read", { senderId: selectedId, receiverId: myId });
      } catch (err) {
        console.error("Failed to mark messages as read", err);
      }
    },
    [myId],
  );

  const handleLogout = useCallback(() => {
    logout();
    navigate("/");
  }, [logout, navigate]);

  return (
    <div className="chat-layout">
      <Sidebar
        users={users}
        selectedUser={selectedUser}
        onSelect={handleUserSelect}
        notification={notification}
        onLogout={handleLogout}
      />

      {selectedUser ? (
        <ChatWindow
          selectedUser={selectedUser}
          chatLog={chatLog}
          user={user}
          scrollRef={scrollRef}
          onSendMessage={handleSendMessage}
          // Optional: pass myId if you want to compute isOwnMessage in children reliably
          myId={myId}
        />
      ) : (
        <div className="no-chat">Select a user to start chatting</div>
      )}
    </div>
  );
};

export default Chat;
