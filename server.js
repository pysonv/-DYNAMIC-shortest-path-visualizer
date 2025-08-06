const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Graph data structure
let graphData = {
  nodes: [],
  edges: [],
  startNode: null,
  endNode: null
};

// Shortest path algorithms
class ShortestPathAlgorithms {
  static dijkstra(graph, start, end) {
    const distances = {};
    const previous = {};
    const unvisited = new Set();
    const visited = new Set();
    
    // Initialize distances
    graph.nodes.forEach(node => {
      distances[node.id] = Infinity;
      unvisited.add(node.id);
    });
    distances[start] = 0;
    
    const path = [];
    const visitedOrder = [];
    
    while (unvisited.size > 0) {
      // Find node with minimum distance
      let current = null;
      let minDistance = Infinity;
      
      for (const nodeId of unvisited) {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          current = nodeId;
        }
      }
      
      if (current === null || distances[current] === Infinity) break;
      
      unvisited.delete(current);
      visited.add(current);
      visitedOrder.push(current);
      
      if (current === end) break;
      
      // Update distances to neighbors
      const neighbors = graph.edges.filter(edge => edge.from === current);
      for (const edge of neighbors) {
        const neighbor = edge.to;
        if (unvisited.has(neighbor)) {
          const newDistance = distances[current] + edge.weight;
          if (newDistance < distances[neighbor]) {
            distances[neighbor] = newDistance;
            previous[neighbor] = current;
          }
        }
      }
    }
    
    // Reconstruct path
    let current = end;
    while (current !== null) {
      path.unshift(current);
      current = previous[current] || null;
    }
    
    return {
      path: path,
      distance: distances[end],
      visitedOrder: visitedOrder
    };
  }
  
  static aStar(graph, start, end) {
    const openSet = new Set([start]);
    const closedSet = new Set();
    const cameFrom = {};
    
    const gScore = {};
    const fScore = {};
    
    graph.nodes.forEach(node => {
      gScore[node.id] = Infinity;
      fScore[node.id] = Infinity;
    });
    
    gScore[start] = 0;
    fScore[start] = this.heuristic(start, end, graph);
    
    const visitedOrder = [];
    
    while (openSet.size > 0) {
      // Find node with lowest fScore
      let current = null;
      let lowestFScore = Infinity;
      
      for (const nodeId of openSet) {
        if (fScore[nodeId] < lowestFScore) {
          lowestFScore = fScore[nodeId];
          current = nodeId;
        }
      }
      
      if (current === end) {
        const path = this.reconstructPath(cameFrom, current);
        return {
          path: path,
          distance: gScore[end],
          visitedOrder: visitedOrder
        };
      }
      
      openSet.delete(current);
      closedSet.add(current);
      visitedOrder.push(current);
      
      const neighbors = graph.edges.filter(edge => edge.from === current);
      for (const edge of neighbors) {
        const neighbor = edge.to;
        
        if (closedSet.has(neighbor)) continue;
        
        const tentativeGScore = gScore[current] + edge.weight;
        
        if (!openSet.has(neighbor)) {
          openSet.add(neighbor);
        } else if (tentativeGScore >= gScore[neighbor]) {
          continue;
        }
        
        cameFrom[neighbor] = current;
        gScore[neighbor] = tentativeGScore;
        fScore[neighbor] = gScore[neighbor] + this.heuristic(neighbor, end, graph);
      }
    }
    
    return { path: [], distance: Infinity, visitedOrder: visitedOrder };
  }
  
  static heuristic(nodeA, nodeB, graph) {
    const nodeAObj = graph.nodes.find(n => n.id === nodeA);
    const nodeBObj = graph.nodes.find(n => n.id === nodeB);
    
    if (!nodeAObj || !nodeBObj) return 0;
    
    // Euclidean distance
    const dx = nodeAObj.x - nodeBObj.x;
    const dy = nodeAObj.y - nodeBObj.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  static reconstructPath(cameFrom, current) {
    const path = [current];
    while (cameFrom[current]) {
      current = cameFrom[current];
      path.unshift(current);
    }
    return path;
  }
}

// API Routes
app.get('/api/graph', (req, res) => {
  res.json(graphData);
});

app.post('/api/graph', (req, res) => {
  graphData = req.body;
  io.emit('graph-updated', graphData);
  res.json({ success: true, message: 'Graph updated successfully' });
});

app.post('/api/calculate-path', (req, res) => {
  const { algorithm, start, end } = req.body;
  
  if (!start || !end) {
    return res.status(400).json({ error: 'Start and end nodes are required' });
  }
  
  let result;
  switch (algorithm) {
    case 'dijkstra':
      result = ShortestPathAlgorithms.dijkstra(graphData, start, end);
      break;
    case 'astar':
      result = ShortestPathAlgorithms.aStar(graphData, start, end);
      break;
    default:
      return res.status(400).json({ error: 'Invalid algorithm' });
  }
  
  io.emit('path-calculated', {
    algorithm,
    result,
    start,
    end
  });
  
  res.json(result);
});

app.post('/api/add-node', (req, res) => {
  const { id, x, y, label } = req.body;
  const newNode = { id, x, y, label };
  
  if (graphData.nodes.find(n => n.id === id)) {
    return res.status(400).json({ error: 'Node already exists' });
  }
  
  graphData.nodes.push(newNode);
  io.emit('node-added', newNode);
  res.json(newNode);
});

app.post('/api/add-edge', (req, res) => {
  const { from, to, weight } = req.body;
  const newEdge = { from, to, weight };
  
  if (graphData.edges.find(e => e.from === from && e.to === to)) {
    return res.status(400).json({ error: 'Edge already exists' });
  }
  
  graphData.edges.push(newEdge);
  io.emit('edge-added', newEdge);
  res.json(newEdge);
});

app.delete('/api/node/:id', (req, res) => {
  const nodeId = req.params.id;
  
  // Remove node
  graphData.nodes = graphData.nodes.filter(n => n.id !== nodeId);
  
  // Remove connected edges
  graphData.edges = graphData.edges.filter(e => e.from !== nodeId && e.to !== nodeId);
  
  io.emit('node-removed', nodeId);
  res.json({ success: true, message: 'Node removed successfully' });
});

app.delete('/api/edge/:from/:to', (req, res) => {
  const { from, to } = req.params;
  
  graphData.edges = graphData.edges.filter(e => !(e.from === from && e.to === to));
  
  io.emit('edge-removed', { from, to });
  res.json({ success: true, message: 'Edge removed successfully' });
});

// Socket.IO event handlers
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('graph-data', graphData);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
  
  socket.on('request-path-calculation', (data) => {
    const { algorithm, start, end } = data;
    const result = ShortestPathAlgorithms[algorithm](graphData, start, end);
    socket.emit('path-result', result);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to use the visualizer`);
});

// Export for testing
module.exports = { ShortestPathAlgorithms };
