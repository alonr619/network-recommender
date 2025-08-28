# Network Recommender

A sleek, modern React application that visualizes a social graph of friends and provides intelligent restaurant recommendations based on their preferences and interests.

## Features

### 🕸️ Interactive Social Graph
- **Force-directed graph visualization** using D3.js
- **Draggable nodes** representing friends
- **Zoom and pan** functionality for exploring the network
- **Visual selection** with highlighted nodes

### 👥 Friend Profiles
- **Detailed information** for each person
- **Interests and hobbies** displayed as badges
- **Restaurant preferences** (liked and disliked)
- **Personal notes** and descriptions
- **Double-click** any node to view full profile

### 🍽️ Smart Recommendations
- **Multi-friend selection** for group outings
- **Intelligent scoring** based on preferences
- **Conflict resolution** (filters out disliked restaurants)
- **Common interests** discovery
- **Top 5 recommendations** with scores

### 🎨 Modern UI/UX
- **Responsive design** that works on all devices
- **Smooth animations** and transitions
- **Intuitive interactions** with clear visual feedback
- **Professional color scheme** and typography

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd network-recommender
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## How to Use

### Exploring the Social Graph
1. **Navigate the graph** using mouse drag to pan and scroll to zoom
2. **Click on nodes** to select/deselect friends for recommendations
3. **Double-click nodes** to view detailed friend profiles
4. **Drag nodes** to rearrange the graph layout

### Getting Restaurant Recommendations
1. **Select friends** by clicking on their nodes in the graph
2. **View selected friends** in the right sidebar
3. **Click "Get Recommendations"** to generate restaurant suggestions
4. **Review recommendations** with scores and popularity metrics
5. **Discover common interests** among selected friends

### Understanding the Data
- **Node colors** represent different friend categories
- **Node sizes** indicate activity level or importance
- **Connections** show friendships and relationships
- **Restaurant scores** are calculated based on group preferences

## Technology Stack

- **Frontend**: React 18 with Hooks
- **Visualization**: D3.js for force-directed graphs
- **Styling**: Modern CSS with CSS variables
- **Icons**: Lucide React for beautiful icons
- **Build Tool**: Create React App

## Project Structure

```
src/
├── components/
│   ├── Header.js              # Application header
│   ├── SocialGraph.js         # D3.js graph visualization
│   ├── NodeModal.js           # Friend profile modal
│   ├── RecommendationPanel.js # Restaurant recommendations
│   └── *.css                  # Component stylesheets
├── utils/
│   └── sampleData.js          # Sample social network data
├── App.js                     # Main application component
├── index.js                   # Application entry point
└── *.css                      # Global styles
```

## Customization

### Adding New Friends
Edit `src/utils/sampleData.js` to add new nodes with:
- `id`: Unique identifier
- `name`: Display name
- `interests`: Array of interests
- `likedRestaurants`: Array of preferred restaurants
- `dislikedRestaurants`: Array of disliked restaurants
- `notes`: Personal description
- `color`: Node color
- `radius`: Node size

### Modifying the Graph
- Adjust force simulation parameters in `SocialGraph.js`
- Change link distances and node repulsion
- Modify zoom behavior and interaction settings

### Styling Changes
- Update CSS variables in `src/index.css`
- Modify component-specific styles in their respective CSS files
- Adjust color schemes and visual themes

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For questions or issues, please open an issue in the repository or contact the development team. 