import { DocsEnvironmentProvider, type DocsLocation } from 'vhcopress/renderer';
import { DocsIndex, DocsThemeSwitch, DocsViewer, type DocsCollection } from 'vhcopress/viewer';
import { Link } from '../router';
import { applyTheme, useDocsTheme } from '../theme';
import { useMountEffect } from '../useMountEffect';

const docs: DocsCollection = {
  id: 'docs', docsBase: '/docs', indexFile: '/docs-index.json', searchIndexFile: '/docs-search-index.json',
  title: 'vh-adlc documentation',
  description: 'Install the plugin, take a feature from spec to pull request, and look up operations, commands and tested hosts.',
  trustedHtml: true,
};

const repository = {
  url: 'https://github.com/michielvha/vh-adlc',
  version: 'v0.78.0',
  stars: 2,
  forks: 0,
};

interface Props {
  location: DocsLocation;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

export function DocsShell({ location, navigate }: Props) {
  const { theme, choose } = useDocsTheme();
  useMountEffect(() => { applyTheme(theme); });
  const scrollHeader = {
    title: 'vh-adlc',
    home: '/',
    brand: <img src="/vhco.png" alt="" width={28} height={28} />,
    actions: <DocsThemeSwitch theme={theme} onThemeChange={choose} />,
  };
  const footer = (
    <footer className="docs-footer">
      <span>vh-adlc is released under the Apache License 2.0 by VH &amp; Co.</span>
      <a href="https://github.com/michielvha/vh-adlc/tree/main/docs">Edit on GitHub</a>
    </footer>
  );
  const home = /^\/docs\/?$/.test(location.pathname);
  return (
    <DocsEnvironmentProvider value={{ location, navigate, Link, theme, scrollHeader, repository, footer }}>
      {home ? <DocsIndex collection={docs} /> : <DocsViewer collection={docs} />}
    </DocsEnvironmentProvider>
  );
}
