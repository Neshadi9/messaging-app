const Sidebar = ({ users, selectedUser, onSelect, notification, onLogout }) => {
    return (
        <div className="sidebar">
            <h3>Chats</h3>
            <div className="user-list">
                {users.map((u) => (
                    <div
                        key={u._id}
                        className={`user-item ${selectedUser?._id === u._id ? 'active' : ''}`}
                        onClick={() => onSelect(u)}
                    >
                        <div className="user-avatar">
                            <div className="avatar-placeholder">
                                {u.username.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <span className="username">{u.username}</span>
                        {notification[u._id] > 0 && (
                        <div className="unread-badge">{notification[u._id]}</div>
                    )}
                    </div>
                ))}
            </div>
            <button className="logout-btn" onClick={onLogout}>
                Logout
            </button>
        </div>
    );
};

export default Sidebar;