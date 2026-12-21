import React from 'react';
import Translate from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import docContributors from '@site/src/data/docContributors.json';
import {formatDateTime} from '@site/src/utils/format';

export default function DocBuildInfo() {
  const {siteConfig, i18n} = useDocusaurusContext();
  const {metadata} = useDoc();
  const buildTime = siteConfig.customFields.buildTime;
  const authors = docContributors[metadata.source.replace(/^@site\//, '')] ?? [];

  return (
    <section className="fcl-doc-build">
      <p className="fcl-doc-build__meta">
        <Translate id="docs.build.lastBuilt" description="Docs footer build time label">
          最后构建
        </Translate>
        {' · '}
        <time dateTime={buildTime}>
          {formatDateTime(buildTime, i18n.currentLocale)}
        </time>
      </p>

      {authors.length > 0 && (
        <>
          <p className="fcl-doc-build__meta">
            <Translate
              id="docs.build.contributors"
              description="Docs footer contributors label">
              本页贡献者
            </Translate>
            {' · '}
            {authors.length}
          </p>

          <div className="fcl-contributors">
            {authors.map((person) => (
              <a
                key={person.login}
                className="fcl-contributor"
                href={person.url}
                target="_blank"
                rel="noreferrer"
                title={person.login}>
                <img
                  src={person.avatar}
                  alt={person.login}
                  width={44}
                  height={44}
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
