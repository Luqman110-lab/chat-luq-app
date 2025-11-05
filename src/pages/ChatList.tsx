import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import ChatListItem from '../components/ChatListItem';
import { LogOut, MessageSquare, Plus, Search } from 'lucide-react';

export default function ChatList() {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const {
    conversations,
    users,
    loading,
    loadConversations,
    loadUsers,
    createConversation,
  } = useChatStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);

  useEffect(() => {
    if (user) {
      loadUsers();
      loadConversations(user.id);
    }
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleStartChat = async (otherUserId: string) => {
    if (!user) return;

    try {
      const conversationId = await createConversation(user.id, otherUserId);
      navigate(`/chat/${conversationId}`);
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  // Filter available users (excluding current user and existing conversations)
  const availableUsers = Array.from(users.values()).filter((u) => {
    if (u.id === user?.id) return false;

    const hasConversation = conversations.some(
      (conv) => conv.participant_1 === u.id || conv.participant_2 === u.id
    );

    if (searchQuery) {
      return (
        !hasConversation &&
        u.display_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return !hasConversation;
  });

  return (
    <div className="min-h-screen bg-chat-bg flex flex-col">
      {/* Header */}
      <header className="bg-primary text-white p-4 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare size={28} />
            <h1 className="text-xl font-bold">ChatConnect</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm hidden sm:inline">
              Hi, {user?.display_name}!
            </span>
            <button
              onClick={handleSignOut}
              className="hover:bg-primary-light p-2 rounded-full transition"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto bg-white shadow-lg flex flex-col">
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-4">
              <MessageSquare size={64} className="text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No conversations yet
              </h3>
              <p className="text-gray-600 mb-4">
                Start a new chat to get connected!
              </p>
              <button
                onClick={() => setShowNewChat(true)}
                className="bg-primary hover:bg-primary-light text-white px-6 py-2 rounded-lg transition"
              >
                Start New Chat
              </button>
            </div>
          ) : (
            conversations
              .filter((conv) => {
                if (!searchQuery) return true;
                const otherUserId =
                  conv.participant_1 === user?.id
                    ? conv.participant_2
                    : conv.participant_1;
                const otherUser = users.get(otherUserId);
                return otherUser?.display_name
                  .toLowerCase()
                  .includes(searchQuery.toLowerCase());
              })
              .map((conversation) => {
                const otherUserId =
                  conversation.participant_1 === user?.id
                    ? conversation.participant_2
                    : conversation.participant_1;
                const otherUser = users.get(otherUserId);

                if (!otherUser) return null;

                return (
                  <ChatListItem
                    key={conversation.id}
                    otherUser={otherUser}
                    lastMessage={conversation.last_message_text}
                    lastMessageAt={conversation.last_message_at}
                    onClick={() => navigate(`/chat/${conversation.id}`)}
                  />
                );
              })
          )}
        </div>

        {/* Floating Action Button */}
        <button
          onClick={() => setShowNewChat(!showNewChat)}
          className="fixed bottom-6 right-6 bg-secondary hover:bg-primary-light text-white p-4 rounded-full shadow-lg transition transform hover:scale-110"
          title="New Chat"
        >
          <Plus size={24} />
        </button>

        {/* New Chat Modal */}
        {showNewChat && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-hidden">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">
                  Start New Chat
                </h2>
                <button
                  onClick={() => setShowNewChat(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="p-4">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none mb-4"
                />
                <div className="overflow-y-auto max-h-64">
                  {availableUsers.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">
                      No users available
                    </p>
                  ) : (
                    availableUsers.map((availableUser) => (
                      <div
                        key={availableUser.id}
                        onClick={() => {
                          handleStartChat(availableUser.id);
                          setShowNewChat(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer rounded-lg transition"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold">
                          {availableUser.display_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {availableUser.display_name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {availableUser.email}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
