import React, { useState, useEffect } from 'react';
import { Users, Utensils, X, Star } from 'lucide-react';
import './RecommendationPanel.css';

function RecommendationPanel({ selectedNodes, graphData, onClearSelection, onShowRecommendations }) {
  const [recommendations, setRecommendations] = useState([]);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const selectedFriends = graphData?.nodes.filter(node => selectedNodes.includes(node.id)) || [];

  useEffect(() => {
    if (selectedNodes.length === 0) {
      setRecommendations([]);
      setShowRecommendations(false);
    }
  }, [selectedNodes]);

  const generateRecommendations = () => {
    if (selectedFriends.length === 0) return;

    // Collect all restaurant preferences
    const allLiked = new Set();
    const allDisliked = new Set();
    
    selectedFriends.forEach(friend => {
      friend.likedRestaurants?.forEach(restaurant => allLiked.add(restaurant));
      friend.dislikedRestaurants?.forEach(restaurant => allDisliked.add(restaurant));
    });

    // Filter out disliked restaurants
    const potentialRestaurants = Array.from(allLiked).filter(
      restaurant => !allDisliked.has(restaurant)
    );

    // Generate recommendations with scores
    const restaurantScores = potentialRestaurants.map(restaurant => {
      let score = 0;
      let likedBy = 0;
      
      selectedFriends.forEach(friend => {
        if (friend.likedRestaurants?.includes(restaurant)) {
          score += 2;
          likedBy++;
        }
      });

      // Bonus for restaurants liked by multiple people
      if (likedBy > 1) {
        score += (likedBy - 1) * 0.5;
      }

      return { restaurant, score, likedBy };
    });

    // Sort by score and take top 5
    const sortedRecommendations = restaurantScores
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    setRecommendations(sortedRecommendations);
    setShowRecommendations(true);
  };

  const getCommonInterests = () => {
    if (selectedFriends.length === 0) return [];
    
    const allInterests = selectedFriends.flatMap(friend => friend.interests || []);
    const interestCounts = {};
    
    allInterests.forEach(interest => {
      interestCounts[interest] = (interestCounts[interest] || 0) + 1;
    });

    return Object.entries(interestCounts)
      .filter(([_, count]) => count > 1)
      .sort(([_, a], [__, b]) => b - a)
      .map(([interest, count]) => ({ interest, count }));
  };

  const commonInterests = getCommonInterests();

  return (
    <div className="recommendation-panel">
      <div className="panel-header">
        <h2>Recommendations</h2>
        <p>Select friends to get restaurant recommendations</p>
      </div>

      {selectedNodes.length > 0 && (
        <div className="selected-friends">
          <h3>Selected Friends ({selectedNodes.length})</h3>
          <div className="friends-list">
            {selectedFriends.map(friend => (
              <div key={friend.id} className="friend-item">
                <div className="friend-info">
                  <div className="friend-avatar">
                    {friend.name.charAt(0)}
                  </div>
                  <span className="friend-name">{friend.name}</span>
                </div>
                <button 
                  className="remove-friend"
                  onClick={() => onClearSelection(friend.id)}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
          
          <button 
            className="btn btn-primary get-recommendations"
            onClick={generateRecommendations}
          >
            <Utensils size={18} />
            Get Recommendations
          </button>
        </div>
      )}

      {commonInterests.length > 0 && (
        <div className="common-interests">
          <h3>Common Interests</h3>
          <div className="interests-grid">
            {commonInterests.map(({ interest, count }) => (
              <div key={interest} className="interest-item">
                <span className="interest-name">{interest}</span>
                <span className="interest-count">{count} friends</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showRecommendations && recommendations.length > 0 && (
        <div className="recommendations">
          <h3>Restaurant Recommendations</h3>
          <div className="recommendations-list">
            {recommendations.map((rec, index) => (
              <div key={rec.restaurant} className="recommendation-item">
                <div className="recommendation-header">
                  <span className="recommendation-rank">#{index + 1}</span>
                  <span className="restaurant-name">{rec.restaurant}</span>
                  <div className="recommendation-score">
                    <Star size={16} className="star-icon" />
                    <span>{rec.score.toFixed(1)}</span>
                  </div>
                </div>
                <div className="recommendation-details">
                  <span className="liked-by">
                    Liked by {rec.likedBy} {rec.likedBy === 1 ? 'friend' : 'friends'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedNodes.length === 0 && (
        <div className="empty-state">
          <Users className="empty-icon" size={48} />
          <h3>No Friends Selected</h3>
          <p>Click on friends in the graph to select them and get restaurant recommendations.</p>
        </div>
      )}

      {selectedNodes.length > 0 && (
        <button 
          className="btn btn-secondary clear-selection"
          onClick={onClearSelection}
        >
          Clear Selection
        </button>
      )}
    </div>
  );
}

export default RecommendationPanel; 