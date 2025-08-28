import React, { useState, useEffect, useCallback } from 'react';
import SocialGraph from './components/SocialGraph';
import RecommendationPanel from './components/RecommendationPanel';
import Header from './components/Header';
import { generateSampleData } from './utils/sampleData';
import './App.css';

function App() {
  const [graphData, setGraphData] = useState(null);
  const [selectedNodes, setSelectedNodes] = useState([]);

  useEffect(() => {
    // Generate sample data on component mount
    const data = generateSampleData();
    setGraphData(data);
  }, []);

  const handleNodeSelect = useCallback((nodeId) => {
    setSelectedNodes(prev => {
      if (prev.includes(nodeId)) {
        return prev.filter(id => id !== nodeId);
      } else {
        return [...prev, nodeId];
      }
    });
  }, []);

  const handleNodeDeselect = useCallback((nodeId) => {
    setSelectedNodes(prev => prev.filter(id => id !== nodeId));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNodes([]);
  }, []);

  if (!graphData) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      <Header />
      <div className="main-content">
        <div className="graph-container">
          <SocialGraph
            data={graphData}
            selectedNodes={selectedNodes}
            onNodeSelect={handleNodeSelect}
            onNodeDeselect={handleNodeDeselect}
          />
        </div>
        <div className="sidebar">
          <RecommendationPanel
            selectedNodes={selectedNodes}
            graphData={graphData}
            onClearSelection={clearSelection}
          />
        </div>
      </div>
    </div>
  );
}

export default App; 