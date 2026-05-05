import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaPaperPlane, FaTimes } from 'react-icons/fa';

const ChatModal = ({ contract, onClose }) => {
    const { user } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();

    const fetchMessages = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`/api/messages/${contract._id}`, config);
            setMessages(data);

            // Mark as read if there are messages for us
            if (data.some(m => m.receiver._id === user._id && !m.isRead)) {
                await axios.put(`/api/messages/${contract._id}/read`, {}, config);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, [contract._id]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const receiverId = user.role === 'client' ? contract.freelancer._id : contract.client._id;
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.post('/api/messages', {
                receiverId,
                contractId: contract._id,
                content: newMessage
            }, config);

            setMessages([...messages, data]);
            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered modal-lg chat-modal-dialog">
                <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                    <div className="modal-header bg-primary text-white p-4">
                        <div className="d-flex align-items-center">
                            <div className="bg-white rounded-circle p-2 me-3 text-primary d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                <span className="fw-bold">{user.role === 'client' ? contract.freelancer?.name?.charAt(0) : contract.client?.name?.charAt(0)}</span>
                            </div>
                            <div>
                                <h5 className="modal-title fw-bold mb-0">
                                    Chat with {user.role === 'client' ? contract.freelancer?.name : contract.client?.name}
                                </h5>
                                <p className="small mb-0 opacity-75">{contract.job?.title}</p>
                            </div>
                        </div>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-4 bg-light chat-modal-body" style={{ height: '450px', overflowY: 'auto' }}>
                        {loading ? (
                            <div className="d-flex justify-content-center align-items-center h-100">
                                <div className="spinner-border text-primary"></div>
                            </div>
                        ) : messages.length > 0 ? (
                            <div className="d-flex flex-column gap-3">
                                {messages.map((msg) => (
                                    <div
                                        key={msg._id}
                                        className={`d-flex ${msg.sender._id === user._id ? 'justify-content-end' : 'justify-content-start'}`}
                                    >
                                        <div
                                            className={`p-3 rounded-4 shadow-sm`}
                                            style={{
                                                maxWidth: '75%',
                                                backgroundColor: msg.sender._id === user._id ? '#0d6efd' : '#fff',
                                                color: msg.sender._id === user._id ? 'white' : '#212529',
                                                borderRadius: msg.sender._id === user._id ? '20px 20px 0 20px' : '20px 20px 20px 0'
                                            }}
                                        >
                                            <div className={`${msg.sender._id === user._id ? 'text-white' : ''}`}>
                                                {msg.content}
                                            </div>
                                            <div
                                                className={`small mt-1 mt-1 opacity-75 ${msg.sender._id === user._id ? 'text-white text-end' : 'text-muted text-start'}`}
                                                style={{ fontSize: '0.75rem' }}
                                            >
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={scrollRef} />
                            </div>
                        ) : (
                            <div className="d-flex flex-column justify-content-center align-items-center h-100 text-muted">
                                <p>No messages yet. Start the conversation!</p>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer p-3 bg-white border-top">
                        <form onSubmit={handleSendMessage} className="w-100">
                            <div className="input-group chat-modal-input-group">
                                <input
                                    type="text"
                                    className="form-control border-0 bg-light p-3 rounded-start-pill"
                                    placeholder="Type your message here..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button
                                    className="btn btn-primary px-4 rounded-end-pill d-flex align-items-center gap-2"
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                >
                                    <span>Send</span>
                                    <FaPaperPlane size={14} />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatModal;
