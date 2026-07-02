import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api';
import { useAuth } from '../AuthContext';

const getSocketUrl = () => import.meta.env.VITE_API_URL || '';

const renderBadge = (online) => (
  <span className={`status-pill ${online ? 'online' : 'offline'}`}>{online ? 'Online' : 'Offline'}</span>
);

const sanitize = (text) => text?.trim();

const ChatPage = () => {
  const { user, logout, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [activeDM, setActiveDM] = useState(null);
  const [messages, setMessages] = useState([]);
  const [directMessages, setDirectMessages] = useState([]);
  const [typingState, setTypingState] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [roomInput, setRoomInput] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [messageText, setMessageText] = useState('');
  const [info, setInfo] = useState('');
  const typingTimeout = useRef(null);
  const scrollAnchor = useRef(null);

  const roomLabel = activeRoom ? `# ${activeRoom.name}` : activeDM ? `@ ${activeDM.username}` : 'Select a room or user';
  const chatHistory = activeRoom ? messages : directMessages;
  const activeRoomRef = useRef(activeRoom);
  const activeDMRef = useRef(activeDM);
  const userRef = useRef(user);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  useEffect(() => {
    activeDMRef.current = activeDM;
  }, [activeDM]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!token) return;

    const newSocket = io(getSocketUrl(), {
      auth: { token },
      transports: ['websocket'],
    });

    newSocket.on('connect_error', (error) => setInfo(error.message || 'Socket connection error'));
    newSocket.on('onlineUsers', (ids) => {
      setOnlineUsers(ids);
      setUsers((current) => current.map((userItem) => ({ ...userItem, online: ids.includes(userItem.id) })));
    });
    newSocket.on('roomCreated', (room) => setRooms((prev) => [...prev, room]));
    newSocket.on('roomMessage', (message) => {
      const currentRoom = activeRoomRef.current;
      if (currentRoom?.id === message.roomId) {
        setMessages((prev) => [...prev, message]);
      }
    });
    newSocket.on('directMessage', (message) => {
      const currentDM = activeDMRef.current;
      if (currentDM?.id === message.senderId || currentDM?.id === message.recipientId) {
        setDirectMessages((prev) => [...prev, message]);
      }
      const currentUser = userRef.current;
      if (message.senderId !== currentUser?.id && currentDM?.id !== message.senderId) {
        setInfo(`New message from ${message.name}`);
      }
    });
    newSocket.on('typing', ({ roomId, senderId, name, isTyping }) => {
      const currentRoom = activeRoomRef.current;
      const currentDM = activeDMRef.current;
      const currentUser = userRef.current;
      if (roomId && currentRoom?.id === roomId && senderId !== currentUser?.id) {
        setTypingState(isTyping ? `${name} is typing...` : '');
      }
      if (!roomId && currentDM?.id === senderId && senderId !== currentUser?.id) {
        setTypingState(isTyping ? `${name} is typing...` : '');
      }
    });

    setSocket(newSocket);
    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [roomsRes, usersRes] = await Promise.all([api.get('/rooms'), api.get('/users')]);
        setRooms(roomsRes.data);
        setUsers(usersRes.data);
        if (!activeRoom && roomsRes.data.length > 0) {
          setActiveRoom(roomsRes.data[0]);
        }
      } catch (error) {
        setInfo('Unable to load chat data');
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (!activeRoom || !socket) return;
    loadRoomMessages(activeRoom.id);
    socket.emit('joinRoom', { roomId: activeRoom.id }, (response) => {
      if (response?.status !== 'ok') {
        setInfo(response?.message || 'Unable to join room');
      }
    });
  }, [activeRoom, socket]);

  useEffect(() => {
    if (!activeDM) return;
    loadDirectMessages(activeDM.id);
  }, [activeDM]);

  useEffect(() => {
    scrollAnchor.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, typingState]);

  const loadRoomMessages = async (roomId) => {
    try {
      const response = await api.get(`/messages/rooms/${roomId}`);
      setMessages(response.data);
    } catch (error) {
      setInfo('Unable to load messages for room');
    }
  };

  const loadDirectMessages = async (userId) => {
    try {
      const response = await api.get(`/messages/direct/${userId}`);
      setDirectMessages(response.data);
    } catch (error) {
      setInfo('Unable to load direct messages');
    }
  };

  const createRoom = async (event) => {
    event.preventDefault();
    if (!roomInput.trim()) {
      return setInfo('Enter a room name first');
    }
    try {
      const response = await api.post('/rooms', { name: roomInput.trim(), description: roomDescription.trim() });
      setRooms((prev) => [...prev, response.data]);
      setRoomInput('');
      setRoomDescription('');
      setInfo(`Room ${response.data.name} created`);
    } catch (error) {
      setInfo(error?.response?.data?.message || 'Unable to create room');
    }
  };

  const sendMessage = (event) => {
    event.preventDefault();
    const content = sanitize(messageText);
    if (!content || !socket) return;

    if (activeRoom) {
      socket.emit('sendRoomMessage', { roomId: activeRoom.id, content }, (response) => {
        if (response?.status === 'ok') {
          setMessages((prev) => [...prev, response.message]);
        } else {
          setInfo(response?.message || 'Unable to send message');
        }
      });
    } else if (activeDM) {
      socket.emit('sendDirectMessage', { recipientId: activeDM.id, content }, (response) => {
        if (response?.status === 'ok') {
          setDirectMessages((prev) => [...prev, response.message]);
        } else {
          setInfo(response?.message || 'Unable to send direct message');
        }
      });
    }

    setMessageText('');
    socket.emit('typing', { roomId: activeRoom?.id, recipientId: activeDM?.id, isTyping: false });
  };

  const updateTyping = (value) => {
    setMessageText(value);
    if (!socket) return;
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }
    socket.emit('typing', { roomId: activeRoom?.id, recipientId: activeDM?.id, isTyping: Boolean(value.trim()) });
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing', { roomId: activeRoom?.id, recipientId: activeDM?.id, isTyping: false });
    }, 900);
  };

  const activeRoomUsers = rooms.map((room) => ({ ...room, active: activeRoom?.id === room.id }));
  const activeContacts = users.map((other) => ({ ...other, active: activeDM?.id === other.id }));

  return (
    <main className="chat-layout">
      <aside className="sidebar room-panel">
        <div className="sidebar-header">
          <div>
            <p className="muted">Rooms</p>
            <strong>Channel list</strong>
          </div>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
        <div className="sidebar-list">
          {activeRoomUsers.map((room) => (
            <button
              key={room.id}
              className={room.active ? 'item active' : 'item'}
              onClick={() => {
                setActiveDM(null);
                setActiveRoom(room);
              }}
            >
              <span>#{room.name}</span>
              <span className="tag">{room.memberCount || 0}</span>
            </button>
          ))}
        </div>
        <form className="room-form" onSubmit={createRoom}>
          <label>
            New room
            <input value={roomInput} onChange={(e) => setRoomInput(e.target.value)} placeholder="Room name" />
          </label>
          <label>
            Description
            <input value={roomDescription} onChange={(e) => setRoomDescription(e.target.value)} placeholder="Optional" />
          </label>
          <button type="submit">Create</button>
        </form>
      </aside>

      <section className="main-panel">
        <header className="chat-header">
          <div>
            <p className="muted">Active chat</p>
            <h2>{roomLabel}</h2>
          </div>
          <div className="presence-pill">{renderBadge(activeRoom ? true : activeDM?.online)}</div>
        </header>

        <div className="chat-window">
          {chatHistory.length === 0 && <div className="empty-state">{activeRoom ? 'No messages yet in this room.' : 'Select a user to start a DM.'}</div>}
          {chatHistory.map((message) => {
            const isMine = message.userId === user.id || message.senderId === user.id;
            return (
              <div key={message.id} className={`message-row ${isMine ? 'mine' : 'other'}`}>
                <div className="message-meta">
                  <strong>{message.name || message.username}</strong>
                  <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="message-body">{message.content}</div>
                {activeDM && isMine && (
                  <div className="message-status">{message.isRead ? 'Seen' : 'Delivered'}</div>
                )}
              </div>
            );
          })}
          <div ref={scrollAnchor} />
        </div>

        <footer className="message-actions">
          <span className="typing-indicator">{typingState}</span>
          <form onSubmit={sendMessage}>
            <input
              value={messageText}
              onChange={(e) => updateTyping(e.target.value)}
              placeholder={activeRoom ? 'Send a message to the room' : 'Select a contact to send a DM'}
              disabled={!activeRoom && !activeDM}
            />
            <button type="submit" disabled={!messageText.trim() || (!activeRoom && !activeDM)}>
              Send
            </button>
          </form>
        </footer>
      </section>

      <aside className="sidebar user-panel">
        <div className="sidebar-header">
          <div>
            <p className="muted">Contacts</p>
            <strong>Direct messages</strong>
          </div>
          <span>{onlineUsers.length} online</span>
        </div>
        <div className="sidebar-list">
          {activeContacts.map((contact) => (
            <button
              key={contact.id}
              className={contact.active ? 'item active' : 'item'}
              onClick={() => {
                setActiveRoom(null);
                setActiveDM(contact);
              }}
            >
              <span>{contact.name}</span>
              {renderBadge(contact.online)}
            </button>
          ))}
        </div>
      </aside>
    </main>
  );
};

export default ChatPage;
