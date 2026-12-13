export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isOutgoing: boolean;
  status: 'sent' | 'delivered' | 'read';
  type?: 'text' | 'image' | 'voice' | 'code' | 'doc';
  voiceDuration?: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  mediaUrl?: string;
  reactions?: { emoji: string; count: number }[];
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  status: 'online' | 'offline' | 'typing...';
  lastSeen?: string;
  about?: string;
  unreadCount?: number;
  pinned?: boolean;
  isGroup?: boolean;
  groupMembers?: string[];
  lastMessage: {
    text: string;
    timestamp: string;
    isOutgoing: boolean;
    status: 'sent' | 'delivered' | 'read';
  };
}

export interface StatusStory {
  id: string;
  contactId: string;
  contactName: string;
  contactAvatar: string;
  timestamp: string;
  caption: string;
  imageUrl?: string;
  color?: string;
}

export interface CodeMatch {
  lineNumber: number;
  lineContent: string;
  contextSnippet: string;
  description: string;
}

export interface IntentSimulation {
  id: string;
  title: string;
  action: string;
  dataUri: string;
  packageName: string;
  componentName?: string;
  extras: Record<string, string>;
  expectedResult: 'dispatched_to_whatsapp' | 'opened_in_custom_tab' | 'blocked_untrusted' | 'sanitized';
  explanation: string;
}
