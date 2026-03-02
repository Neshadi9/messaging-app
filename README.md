NexusChat: Real-Time Fullstack Messaging
Description:
  A modern, responsive chat application built with the MERN stack and Socket.io, featuring real-time synchronization, persistent notifications, and Telegram-inspired UI/UX.

KEY FEATURES
  Real-Time Handshake:
    Instant message delivery and receipt confirmation using Socket.io.
  Persistent Notifications:
    Unread message counts are synchronized with MongoDB, ensuring data stays visible even after a page refresh.
  Advanced Read Receipts:
    "..." Sending status
    "✓" Delivered to server
    "✓✓" Read by recipient (updates in real-time)
  Smart Date Grouping:
    Telegram-style sticky date headers (Today, Yesterday, Specific Dates) for better conversation readability.
  Bottom-Up UX:
    Messages stack from the bottom up to mimic the natural feel of mobile messaging apps like WhatsApp.

TECH STACK
  Frontend:
    React.js (Hooks, Context API, Refs)
    Socket.io-client
    CSS3 (Flexbox, Sticky positioning)

  Backend:
    Node.js & Express
    MongoDB & Mongoose
    Socket.io (Rooms & Event Handling)

LOGICAL HIGHLIGHTS
  Optimized Socket Listeners:
    We utilize useRef to track the selectedUserId within socket listeners. This prevents "stale closures," ensuring the app always knows whether an incoming message should trigger a notification or be appended to the active chat log.
  Read Receipt Handshake:
    The app uses a 3-way handshake for read receipts:
      Recipient opens chat -> Emits 'mark_as_read'.
      Server updates DB -> Broadcasts 'messages_read' to the original sender.
      Sender receives event -> Updates UI ticks from "✓" to "✓✓".
