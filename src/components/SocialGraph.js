import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import NodeModal from './NodeModal';
import './SocialGraph.css';

function SocialGraph({ data, selectedNodes, onNodeSelect, onNodeDeselect }) {
  const svgRef = useRef();
  const simulationRef = useRef();
  const [selectedNodeData, setSelectedNodeData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [tooltip, setTooltip] = useState({ show: false, content: '', x: 0, y: 0 });

  // Memoize the data to prevent unnecessary re-renders
  const memoizedData = useMemo(() => data, [data]);

  // Create stable callback references
  const handleNodeSelect = useCallback(onNodeSelect, [onNodeSelect]);
  const handleNodeDeselect = useCallback(onNodeDeselect, [onNodeDeselect]);

  // Memoize the tooltip content generator
  const generateTooltipContent = useCallback((node) => {
    const getCuisineFromRestaurant = (restaurant) => {
      // Simple cuisine detection based on restaurant names
      const name = restaurant.toLowerCase();
      if (name.includes('italian') || name.includes('trattoria') || name.includes('pasta') || name.includes('milano')) return 'Italian';
      if (name.includes('bbq') || name.includes('smokehouse') || name.includes('grill')) return 'BBQ';
      if (name.includes('thai') || name.includes('sushi') || name.includes('zen') || name.includes('asian')) return 'Asian';
      if (name.includes('mexican') || name.includes('taco') || name.includes('cantina') || name.includes('mariachi')) return 'Mexican';
      if (name.includes('french') || name.includes('bistro') || name.includes('patisserie') || name.includes('paris')) return 'French';
      if (name.includes('steak') || name.includes('prime')) return 'Steakhouse';
      if (name.includes('seafood') || name.includes('ocean') || name.includes('coastal') || name.includes('harbor')) return 'Seafood';
      if (name.includes('burger') || name.includes('joint') || name.includes('café') || name.includes('diner')) return 'Casual';
      return 'Other';
    };

    const likedCuisines = [...new Set((node.likedRestaurants || []).map(getCuisineFromRestaurant))];
    const dislikedCuisines = [...new Set((node.dislikedRestaurants || []).map(getCuisineFromRestaurant))];

    return `
      <div class="tooltip-header">
        <strong>${node.name}</strong>
      </div>
      <div class="tooltip-section">
        <div class="tooltip-label">Preferred Cuisines:</div>
        <div class="tooltip-content">${likedCuisines.length > 0 ? likedCuisines.join(', ') : 'None specified'}</div>
      </div>
      <div class="tooltip-section">
        <div class="tooltip-label">Preferred Restaurants:</div>
        <div class="tooltip-content">${(node.likedRestaurants || []).slice(0, 3).join(', ')}${(node.likedRestaurants || []).length > 3 ? '...' : ''}</div>
      </div>
      <div class="tooltip-section">
        <div class="tooltip-label">Disliked Cuisines:</div>
        <div class="tooltip-content">${dislikedCuisines.length > 0 ? dislikedCuisines.join(', ') : 'None specified'}</div>
      </div>
      <div class="tooltip-section">
        <div class="tooltip-label">Disliked Restaurants:</div>
        <div class="tooltip-content">${(node.dislikedRestaurants || []).slice(0, 3).join(', ')}${(node.dislikedRestaurants || []).length > 3 ? '...' : ''}</div>
      </div>
    `;
  }, []);

  // Initialize the graph only once when data changes
  useEffect(() => {
    if (!memoizedData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    // Create simulation
    const simulation = d3.forceSimulation(memoizedData.nodes)
      .force("link", d3.forceLink(memoizedData.links).id(d => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(30));

    // Store simulation reference
    simulationRef.current = simulation;

    // Create zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Create container for zoom
    const container = svg.append("g");

    // Create links
    const links = container.append("g")
      .selectAll("line")
      .data(memoizedData.links)
      .enter().append("line")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 2)
      .attr("opacity", 0.6);

    // Create nodes
    const nodes = container.append("g")
      .selectAll("g")
      .data(memoizedData.nodes)
      .enter().append("g")
      .attr("class", "node")
      .call(d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    // Add circles to nodes
    nodes.append("circle")
      .attr("r", d => d.radius || 20)
      .attr("fill", d => {
        if (selectedNodes.includes(d.id)) {
          return "#6366f1";
        }
        return d.color || "#94a3b8";
      })
      .attr("stroke", d => selectedNodes.includes(d.id) ? "#4f46e5" : "#64748b")
      .attr("stroke-width", d => selectedNodes.includes(d.id) ? 3 : 2)
      .attr("cursor", "pointer");

    // Add text labels
    nodes.append("text")
      .text(d => d.name)
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-size", "12px")
      .attr("font-weight", "500")
      .attr("fill", "white")
      .attr("pointer-events", "none");

    // Add click handler
    nodes.on("click", (event, d) => {
      if (selectedNodes.includes(d.id)) {
        handleNodeDeselect(d.id);
      } else {
        handleNodeSelect(d.id);
      }
    });

    // Add double click handler for node details
    nodes.on("dblclick", (event, d) => {
      setSelectedNodeData(d);
      setShowModal(true);
    });

    // Add hover handlers for tooltip
    nodes.on("mouseenter", (event, d) => {
      const tooltipContent = generateTooltipContent(d);
      setTooltip({
        show: true,
        content: tooltipContent,
        x: event.pageX + 10,
        y: event.pageY - 10
      });
    });

    nodes.on("mouseleave", () => {
      setTooltip({ show: false, content: '', x: 0, y: 0 });
    });

    // Update simulation on tick
    simulation.on("tick", () => {
      links
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);

      nodes
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Cleanup
    return () => {
      if (simulationRef.current) {
        simulationRef.current.stop();
      }
    };
  }, [memoizedData, handleNodeSelect, handleNodeDeselect, generateTooltipContent]); // Include generateTooltipContent

  // Update node colors and sizes when selection changes (without recreating the graph)
  useEffect(() => {
    if (!svgRef.current || !simulationRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll(".node circle")
      .attr("r", d => {
        const baseRadius = d.radius || 20;
        if (selectedNodes.includes(d.id)) {
          return baseRadius * 1.5; // Make selected nodes 50% bigger
        }
        return baseRadius;
      })
      .attr("fill", d => {
        if (selectedNodes.includes(d.id)) {
          return "#6366f1";
        }
        return d.color || "#94a3b8";
      })
      .attr("stroke", d => selectedNodes.includes(d.id) ? "#4f46e5" : "#64748b")
      .attr("stroke-width", d => selectedNodes.includes(d.id) ? 3 : 2);

    // Update text size for selected nodes
    svg.selectAll(".node text")
      .attr("font-size", d => selectedNodes.includes(d.id) ? "14px" : "12px")
      .attr("font-weight", d => selectedNodes.includes(d.id) ? "600" : "500");
  }, [selectedNodes]);

  return (
    <div className="social-graph">
      <svg ref={svgRef} width="100%" height="100%">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      </svg>
      
      {tooltip.show && (
        <div 
          className="node-tooltip"
          style={{
            left: tooltip.x,
            top: tooltip.y
          }}
          dangerouslySetInnerHTML={{ __html: tooltip.content }}
        />
      )}
      
      {showModal && selectedNodeData && (
        <NodeModal
          node={selectedNodeData}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default SocialGraph; 