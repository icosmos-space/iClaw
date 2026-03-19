import React from 'react';
import { Bubble, Prompts, Sender, Welcome, Attachments } from '@ant-design/x';
import type { BubbleListRef } from '@ant-design/x/es/bubble';
import { Button, Flex, Space } from 'antd';
import {
  CloudUploadOutlined,
  EllipsisOutlined,
  PaperClipOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';

interface ChatMainProps {
  styles: Record<string, string>;
  locale: any;
  messages: any[];
  listRef: React.RefObject<BubbleListRef>;
  role: any;
  onSubmit: (v: string) => void;
  HOT_TOPICS: any;
  DESIGN_GUIDE: any;
  SENDER_PROMPTS: any[];
  attachmentsOpen: boolean;
  setAttachmentsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  attachedFiles: any[];
  setAttachedFiles: React.Dispatch<React.SetStateAction<any[]>>;
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  isRequesting: boolean;
  abort: () => void;
}

export const ChatMain: React.FC<ChatMainProps> = ({
  styles,
  locale,
  messages,
  listRef,
  role,
  onSubmit,
  HOT_TOPICS,
  DESIGN_GUIDE,
  SENDER_PROMPTS,
  attachmentsOpen,
  setAttachmentsOpen,
  attachedFiles,
  setAttachedFiles,
  inputValue,
  setInputValue,
  isRequesting,
  abort,
}) => {
  const chatList = (
    <div className={styles.chatList}>
      {messages?.length ? (
        <div style={{ width: '100%', maxWidth: 940 }}>
          <Bubble.List
            ref={listRef}
            items={messages.map((i: any) => ({
              ...i.message,
              key: i.id,
              status: i.status,
              loading: i.status === 'loading',
              extraInfo: i.extraInfo,
            }))}
            styles={{
              root: {
                maxWidth: 940,
                margin: '0 auto',
              },
            }}
            role={role}
          />
        </div>
      ) : (
        <Flex vertical style={{ maxWidth: 840 }} gap={16} align="center" className={styles.placeholder}>
          <Welcome
            style={{ width: '100%' }}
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
          <Flex gap={16} justify="center" style={{ width: '100%' }}>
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
              onItemClick={(info: any) => onSubmit(info.data.description as string)}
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
              onItemClick={(info: any) => onSubmit(info.data.description as string)}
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
    <Flex vertical gap={12} align="center" style={{ margin: 8 }}>
      {!attachmentsOpen && (
        <Prompts
          items={SENDER_PROMPTS}
          onItemClick={(info: any) => onSubmit(info.data.description as string)}
          styles={{ item: { padding: '6px 12px' } }}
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
          <Button type="text" icon={<PaperClipOutlined style={{ fontSize: 18 }} />} onClick={() => setAttachmentsOpen(!attachmentsOpen)} />
        }
        loading={isRequesting}
        className={styles.sender}
        allowSpeech
        placeholder={locale.askOrInputUseSkills}
      />
    </Flex>
  );

  return (
    <>
      {chatList}
      {chatSender}
    </>
  );
};

