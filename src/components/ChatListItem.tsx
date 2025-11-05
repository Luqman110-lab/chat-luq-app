import { User } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface ChatListItemProps {
  otherUser: User;
  lastMessage?: string;
  lastMessageAt?: string;
  onClick: () => void;
}

export default function ChatListItem({
  otherUser,
  lastMessage,
  lastMessageAt,
  onClick,
}: ChatListItemProps) {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-200 transition"
    >
      {/* Avatar */}
      <div className="relative">
        <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-lg">
          {otherUser.display_name.charAt(0).toUpperCase()}
        </div>
        {otherUser.is_online && (
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-gray-900 truncate">
            {otherUser.display_name}
          </h3>
          {lastMessageAt && (
            <span className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(lastMessageAt), {
                addSuffix: true,
              })}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600 truncate">
          {lastMessage || 'No messages yet'}
        </p>
      </div>
    </div>
  );
}
