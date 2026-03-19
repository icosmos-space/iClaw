import { createStyles } from 'antd-style';

export const useAppStyle = createStyles(({ token, css }) => {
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

