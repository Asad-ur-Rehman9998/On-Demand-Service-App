import React from 'react';
import ProviderNavbar from '../ProviderNavbar';
import Footer from '../Footer';

const ProviderLayout = ({ children, showFooter = true }) => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <ProviderNavbar />
    <main className="flex-1">{children}</main>
    {showFooter && <Footer />}
  </div>
);

export default ProviderLayout;
