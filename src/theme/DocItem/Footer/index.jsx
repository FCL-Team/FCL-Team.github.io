import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import DocBuildInfo from '@site/src/components/DocBuildInfo';

export default function FooterWrapper(props) {
  return (
    <>
      <Footer {...props} />
      <DocBuildInfo />
    </>
  );
}
