import React from 'react';
import { Avatar, Button, Descriptions, Form, Input, Modal } from 'antd';
import { UserOutlined } from '@ant-design/icons';

interface AppModalsProps {
  chatPanelRef: React.RefObject<HTMLDivElement>;
  configOpen: boolean;
  setConfigOpen: (v: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (v: boolean) => void;
  renameOpen: boolean;
  setRenameOpen: (v: boolean) => void;
  privacyOpen: boolean;
  setPrivacyOpen: (v: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (v: boolean) => void;
  configForm: any;
  llmConfig: { baseUrl: string; model: string };
  setLlmConfig: (v: { baseUrl: string; model: string }) => void;
  abort: () => void;
  messageApi: any;
  conversations: any[];
  setConversations: (v: any[]) => void;
  renameTargetKey: string | null;
  renameValue: string;
  setRenameValue: (v: string) => void;
}

export const AppModals: React.FC<AppModalsProps> = ({
  chatPanelRef,
  configOpen,
  setConfigOpen,
  accountOpen,
  setAccountOpen,
  renameOpen,
  setRenameOpen,
  privacyOpen,
  setPrivacyOpen,
  helpOpen,
  setHelpOpen,
  configForm,
  llmConfig,
  setLlmConfig,
  abort,
  messageApi,
  conversations,
  setConversations,
  renameTargetKey,
  renameValue,
  setRenameValue,
}) => {
  const handleConfigOk = async () => {
    try {
      const values = await configForm.validateFields();
      setLlmConfig({ baseUrl: values.baseUrl, model: values.model });
      abort();
      messageApi.success('配置已保存');
      setConfigOpen(false);
    } catch {
      // ignore
    }
  };

  return (
    <>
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
          <Form.Item name="baseUrl" label="Base URL" rules={[{ required: true, message: 'Base URL 不能为空' }]}>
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
            item.key === renameTargetKey ? { ...item, label: renameValue.trim() || item.label } : item,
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
    </>
  );
};

