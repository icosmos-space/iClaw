import React from 'react';
import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  EllipsisOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  PlusOutlined,
  PushpinOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  SettingOutlined,
  ShareAltOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Dropdown, Input, message } from 'antd';
import dayjs from 'dayjs';

interface SidebarProps {
  styles: Record<string, string>;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  locale: any;
  conversations: any[];
  activeConversationKey: string;
  setActiveConversationKey: (key: string) => void;
  addConversation: (item: any) => void;
  setConversations: (items: any[]) => void;
  chatSearch: string;
  setChatSearch: React.Dispatch<React.SetStateAction<string>>;
  historyOpen: boolean;
  setHistoryOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchOpen: boolean;
  setSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  visibleConversations: any[];
  searchResults: any[];
  setConfigOpen: (open: boolean) => void;
  setAccountOpen: (open: boolean) => void;
  setPrivacyOpen: (open: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  setRenameOpen: (open: boolean) => void;
  setRenameTargetKey: (key: string | null) => void;
  setRenameValue: (value: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  styles,
  collapsed,
  setCollapsed,
  locale,
  conversations,
  activeConversationKey,
  setActiveConversationKey,
  addConversation,
  setConversations,
  chatSearch,
  setChatSearch,
  historyOpen,
  setHistoryOpen,
  searchOpen,
  setSearchOpen,
  visibleConversations,
  searchResults,
  setConfigOpen,
  setAccountOpen,
  setPrivacyOpen,
  setHelpOpen,
  setRenameOpen,
  setRenameTargetKey,
  setRenameValue,
}) => {
  return (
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
        <div className={styles.navSectionHeader} onClick={() => setHistoryOpen((v) => !v)} role="button" tabIndex={0}>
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
                    {!collapsed && <span className="navRowText">{isActive ? `[当前对话]${c.label}` : c.label}</span>}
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
            <Avatar size={28} style={{ background: '#1677ff', verticalAlign: 'middle' }} icon={<UserOutlined />} />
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
};

