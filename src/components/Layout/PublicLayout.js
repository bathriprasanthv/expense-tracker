import React from 'react';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import { Toast } from '../UI/UIComponents';
import { useApp } from '../../context/AppContext';

function PublicLayout({ children }) {
  const { toast, dismissToast } = useApp();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <Navbar />
      <main style={{ flex: '1 1 auto' }}>{children}</main>
      <Footer />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default PublicLayout;
