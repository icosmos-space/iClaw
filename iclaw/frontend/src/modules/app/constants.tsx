import React from 'react';
import {
  AppstoreAddOutlined,
  GlobalOutlined,
  QuestionCircleOutlined,
  ShareAltOutlined,
  EditOutlined,
  CommentOutlined,
  SyncOutlined,
} from '@ant-design/icons';

export const locale = {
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
};

export const DEFAULT_CONVERSATIONS_ITEMS = [
  { key: 'default-0', label: '新对话 1', group: locale.today },
  { key: 'default-1', label: '新对话 2', group: locale.today },
];

export const HOT_TOPICS: any = {
  key: '1',
  label: '热门话题',
  children: [
    { key: '1-1', description: '快速安装和导入组件', icon: <AppstoreAddOutlined /> },
    { key: '1-2', description: '新的 AGI 混合界面', icon: <GlobalOutlined /> },
    { key: '1-3', description: '发现 AI 新设计范式', icon: <QuestionCircleOutlined /> },
    { key: '1-4', description: '如何使用对话界面', icon: <ShareAltOutlined /> },
  ],
};

export const DESIGN_GUIDE: any = {
  key: '2',
  label: '设计指南',
  children: [
    { key: '2-1', icon: <EditOutlined />, label: '意图', description: 'AI 理解用户并给出解决方案' },
    { key: '2-2', icon: <GlobalOutlined />, label: '角色', description: '让 AI 以更贴近人类的方式表达自己' },
    { key: '2-3', icon: <CommentOutlined />, label: '对话', description: '让用户更容易理解 AI 的表达' },
    { key: '2-4', icon: <SyncOutlined />, label: '执行', description: '在“聊天”和“执行”之间保持平衡' },
  ],
};

export const SENDER_PROMPTS: any[] = [
  { key: '1', description: '升级与组件', icon: <AppstoreAddOutlined /> },
  { key: '2', description: '如何实现对话', icon: <GlobalOutlined /> },
  { key: '3', description: '给我一份 RICH 指南', icon: <QuestionCircleOutlined /> },
  { key: '4', description: '安装介绍与示例', icon: <SyncOutlined /> },
];

