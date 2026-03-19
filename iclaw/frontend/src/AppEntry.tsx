import React, { useEffect, useRef, useState } from 'react';
import { XProvider } from '@ant-design/x';
import XMarkdown from '@ant-design/x-markdown';
import type { BubbleListRef } from '@ant-design/x/es/bubble';
import type { DefaultMessageInfo } from '@ant-design/x-sdk';
import {
  DeepSeekChatProvider,
  SSEFields,
  useXChat,
  useXConversations,
  XModelParams,
  XModelResponse,
  XRequest,
} from '@ant-design/x-sdk';
import { Form, message } from 'antd';
import zhCN from '@ant-design/x/locale/zh_CN';
import { useAppStyle } from './modules/app/styles';
import { DEFAULT_CONVERSATIONS_ITEMS, DESIGN_GUIDE, HOT_TOPICS, locale, SENDER_PROMPTS } from './modules/app/constants';
import type { ChatMessage } from './modules/app/types';
import { Sidebar } from './modules/sidebar/Sidebar';
import { ChatMain } from './modules/chat/ChatMain';
import { AppModals } from './modules/modals/AppModals';

import '@ant-design/x-markdown/themes/light.css';
import '@ant-design/x-markdown/themes/dark.css';

const historyMessageFactory = (_conversationKey: string): DefaultMessageInfo<ChatMessage>[] => [];

const AppEntry: React.FC = () => {
  const { styles } = useAppStyle();
  const [messageApi, contextHolder] = message.useMessage();
  const { conversations, activeConversationKey, setActiveConversationKey, addConversation, setConversations } =
    useXConversations({
      defaultConversations: DEFAULT_CONVERSATIONS_ITEMS,
      defaultActiveConversationKey: DEFAULT_CONVERSATIONS_ITEMS[0].key,
    });
  const [className] = React.useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState('');
  const [historyOpen, setHistoryOpen] = useState(true);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameTargetKey, setRenameTargetKey] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [llmConfig, setLlmConfig] = useState({
    baseUrl: 'https://api.x.ant.design/api/big_model_glm-4.5-flash',
    model: 'glm-4.5-flash',
  });
  const [configForm] = Form.useForm();
  const providerCachesRef = useRef<Map<string, DeepSeekChatProvider>>(new Map());
  useEffect(() => providerCachesRef.current.clear(), [llmConfig.baseUrl, llmConfig.model]);
  useEffect(() => configForm.setFieldsValue(llmConfig), [configForm, llmConfig]);

  const providerFactory = (conversationKey: string) => {
    const cacheKey = `${conversationKey}|${llmConfig.baseUrl}|${llmConfig.model}`;
    const cached = providerCachesRef.current.get(cacheKey);
    if (cached) return cached;
    const next = new DeepSeekChatProvider({
      request: XRequest<XModelParams, Partial<Record<SSEFields, XModelResponse>>>(llmConfig.baseUrl, {
        manual: true,
        params: { stream: true, thinking: { type: 'disabled' }, model: llmConfig.model },
      }),
    });
    providerCachesRef.current.set(cacheKey, next);
    return next;
  };

  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const listRef = useRef<BubbleListRef>(null);
  const chatPanelRef = useRef<HTMLDivElement | null>(null);
  const { onRequest, messages, isRequesting, abort } = useXChat<ChatMessage>({
    provider: providerFactory(activeConversationKey),
    conversationKey: activeConversationKey,
    defaultMessages: historyMessageFactory(activeConversationKey),
    requestPlaceholder: () => ({ content: locale.noData, role: 'assistant' }),
    requestFallback: (_, { error, errorInfo, messageInfo }) =>
      error.name === 'AbortError'
        ? { content: messageInfo?.message?.content || locale.requestAborted, role: 'assistant' }
        : { content: errorInfo?.error?.message || locale.requestFailed, role: 'assistant' },
  });

  const onSubmit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    onRequest({ messages: [{ role: 'user', content: trimmed }] });
    listRef.current?.scrollTo({ top: 'bottom' });
    setActiveConversationKey(activeConversationKey);
  };
  const role = {
    assistant: {
      placement: 'start',
      contentRender: (content: any, { status }: { status: string }) => (
        <XMarkdown paragraphTag="div" className={className} streaming={{ hasNextChunk: status === 'updating', enableAnimation: true }}>
          {typeof content === 'string' ? content : String(content)}
        </XMarkdown>
      ),
    },
    user: { placement: 'end' },
  } as const;

  const chatQuery = chatSearch.trim().toLowerCase();
  const visibleConversations = chatQuery ? conversations.filter((c: any) => c.label?.toLowerCase().includes(chatQuery)) : conversations;
  const searchResults = visibleConversations.slice(0, 8);

  return (
    <XProvider locale={zhCN}>
      {contextHolder}
      <div className={styles.layout}>
        <Sidebar
          styles={styles}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          locale={locale}
          conversations={conversations as any[]}
          activeConversationKey={activeConversationKey}
          setActiveConversationKey={setActiveConversationKey}
          addConversation={addConversation}
          setConversations={setConversations}
          chatSearch={chatSearch}
          setChatSearch={setChatSearch}
          historyOpen={historyOpen}
          setHistoryOpen={setHistoryOpen}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          visibleConversations={visibleConversations as any[]}
          searchResults={searchResults as any[]}
          setConfigOpen={setConfigOpen}
          setAccountOpen={setAccountOpen}
          setPrivacyOpen={setPrivacyOpen}
          setHelpOpen={setHelpOpen}
          setRenameOpen={setRenameOpen}
          setRenameTargetKey={setRenameTargetKey}
          setRenameValue={setRenameValue}
        />
        <div className={styles.chat} ref={chatPanelRef}>
          <ChatMain
            styles={styles}
            locale={locale}
            messages={messages as any[]}
            listRef={listRef}
            role={role}
            onSubmit={onSubmit}
            HOT_TOPICS={HOT_TOPICS}
            DESIGN_GUIDE={DESIGN_GUIDE}
            SENDER_PROMPTS={SENDER_PROMPTS}
            attachmentsOpen={attachmentsOpen}
            setAttachmentsOpen={setAttachmentsOpen}
            attachedFiles={attachedFiles}
            setAttachedFiles={setAttachedFiles}
            inputValue={inputValue}
            setInputValue={setInputValue}
            isRequesting={isRequesting}
            abort={abort}
          />
        </div>
      </div>
      <AppModals
        chatPanelRef={chatPanelRef as React.RefObject<HTMLDivElement>}
        configOpen={configOpen}
        setConfigOpen={setConfigOpen}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
        renameOpen={renameOpen}
        setRenameOpen={setRenameOpen}
        privacyOpen={privacyOpen}
        setPrivacyOpen={setPrivacyOpen}
        helpOpen={helpOpen}
        setHelpOpen={setHelpOpen}
        configForm={configForm}
        llmConfig={llmConfig}
        setLlmConfig={setLlmConfig}
        abort={abort}
        messageApi={messageApi}
        conversations={conversations as any[]}
        setConversations={setConversations}
        renameTargetKey={renameTargetKey}
        renameValue={renameValue}
        setRenameValue={setRenameValue}
      />
    </XProvider>
  );
};

export default AppEntry;

