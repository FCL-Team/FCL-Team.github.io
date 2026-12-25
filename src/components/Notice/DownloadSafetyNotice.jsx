import React, {useCallback, useEffect, useState} from 'react';
import Translate from '@docusaurus/Translate';
import {Icon} from '@site/src/components/Icons';

/**
 * Site-wide download-safety announcement.
 *
 * Deliberately plain text: no cards, no badges, just short sentences. The
 * dismissal is remembered in localStorage, so a closed notice never reappears
 * on later visits. Bump NOTICE_VERSION only when the wording changes enough
 * that everyone should be told again.
 */
const STORAGE_KEY = 'fcl.notice.download-safety';
const NOTICE_VERSION = '1';

function isDismissed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === NOTICE_VERSION;
  } catch {
    // Private mode / storage disabled: show the notice again instead of hiding it.
    return false;
  }
}

export default function DownloadSafetyNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isDismissed()) {
      setVisible(true);
    }
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, NOTICE_VERSION);
    } catch {
      // Nothing else to do: the notice simply shows again next visit.
    }
  }, []);

  // Close on Escape and freeze background scrolling while it is open.
  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, dismiss]);

  if (!visible) {
    return null;
  }

  return (
    <div className="fcl-notice" role="presentation" onClick={dismiss}>
      <div
        className="fcl-notice__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fcl-notice-title"
        onClick={(event) => event.stopPropagation()}>
        <div className="fcl-notice__head">
          <span className="fcl-notice__badge">
            <Icon name="alert" size={18} />
          </span>
          <h3 className="fcl-notice__title" id="fcl-notice-title">
            <Translate id="notice.safety.title" description="Download safety notice heading">
              下载渠道安全提醒
            </Translate>
          </h3>
        </div>

        <div className="fcl-notice__body">
          <p className="fcl-notice__lead">
            <Translate id="notice.safety.intro" description="Download safety notice introduction">
              请只从下面列出的渠道获取 FCL。其他站点即便文件相同，也无法保证安全。
            </Translate>
          </p>

          <p className="fcl-notice__line">
            <Translate
              id="notice.safety.official"
              description="Official channel, one plain sentence">
              官方：fcl.miawa.cn（GitHub Pages：fcl-team.github.io），本仓库构建的站点，下载页直连 GitHub Release。
            </Translate>
          </p>

          <p className="fcl-notice__line">
            <Translate
              id="notice.safety.community"
              description="Community download site, one plain sentence">
              社区：foldcraftlauncher.cn，社区公认的下载站，完全开源，已稳定运营两年。
            </Translate>
          </p>

          <p className="fcl-notice__line fcl-notice__line--warn">
            <Translate
              id="notice.safety.fake"
              description="Impostor sites warning, one plain sentence">
              仿冒：fclstart.cn、fclmc.cn，冒用官方名义分发网盘资源。文件哈希与官方一致，但网盘链接和页面内容不受控，随时可能被替换成推广或捆绑包。
            </Translate>
          </p>
        </div>

        <button type="button" className="fcl-btn fcl-btn--primary fcl-notice__close" onClick={dismiss}>
          <Translate id="notice.safety.dismiss" description="Dismiss the download safety notice">
            我已知晓
          </Translate>
        </button>
      </div>
    </div>
  );
}
