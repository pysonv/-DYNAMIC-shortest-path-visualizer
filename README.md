# Dynamic Shortest Path Visualizer

A real-time, interactive web application for visualizing shortest path algorithms with dynamic graph manipulation capabilities.

## 🚀 Features

### Core Functionality
- **Real-time Visualization**: Watch algorithms execute step-by-step with animated visual feedback
- **Multiple Algorithms**: Supports Dijkstra's and A* algorithms
- **Interactive Graph Editor**: Add, remove, and modify nodes and edges dynamically
- **Drag & Drop Interface**: Intuitive node positioning and manipulation
- **Real-time Updates**: Live synchronization across multiple browser sessions

### Visualization Features
- **Color-coded States**: Different colors for start, end, visited, path, and current nodes
- **Animated Path Finding**: Step-by-step visualization of algorithm execution
- **Edge Weight Display**: Visual representation of edge weights
- **Interactive Controls**: Start/stop, reset, and speed control for animations

### User Interface
- **Modern Design**: Clean, responsive interface with glassmorphism effects
- **Control Panel**: Comprehensive controls for graph manipulation and algorithm selection
- **Information Display**: Real-time statistics and algorithm performance metrics
- **Toast Notifications**: User feedback for all operations
- **Responsive Layout**: Works on desktop, tablet, and mobile devices

## 🛠️ Technology Stack

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **Socket.IO**: Real-time bidirectional communication
- **CORS**: Cross-origin resource sharing
- **Helmet**: Security middleware

### Frontend
- **Vanilla JavaScript**: No framework dependencies
- **HTML5 Canvas**: High-performance graphics rendering
- **CSS3**: Modern styling with animations and responsive design
- **Font Awesome**: Icon library
- **Google Fonts**: Typography

### Algorithms
- **Dijkstra's Algorithm**: Classic shortest path algorithm
- **A* Algorithm**: Heuristic-based pathfinding with Euclidean distance

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd shortest-path-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Production Build

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

## 🎯 Usage Guide

### Getting Started

1. **Create a Graph**
   - Click on the canvas to add nodes
   - Use the "Add Node" form for precise control
   - Generate a random graph using the "Random Graph" button

2. **Connect Nodes**
   - Use the "Add Edge" form to connect nodes
   - Set edge weights to represent distances or costs
   - Edges are directional (arrows show direction)

3. **Select Algorithm**
   - Choose between Dijkstra's or A* algorithm
   - Each algorithm has different characteristics and use cases

4. **Calculate Path**
   - Select start and end nodes from the dropdown menus
   - Click "Calculate Path" to begin visualization
   - Watch the algorithm execute in real-time

### Interactive Features

#### Canvas Operations
- **Left Click**: Add new node or select existing node
- **Drag**: Move nodes around the canvas
- **Right Click**: Delete nodes (with confirmation)

#### Control Panel
- **Algorithm Selection**: Choose between Dijkstra's and A* algorithms
- **Node Management**: Add nodes with custom IDs and labels
- **Edge Management**: Create weighted connections between nodes
- **Visualization Controls**: Start, stop, and reset path finding

#### Real-time Information
- **Path Length**: Number of nodes in the shortest path
- **Nodes Visited**: Total nodes explored during algorithm execution
- **Graph Statistics**: Total nodes and edges in the graph
- **Status Updates**: Current operation status and execution time

### Algorithm Comparison

#### Dijkstra's Algorithm
- **Best for**: Finding shortest paths in weighted graphs
- **Characteristics**: Guarantees optimal solution, explores all possible paths
- **Use case**: Navigation systems, network routing

#### A* Algorithm
- **Best for**: Finding shortest paths with heuristic guidance
- **Characteristics**: Uses heuristic to guide search, often faster than Dijkstra's
- **Use case**: Game pathfinding, robotics navigation

## 🔧 API Endpoints

### Graph Management
- `GET /api/graph` - Retrieve current graph data
- `POST /api/graph` - Update entire graph
- `POST /api/add-node` - Add a new node
- `POST /api/add-edge` - Add a new edge
- `DELETE /api/node/:id` - Remove a node
- `DELETE /api/edge/:from/:to` - Remove an edge

### Path Calculation
- `POST /api/calculate-path` - Calculate shortest path between two nodes

### WebSocket Events
- `graph-data` - Initial graph data
- `node-added` - New node added
- `edge-added` - New edge added
- `node-removed` - Node removed
- `edge-removed` - Edge removed
- `path-calculated` - Path calculation result

## 🎨 Customization

### Styling
The application uses CSS custom properties for easy theming. Modify `public/styles.css` to change:
- Color scheme
- Typography
- Layout dimensions
- Animation speeds

### Algorithm Parameters
Adjust algorithm behavior in `server.js`:
- Animation speed
- Heuristic functions
- Edge weight calculations

### Canvas Settings
Modify rendering parameters in `public/app.js`:
- Node size and appearance
- Edge styling
- Animation timing

## 🚀 Performance Optimization

### Large Graphs
- Limit node count for optimal performance
- Use A* algorithm for faster pathfinding
- Consider reducing animation speed for complex graphs

### Browser Compatibility
- Modern browsers with ES6+ support
- Canvas API support required
- WebSocket support for real-time features

## 🐛 Troubleshooting

### Common Issues

1. **Server won't start**
   - Check if port 3000 is available
   - Verify Node.js version (v14+)
   - Ensure all dependencies are installed

2. **Canvas not rendering**
   - Check browser console for JavaScript errors
   - Verify canvas element exists in DOM
   - Ensure WebGL/Canvas support is enabled

3. **Real-time features not working**
   - Check Socket.IO connection status
   - Verify server is running
   - Check browser WebSocket support

4. **Performance issues**
   - Reduce number of nodes/edges
   - Lower animation speed
   - Close other browser tabs

### Debug Mode
Enable debug logging by setting `NODE_ENV=development`:
```bash
NODE_ENV=development npm run dev
```

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions, issues, or feature requests:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the API documentation

## 🔮 Future Enhancements

- [ ] Additional algorithms (Bellman-Ford, Floyd-Warshall)
- [ ] 3D graph visualization
- [ ] Algorithm performance comparison
- [ ] Export/import graph data
- [ ] Custom heuristic functions
- [ ] Mobile touch support
- [ ] Undo/redo functionality
- [ ] Graph layout algorithms

---

**Built with ❤️ for algorithm visualization and education**
