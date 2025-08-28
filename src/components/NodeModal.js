import React from 'react';
import { X, Heart, HeartOff, User } from 'lucide-react';
import './NodeModal.css';

function NodeModal({ node, onClose }) {
  if (!node) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal node-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <User className="modal-icon" />
            <h2>{node.name}</h2>
          </div>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-content">
          <div className="section">
            <h3>Interests</h3>
            <div className="interests-list">
              {node.interests?.map((interest, index) => (
                <span key={index} className="badge badge-neutral">
                  {interest}
                </span>
              ))}
            </div>
          </div>

          <div className="section">
            <h3>Restaurants They Like</h3>
            <div className="restaurants-list">
              {node.likedRestaurants?.map((restaurant, index) => (
                <div key={index} className="restaurant-item liked">
                  <Heart className="restaurant-icon liked" size={16} />
                  <span>{restaurant}</span>
                </div>
              ))}
              {(!node.likedRestaurants || node.likedRestaurants.length === 0) && (
                <p className="no-data">No restaurants liked yet</p>
              )}
            </div>
          </div>

          <div className="section">
            <h3>Restaurants They Don't Like</h3>
            <div className="restaurants-list">
              {node.dislikedRestaurants?.map((restaurant, index) => (
                <div key={index} className="restaurant-item disliked">
                  <HeartOff className="restaurant-icon disliked" size={16} />
                  <span>{restaurant}</span>
                </div>
              ))}
              {(!node.dislikedRestaurants || node.dislikedRestaurants.length === 0) && (
                <p className="no-data">No restaurants disliked yet</p>
              )}
            </div>
          </div>

          {node.notes && (
            <div className="section">
              <h3>Notes</h3>
              <p className="notes">{node.notes}</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default NodeModal; 