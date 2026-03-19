const x = 1;
export default x;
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

const App: React.FC = () => {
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

export default App;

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

const historyMessageFactory = (_conversationKey: string): DefaultMessageInfo<ChatMessage>[] => {
  return [];
};

const App: React.FC = () => {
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

  useEffect(() => {
    providerCachesRef.current.clear();
  }, [llmConfig.baseUrl, llmConfig.model]);

  useEffect(() => {
    configForm.setFieldsValue(llmConfig);
  }, [configForm, llmConfig]);

  const providerFactory = (conversationKey: string) => {
    const cacheKey = `${conversationKey}|${llmConfig.baseUrl}|${llmConfig.model}`;
    const cached = providerCachesRef.current.get(cacheKey);
    if (cached) return cached;

    const next = new DeepSeekChatProvider({
      request: XRequest<XModelParams, Partial<Record<SSEFields, XModelResponse>>>(llmConfig.baseUrl, {
        manual: true,
        params: {
          stream: true,
          thinking: { type: 'disabled' },
          model: llmConfig.model,
        },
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
    requestFallback: (_, { error, errorInfo, messageInfo }) => {
      if (error.name === 'AbortError') {
        return {
          content: messageInfo?.message?.content || locale.requestAborted,
          role: 'assistant',
        };
      }
      return {
        content: errorInfo?.error?.message || locale.requestFailed,
        role: 'assistant',
      };
    },
  });

  const onSubmit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    onRequest({
      messages: [{ role: 'user', content: trimmed }],
    });
    listRef.current?.scrollTo({ top: 'bottom' });
    setActiveConversationKey(activeConversationKey);
  };

  const role = {
    assistant: {
      placement: 'start',
      contentRender: (content: any, { status }: { status: string }) => {
        const text = typeof content === 'string' ? content : String(content);
        return (
          <XMarkdown
            paragraphTag="div"
            className={className}
            streaming={{
              hasNextChunk: status === 'updating',
              enableAnimation: true,
            }}
          >
            {text}
          </XMarkdown>
        );
      },
    },
    user: { placement: 'end' },
  } as const;

  const chatQuery = chatSearch.trim().toLowerCase();
  const visibleConversations = chatQuery
    ? conversations.filter((c: any) => c.label?.toLowerCase().includes(chatQuery))
    : conversations;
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

export default App;

import React, { useEffect, useRef, useState } from 'react';
import {
  Actions,
  Attachments,
  Bubble,
  Prompts,
  Sender,
  Welcome,
  XProvider,
} from '@ant-design/x';
import type { DefaultMessageInfo } from '@ant-design/x-sdk';
import {
  DeepSeekChatProvider,
  SSEFields,
  useXChat,
  useXConversations,
  XModelMessage,
  XModelParams,
  XModelResponse,
  XRequest,
} from '@ant-design/x-sdk';
import type { BubbleListRef } from '@ant-design/x/es/bubble';
import XMarkdown from '@ant-design/x-markdown';
import type { ActionsFeedbackProps } from '@ant-design/x';
import { createStyles } from 'antd-style';
import {
  AppstoreAddOutlined,
  CloudUploadOutlined,
  CommentOutlined,
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  DownOutlined,
  PushpinOutlined,
  GlobalOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PaperClipOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  ShareAltOutlined,
  SyncOutlined,
  SettingOutlined,
  UserOutlined,
  MessageOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Descriptions, Dropdown, Flex, Form, Input, Modal, Space, message } from 'antd';
import dayjs from 'dayjs';
import zhCN from '@ant-design/x/locale/zh_CN';

import '@ant-design/x-markdown/themes/light.css';
import '@ant-design/x-markdown/themes/dark.css';

interface ChatMessage extends XModelMessage {
  extraInfo?: {
    feedback: ActionsFeedbackProps['value'];
  };
}

const locale = {
  agentName: 'Ant Design X',
  welcome: '你好，我是 Ant Design X',
  welcomeDescription: '基于蚂蚁设计，AGI 产品界面解决方案，打造更好的智能视觉',
  today: '今天',
  rename: '重命名',
  delete: '删除',
  curConversation: '当前对话',
  noData: '暂无数据',
  newConversation: '新对话',
  requestFailed: '请求失败，请重试！',
  requestAborted: '请求已中止',
  uploadFile: '上传文件',
  dropFileHere: '将文件拖到此处',
  uploadFiles: '上传文件',
  clickOrDragFilesToUpload: '点击或将文件拖到此处上传',
  askOrInputUseSkills: '提问或输入 / 使用技能',
  isMock: '当前为模拟功能',
  retry: '重新生成',
  placeholder: '点击 Enter 发送消息',
  placeholderEmpty: '在这里开始提问：',
};

const useStyle = createStyles(({ token, css }) => {
  return {
    layout: css`
      width: 100%;
      height: 100vh;
      display: flex;
      background: ${token.colorBgContainer};
      font-family: AlibabaPuHuiTi, ${token.fontFamily}, sans-serif;
    `,
    side: css`
      background: ${token.colorBgLayout}80;
      width: 280px;
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 0 12px 12px;
      box-sizing: border-box;
    `,
    logo: css`
      display: flex;
      align-items: center;
      justify-content: start;
      padding: 0 24px;
      box-sizing: border-box;
      gap: 8px;
      margin: 24px 0;

      span {
        font-weight: bold;
        color: ${token.colorText};
        font-size: 16px;
      }
    `,
    conversations: css`
      overflow-y: auto;
      margin-top: 12px;
      padding: 0;
      flex: 1;
      .ant-conversations-list {
        padding-inline-start: 0;
      }
    `,
    sideFooter: css`
      border-top: 1px solid ${token.colorBorderSecondary};
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      min-height: 84px;
    `,
    chat: css`
      height: 100%;
      flex: 1;
      width: auto;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;

      .ant-bubble-content-updating {
        background-image: linear-gradient(90deg, #ff6b23 0%, #af3cb8 31%, #53b6ff 89%);
        background-size: 100% 2px;
        background-repeat: no-repeat;
        background-position: bottom;
      }
    `,
    chatList: css`
      flex: 1;
      overflow-y: auto;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-sizing: border-box;
      padding: 0 12px;
    `,
    placeholder: css`
      width: 100%;
      padding: ${token.paddingLG}px;
      box-sizing: border-box;
    `,
    chatPrompt: css`
      .ant-prompts-label {
        color: #000000e0 !important;
      }
      .ant-prompts-desc {
        color: #000000a6 !important;
        width: 100%;
      }
      .ant-prompts-icon {
        color: #000000a6 !important;
      }
    `,
    sender: css`
      width: 100%;
      max-width: 840px;
      margin: 0 auto;
    `,
    senderPrompt: css`
      width: 100%;
      max-width: 840px;
      margin: 0 auto;
      color: ${token.colorText};
    `,
    dropdownItemLabel: css`
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 6px;
      width: 100%;
      text-align: left;
      color: rgba(0, 0, 0, 0.85);
    `,
    navRowButton: css`
      width: 100%;
      height: 38px;
      padding: 0 8px !important;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: rgba(0, 0, 0, 0.85);

      .navRowLeft {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }

      .navRowText {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .navRowMore {
        opacity: 0;
        transition: opacity 150ms ease;
        margin-left: 8px;
      }

      &:hover {
        background: rgba(0, 0, 0, 0.06) !important;
      }

      &:hover .navRowMore {
        opacity: 1;
      }
    `,
    navRowMoreButton: css`
      padding: 0 !important;
      height: 32px;
      width: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(0, 0, 0, 0.85);

      &:hover {
        background: transparent !important;
      }
    `,
    navSectionHeader: css`
      margin-top: 14px;
      padding: 8px 0 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: rgba(0, 0, 0, 0.85);
      cursor: pointer;
      user-select: none;
    `,
    navSectionTitle: css`
      font-weight: 600;
    `,
    navSearch: css`
      margin-top: 10px;
    `,
    searchDropdown: css`
      width: 280px;
      padding: 10px;
      background: #fff;
      border-radius: 10px;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
    `,
    searchResultItem: css`
      width: 100%;
      margin-top: 6px;
      justify-content: flex-start;
      color: rgba(0, 0, 0, 0.85);
    `,
  };
});

const DEFAULT_CONVERSATIONS_ITEMS = [
  {
    key: 'default-0',
    label: '新对话 1',
    group: locale.today,
  },
  {
    key: 'default-1',
    label: '新对话 2',
    group: locale.today,
  },
];

const HOT_TOPICS: any = {
  key: '1',
  label: '热门话题',
  children: [
    { key: '1-1', description: '快速安装和导入组件', icon: <AppstoreAddOutlined /> },
    { key: '1-2', description: '新的 AGI 混合界面', icon: <GlobalOutlined /> },
    { key: '1-3', description: '发现 AI 新设计范式', icon: <QuestionCircleOutlined /> },
    { key: '1-4', description: '如何使用对话界面', icon: <ShareAltOutlined /> },
  ],
};

const DESIGN_GUIDE: any = {
  key: '2',
  label: '设计指南',
  children: [
    { key: '2-1', icon: <EditOutlined />, label: '意图', description: 'AI 理解用户并给出解决方案' },
    { key: '2-2', icon: <GlobalOutlined />, label: '角色', description: '让 AI 以更贴近人类的方式表达自己' },
    { key: '2-3', icon: <CommentOutlined />, label: '对话', description: '让用户更容易理解 AI 的表达' },
    { key: '2-4', icon: <SyncOutlined />, label: '执行', description: '在“聊天”和“执行”之间保持平衡' },
  ],
};

const SENDER_PROMPTS: any[] = [
  { key: '1', description: '升级与组件', icon: <AppstoreAddOutlined /> },
  { key: '2', description: '如何实现对话', icon: <GlobalOutlined /> },
  { key: '3', description: '给我一份 RICH 指南', icon: <QuestionCircleOutlined /> },
  { key: '4', description: '安装介绍与示例', icon: <SyncOutlined /> },
];

const historyMessageFactory = (_conversationKey: string): DefaultMessageInfo<ChatMessage>[] => {
  return [];
};

const App: React.FC = () => {
  const { styles } = useStyle();
  const [messageApi, contextHolder] = message.useMessage();

  // ==================== State ====================
  const {
    conversations,
    activeConversationKey,
    setActiveConversationKey,
    addConversation,
    setConversations,
  } = useXConversations({
    defaultConversations: DEFAULT_CONVERSATIONS_ITEMS,
    defaultActiveConversationKey: DEFAULT_CONVERSATIONS_ITEMS[0].key,
  });

  const [className] = React.useState(''); // 兼容 markdown className：不使用主题切换钩子

  // ==================== UI State ====================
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

  // ==================== LLM Config ====================
  const [llmConfig, setLlmConfig] = useState({
    baseUrl: 'https://api.x.ant.design/api/big_model_glm-4.5-flash',
    model: 'glm-4.5-flash',
  });
  const [configForm] = Form.useForm();

  const providerCachesRef = useRef<Map<string, DeepSeekChatProvider>>(new Map());

  useEffect(() => {
    // LLM 配置改变时清理缓存，避免继续使用旧 provider
    providerCachesRef.current.clear();
  }, [llmConfig.baseUrl, llmConfig.model]);

  useEffect(() => {
    configForm.setFieldsValue(llmConfig);
  }, [configForm, llmConfig]);

  const providerFactory = (conversationKey: string) => {
    const cacheKey = `${conversationKey}|${llmConfig.baseUrl}|${llmConfig.model}`;
    const cached = providerCachesRef.current.get(cacheKey);
    if (cached) return cached;

    const next = new DeepSeekChatProvider({
      request: XRequest<XModelParams, Partial<Record<SSEFields, XModelResponse>>>(llmConfig.baseUrl, {
        manual: true,
        params: {
          stream: true,
          thinking: {
            type: 'disabled',
          },
          model: llmConfig.model,
        },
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

  // ==================== Runtime ====================
  const { onRequest, messages, isRequesting, abort } = useXChat<ChatMessage>({
    provider: providerFactory(activeConversationKey),
    conversationKey: activeConversationKey,
    defaultMessages: historyMessageFactory(activeConversationKey),
    requestPlaceholder: () => ({
      content: locale.noData,
      role: 'assistant',
    }),
    requestFallback: (_, { error, errorInfo, messageInfo }) => {
      if (error.name === 'AbortError') {
        return {
          content: messageInfo?.message?.content || locale.requestAborted,
          role: 'assistant',
        };
      }
      return {
        content: errorInfo?.error?.message || locale.requestFailed,
        role: 'assistant',
      };
    },
  });

  // ==================== Event ====================
  const onSubmit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    onRequest({
      messages: [{ role: 'user', content: trimmed }],
    });
    listRef.current?.scrollTo({ top: 'bottom' });
    setActiveConversationKey(activeConversationKey);
  };

  const role = {
    assistant: {
      placement: 'start',
      contentRender: (content: any, { status }: { status: string }) => {
        const text = typeof content === 'string' ? content : String(content);
        return (
          <XMarkdown
            paragraphTag="div"
            className={className}
            streaming={{
              hasNextChunk: status === 'updating',
              enableAnimation: true,
            }}
          >
            {text}
          </XMarkdown>
        );
      },
    },
    user: { placement: 'end' },
  } as const;

  const chatQuery = chatSearch.trim().toLowerCase();
  const visibleConversations = chatQuery
    ? conversations.filter((c) => c.label?.toLowerCase().includes(chatQuery))
    : conversations;
  const searchResults = visibleConversations.slice(0, 8);

  const chatSide = (
    <div
      className={styles.side}
      style={{
        width: collapsed ? 80 : 280,
        padding: collapsed ? '0 8px' : '0 12px',
      }}
    >
      <div
        className={styles.logo}
        style={{
          margin: collapsed ? '18px 0' : '24px 0',
          padding: collapsed ? '0 4px' : '0 24px',
          justifyContent: collapsed ? 'center' : 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img
            src="https://mdn.alipayobjects.com/huamei_iwk9zp/afts/img/A*eco6RrQhxbMAAAAAAAAAAAAADgCCAQ/original"
            draggable={false}
            alt="logo"
            width={24}
            height={24}
          />
          {!collapsed && <span>{locale.agentName}</span>}
        </div>

        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed((v) => !v)}
          style={{ color: 'rgba(0,0,0,0.85)' }}
        />
      </div>

      <Button
        type="text"
        className={styles.navRowButton}
        onClick={() => {
          const now = dayjs().valueOf().toString();
          addConversation({
            key: now,
            label: `新对话 ${conversations.length + 1}`,
            group: locale.today,
          });
          setActiveConversationKey(now);
        }}
        style={{
          background: 'transparent',
          color: 'rgba(0,0,0,0.85)',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? '0 6px' : '0 8px',
        }}
      >
        <span className="navRowLeft">
          <PlusOutlined style={{ fontSize: 18, color: 'rgba(0,0,0,0.85)' }} />
          {!collapsed && <span className="navRowText">{locale.newConversation}</span>}
        </span>
      </Button>

      <div className={styles.navSearch} style={{ display: 'flex', justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <Dropdown
          trigger={['click']}
          open={searchOpen}
          onOpenChange={setSearchOpen}
          placement="bottomLeft"
          dropdownRender={() => (
            <div className={styles.searchDropdown} onClick={(e) => e.stopPropagation()}>
              <Input
                autoFocus
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.65)' }} />}
                placeholder="搜索聊天"
              />
              <div style={{ maxHeight: 260, overflowY: 'auto', marginTop: 8 }}>
                {searchResults.length === 0 ? (
                  <div style={{ padding: '8px 4px', color: 'rgba(0,0,0,0.55)' }}>没有匹配记录</div>
                ) : (
                  searchResults.map((item) => (
                    <Button
                      key={item.key}
                      type="text"
                      className={styles.searchResultItem}
                      icon={<MessageOutlined />}
                      onClick={() => {
                        setActiveConversationKey(item.key);
                        setSearchOpen(false);
                      }}
                    >
                      {item.label}
                    </Button>
                  ))
                )}
              </div>
            </div>
          )}
        >
          <Button
            type="text"
            icon={<SearchOutlined />}
            style={{
              color: 'rgba(0,0,0,0.85)',
              width: collapsed ? 44 : '100%',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            {!collapsed && '搜索聊天'}
          </Button>
        </Dropdown>
      </div>

      {!collapsed && (
        <div
          className={styles.navSectionHeader}
          onClick={() => setHistoryOpen((v) => !v)}
          role="button"
          tabIndex={0}
        >
          <span className={styles.navSectionTitle}>你的聊天</span>
          <DownOutlined style={{ color: 'rgba(0,0,0,0.65)' }} />
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', padding: collapsed ? '0 2px' : '0 4px' }}>
        {!collapsed && historyOpen ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: collapsed ? 12 : 8 }}>
            {visibleConversations.map((c) => {
              const isActive = c.key === activeConversationKey;
              return (
                <Button
                  key={c.key}
                  type="text"
                  className={styles.navRowButton}
                  onClick={() => setActiveConversationKey(c.key)}
                  style={{
                    background: isActive ? 'rgba(0,0,0,0.08)' : 'transparent',
                    color: 'rgba(0,0,0,0.85)',
                    justifyContent: collapsed ? 'center' : 'space-between',
                  }}
                >
                  <span className="navRowLeft">
                    <MessageOutlined style={{ fontSize: 16, color: 'rgba(0,0,0,0.85)' }} />
                    {!collapsed && (
                      <span className="navRowText">
                        {isActive ? `[${locale.curConversation}]${c.label}` : c.label}
                      </span>
                    )}
                  </span>

                  {!collapsed && (
                    <span className="navRowMore">
                      <Dropdown
                        trigger={['click']}
                        placement="bottomRight"
                        menu={{
                          items: [
                            {
                              key: 'share',
                              label: (
                                <span className={styles.dropdownItemLabel}>
                                  <ShareAltOutlined />
                                  <span>分享</span>
                                </span>
                              ),
                            },
                            {
                              key: 'rename',
                              label: (
                                <span className={styles.dropdownItemLabel}>
                                  <EditOutlined />
                                  <span>重命名</span>
                                </span>
                              ),
                            },
                            {
                              key: 'delete',
                              label: (
                                <span className={styles.dropdownItemLabel}>
                                  <DeleteOutlined />
                                  <span>删除</span>
                                </span>
                              ),
                              danger: true,
                            },
                            {
                              key: 'pin',
                              label: (
                                <span className={styles.dropdownItemLabel}>
                                  <PushpinOutlined />
                                  <span>置顶</span>
                                </span>
                              ),
                            },
                          ],
                          onClick: ({ key }) => {
                            if (key === 'share') message.info('已触发分享（示例）');
                            if (key === 'rename') {
                              setRenameOpen(true);
                              setRenameTargetKey(c.key);
                              setRenameValue(c.label);
                            }
                            if (key === 'delete') {
                              const newList = conversations.filter((item) => item.key !== c.key);
                              setConversations(newList);
                              const newActive = newList[0]?.key;
                              if (c.key === activeConversationKey && newActive) {
                                setActiveConversationKey(newActive);
                              }
                            }
                            if (key === 'pin') {
                              const target = conversations.find((item) => item.key === c.key);
                              if (!target) return;
                              const others = conversations.filter((item) => item.key !== c.key);
                              setConversations([target, ...others]);
                            }
                          },
                        }}
                      >
                        <Button
                          type="text"
                          className={styles.navRowMoreButton}
                          onClick={(e) => e.stopPropagation()}
                          icon={<EllipsisOutlined />}
                        />
                      </Dropdown>
                    </span>
                  )}
                </Button>
              );
            })}
            {visibleConversations.length === 0 && (
              <div style={{ padding: 16, opacity: 0.7, color: 'rgba(0,0,0,0.85)' }}>暂无匹配聊天</div>
            )}
          </div>
        ) : !collapsed ? (
          <div style={{ padding: 12, opacity: 0.7, color: 'rgba(0,0,0,0.85)' }}>已折叠</div>
        ) : null}
      </div>

      <div className={styles.sideFooter} style={{ flexDirection: 'column', gap: 10, alignItems: 'stretch', marginBottom: 10 }}>
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: [
              {
                key: 'profile',
                label: (
                  <span className={styles.dropdownItemLabel}>
                    <UserOutlined />
                    <span>Profile</span>
                  </span>
                ),
              },
              {
                key: 'settings',
                label: (
                  <span className={styles.dropdownItemLabel}>
                    <SettingOutlined />
                    <span>设置</span>
                  </span>
                ),
              },
              {
                key: 'help',
                label: (
                  <span className={styles.dropdownItemLabel}>
                    <QuestionCircleOutlined />
                    <span>帮助</span>
                  </span>
                ),
                children: [
                  {
                    key: 'privacy',
                    label: (
                      <span className={styles.dropdownItemLabel}>
                        <QuestionCircleOutlined />
                        <span>隐私条款</span>
                      </span>
                    ),
                  },
                  {
                    key: 'helpDocs',
                    label: (
                      <span className={styles.dropdownItemLabel}>
                        <QuestionCircleOutlined />
                        <span>帮助文档</span>
                      </span>
                    ),
                  },
                ],
              },
              {
                key: 'logout',
                label: (
                  <span className={styles.dropdownItemLabel}>
                    <LogoutOutlined />
                    <span>退出登录</span>
                  </span>
                ),
              },
            ],
            onClick: ({ key }) => {
              if (key === 'profile') setAccountOpen(true);
              if (key === 'settings') setConfigOpen(true);
              if (key === 'privacy') setPrivacyOpen(true);
              if (key === 'helpDocs') setHelpOpen(true);
              if (key === 'logout') message.info('这里可以接入退出登录逻辑');
            },
          }}
        >
          <Button
            type="text"
            style={{
              padding: 0,
              height: collapsed ? 40 : 54,
              width: '100%',
              display: 'flex',
              color: 'rgba(0,0,0,0.85)',
              justifyContent: collapsed ? 'center' : 'flex-start',
              alignItems: 'center',
            }}
          >
            <Avatar
              size={28}
              style={{
                background: '#1677ff',
                verticalAlign: 'middle',
              }}
              icon={<UserOutlined />}
            />
            {!collapsed && (
              <span style={{ marginLeft: 8, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15 }}>
                <span style={{ fontWeight: 600 }}>Wong Tacey</span>
                <span style={{ fontSize: 12, opacity: 0.7 }}>xinyong.wang</span>
              </span>
            )}
          </Button>
        </Dropdown>
      </div>
    </div>
  );

  const chatList = (
    <div className={styles.chatList}>
      {messages?.length ? (
        <div style={{ width: '100%', maxWidth: 940 }}>
          <Bubble.List
            ref={listRef}
            items={messages.map((i) => ({
              ...i.message,
              key: i.id,
              status: i.status,
              loading: i.status === 'loading',
              extraInfo: (i as any).extraInfo,
            }))}
            styles={{
              root: {
                maxWidth: 940,
                margin: '0 auto',
              },
            }}
            role={role as any}
          />
        </div>
      ) : (
        <Flex
          vertical
          style={{
            maxWidth: 840,
          }}
          gap={16}
          align="center"
          className={styles.placeholder}
        >
          <Welcome
            style={{
              width: '100%',
            }}
            variant="borderless"
            icon="https://mdn.alipayobjects.com/huamei_iwk9zp/afts/img/A*s5sNRo5LjfQAAAAAAAAAAAAADgCCAQ/fmt.webp"
            title={locale.welcome}
            description={locale.welcomeDescription}
            extra={
              <Space>
                <Button icon={<ShareAltOutlined />} />
                <Button icon={<EllipsisOutlined />} />
              </Space>
            }
          />

          <Flex
            gap={16}
            justify="center"
            style={{
              width: '100%',
            }}
          >
            <Prompts
              items={[HOT_TOPICS]}
              styles={{
                list: { height: '100%' },
                item: {
                  flex: 1,
                  backgroundImage: 'linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)',
                  borderRadius: 12,
                  border: 'none',
                },
                subItem: { padding: 0, background: 'transparent' },
              }}
              onItemClick={(info: any) => {
                onSubmit(info.data.description as string);
              }}
              className={styles.chatPrompt}
            />

            <Prompts
              items={[DESIGN_GUIDE]}
              styles={{
                item: {
                  flex: 1,
                  backgroundImage: 'linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)',
                  borderRadius: 12,
                  border: 'none',
                },
                subItem: { background: '#ffffffa6' },
              }}
              onItemClick={(info: any) => {
                onSubmit(info.data.description as string);
              }}
              className={styles.chatPrompt}
            />
          </Flex>
        </Flex>
      )}
    </div>
  );

  const senderHeader = (
    <Sender.Header
      title={locale.uploadFile}
      open={attachmentsOpen}
      onOpenChange={setAttachmentsOpen}
      styles={{ content: { padding: 0 } }}
    >
      <Attachments
        beforeUpload={() => false}
        items={attachedFiles}
        onChange={(info: any) => setAttachedFiles(info.fileList)}
        placeholder={(type: string) =>
          type === 'drop'
            ? { title: locale.dropFileHere }
            : {
                icon: <CloudUploadOutlined />,
                title: locale.uploadFiles,
                description: locale.clickOrDragFilesToUpload,
              }
        }
      />
    </Sender.Header>
  );

  const chatSender = (
    <Flex
      vertical
      gap={12}
      align="center"
      style={{
        margin: 8,
      }}
    >
      {!attachmentsOpen && (
        <Prompts
          items={SENDER_PROMPTS}
          onItemClick={(info: any) => {
            onSubmit(info.data.description as string);
          }}
          styles={{
            item: { padding: '6px 12px' },
          }}
          className={styles.senderPrompt}
        />
      )}

      <Sender
        value={inputValue}
        header={senderHeader}
        onSubmit={() => {
          onSubmit(inputValue);
          setInputValue('');
        }}
        onChange={setInputValue}
        onCancel={() => abort()}
        prefix={
          <Button
            type="text"
            icon={<PaperClipOutlined style={{ fontSize: 18 }} />}
            onClick={() => setAttachmentsOpen(!attachmentsOpen)}
          />
        }
        loading={isRequesting}
        className={styles.sender}
        allowSpeech
        placeholder={locale.askOrInputUseSkills}
      />
    </Flex>
  );

  const handleConfigOk = async () => {
    try {
      const values = await configForm.validateFields();
      setLlmConfig({
        baseUrl: values.baseUrl,
        model: values.model,
      });
      abort();
      messageApi.success('配置已保存');
      setConfigOpen(false);
    } catch {
      // 表单校验失败：无需处理
    }
  };

  return (
    <XProvider locale={zhCN}>
      {contextHolder}
      <div className={styles.layout}>
        {chatSide}
        <div className={styles.chat} ref={chatPanelRef}>
          {chatList}
          {chatSender}
        </div>
      </div>

      <Modal
        getContainer={() => chatPanelRef.current || document.body}
        open={configOpen}
        title="配置"
        onCancel={() => setConfigOpen(false)}
        onOk={handleConfigOk}
        okText="保存"
        cancelText="取消"
      >
        <Form form={configForm} layout="vertical" initialValues={llmConfig}>
          <Form.Item
            name="baseUrl"
            label="Base URL"
            rules={[{ required: true, message: 'Base URL 不能为空' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="model" label="Model" rules={[{ required: true, message: 'Model 不能为空' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        getContainer={() => chatPanelRef.current || document.body}
        open={accountOpen}
        title="账户"
        onCancel={() => setAccountOpen(false)}
        footer={[
          <Button key="close" onClick={() => setAccountOpen(false)}>
            关闭
          </Button>,
        ]}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar size={44} style={{ background: '#1677ff' }} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>用户</div>
            <div style={{ opacity: 0.8 }}>user@localhost</div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="运行环境">Wails + React</Descriptions.Item>
            <Descriptions.Item label="LLM 模型">{llmConfig.model}</Descriptions.Item>
          </Descriptions>
        </div>
      </Modal>

      <Modal
        getContainer={() => chatPanelRef.current || document.body}
        open={renameOpen}
        title="重命名"
        onCancel={() => setRenameOpen(false)}
        onOk={() => {
          if (!renameTargetKey) return;
          const next = conversations.map((item: any) =>
            item.key === renameTargetKey
              ? {
                  ...item,
                  label: renameValue.trim() || item.label,
                }
              : item,
          );
          setConversations(next);
          setRenameOpen(false);
        }}
        okText="保存"
        cancelText="取消"
      >
        <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
      </Modal>

      <Modal
        getContainer={() => chatPanelRef.current || document.body}
        open={privacyOpen}
        title="隐私条款"
        onCancel={() => setPrivacyOpen(false)}
        footer={[
          <Button key="close" onClick={() => setPrivacyOpen(false)}>
            关闭
          </Button>,
        ]}
      >
        <div>这里是隐私条款内容（示例）。</div>
      </Modal>

      <Modal
        getContainer={() => chatPanelRef.current || document.body}
        open={helpOpen}
        title="帮助文档"
        onCancel={() => setHelpOpen(false)}
        footer={[
          <Button key="close" onClick={() => setHelpOpen(false)}>
            关闭
          </Button>,
        ]}
      >
        <div>这里是帮助文档内容（示例）。</div>
      </Modal>
    </XProvider>
  );
};

export default App;
