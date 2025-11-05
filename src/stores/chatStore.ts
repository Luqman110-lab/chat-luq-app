import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Conversation, Message, User } from '../types';

interface ChatState {
  conversations: Conversation[];
  users: Map<string, User>;
  loading: boolean;
  loadConversations: (userId: string) => Promise<void>;
  loadUsers: () => Promise<void>;
  createConversation: (
    participant1: string,
    participant2: string
  ) => Promise<string>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  users: new Map(),
  loading: false,

  loadUsers: async () => {
    try {
      const { data, error } = await supabase.from('users').select('*');

      if (error) throw error;

      const usersMap = new Map<string, User>();
      data?.forEach((user) => {
        usersMap.set(user.id, user);
      });

      set({ users: usersMap });
    } catch (error) {
      console.error('Error loading users:', error);
    }
  },

  loadConversations: async (userId: string) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      set({ conversations: data || [], loading: false });

      // Subscribe to real-time updates
      const channel = supabase
        .channel('conversations')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'conversations',
            filter: `participant_1=eq.${userId}`,
          },
          () => {
            get().loadConversations(userId);
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'conversations',
            filter: `participant_2=eq.${userId}`,
          },
          () => {
            get().loadConversations(userId);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (error) {
      console.error('Error loading conversations:', error);
      set({ loading: false });
    }
  },

  createConversation: async (participant1: string, participant2: string) => {
    try {
      // Check if conversation already exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .or(
          `and(participant_1.eq.${participant1},participant_2.eq.${participant2}),and(participant_1.eq.${participant2},participant_2.eq.${participant1})`
        )
        .single();

      if (existing) {
        return existing.id;
      }

      // Create new conversation
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          participant_1: participant1,
          participant_2: participant2,
        })
        .select()
        .single();

      if (error) throw error;

      return data.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },
}));
