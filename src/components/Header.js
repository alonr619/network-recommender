import React from 'react';
import { Users, MapPin } from 'lucide-react';
import './Header.css';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <div className="logo">
            <Users className="logo-icon" />
            <h1>Network Recommender</h1>
          </div>
          <p className="tagline">Discover perfect outings with your social network</p>
        </div>
        <div className="header-right">
          <div className="header-stats">
            <div className="stat">
              <MapPin className="stat-icon" />
              <span>Restaurant Recommendations</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header; 