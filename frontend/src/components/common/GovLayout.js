import React from 'react';
import GovNavigation from '../government/GovNavigation';

const GovLayout = ({ children }) => {
  return (
    <div className="app">
      <GovNavigation />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default GovLayout;
