import React from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';

const CustomerLayout = ({ children, showFooter = true }) => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <Navbar />
    <main className="flex-1">{children}</main>
    {showFooter && <Footer />}
  </div>
);

export default CustomerLayout;
