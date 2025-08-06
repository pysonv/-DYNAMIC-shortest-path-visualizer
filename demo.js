const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

// Demo graph data
const demoGraph = {
  nodes: [
    { id: 'A', x: 100, y: 100, label: 'Start' },
    { id: 'B', x: 200, y: 150, label: 'Node B' },
    { id: 'C', x: 300, y: 100, label: 'Node C' },
    { id: 'D', x: 400, y: 200, label: 'Node D' },
    { id: 'E', x: 150, y: 250, label: 'End' },
    { id: 'F', x: 350, y: 300, label: 'Node F' }
  ],
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'D', weight: 8 },
    { from: 'C', to: 'E', weight: 10 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'F', weight: 3 }
  ]
};

async function demo() {
  console.log('🚀 Starting Shortest Path Visualizer Demo\n');

  try {
    // 1. Set up the demo graph
    console.log('1. Setting up demo graph...');
    await axios.post(`${API_BASE}/graph`, demoGraph);
    console.log('✅ Demo graph created successfully\n');

    // 2. Test Dijkstra's algorithm
    console.log('2. Testing Dijkstra\'s algorithm (A to E)...');
    const dijkstraResult = await axios.post(`${API_BASE}/calculate-path`, {
      algorithm: 'dijkstra',
      start: 'A',
      end: 'E'
    });
    console.log('✅ Dijkstra\'s result:', {
      path: dijkstraResult.data.path,
      distance: dijkstraResult.data.distance,
      nodesVisited: dijkstraResult.data.visitedOrder.length
    });

    // 3. Test A* algorithm
    console.log('\n3. Testing A* algorithm (A to E)...');
    const astarResult = await axios.post(`${API_BASE}/calculate-path`, {
      algorithm: 'astar',
      start: 'A',
      end: 'E'
    });
    console.log('✅ A* result:', {
      path: astarResult.data.path,
      distance: astarResult.data.distance,
      nodesVisited: astarResult.data.visitedOrder.length
    });

    // 4. Test path to unreachable node
    console.log('\n4. Testing path to unreachable node (A to Z)...');
    const unreachableResult = await axios.post(`${API_BASE}/calculate-path`, {
      algorithm: 'dijkstra',
      start: 'A',
      end: 'Z'
    });
    console.log('✅ Unreachable node result:', {
      path: unreachableResult.data.path,
      distance: unreachableResult.data.distance
    });

    // 5. Add a new node and edge
    console.log('\n5. Adding new node and edge...');
    await axios.post(`${API_BASE}/add-node`, {
      id: 'G',
      x: 250,
      y: 350,
      label: 'New Node'
    });
    
    await axios.post(`${API_BASE}/add-edge`, {
      from: 'F',
      to: 'G',
      weight: 4
    });
    console.log('✅ New node G and edge F->G added');

    // 6. Test new path
    console.log('\n6. Testing new path (A to G)...');
    const newPathResult = await axios.post(`${API_BASE}/calculate-path`, {
      algorithm: 'astar',
      start: 'A',
      end: 'G'
    });
    console.log('✅ New path result:', {
      path: newPathResult.data.path,
      distance: newPathResult.data.distance,
      nodesVisited: newPathResult.data.visitedOrder.length
    });

    // 7. Get final graph state
    console.log('\n7. Final graph state...');
    const finalGraph = await axios.get(`${API_BASE}/graph`);
    console.log('✅ Final graph has', finalGraph.data.nodes.length, 'nodes and', finalGraph.data.edges.length, 'edges');

    console.log('\n🎉 Demo completed successfully!');
    console.log('\n📱 Open http://localhost:3000 in your browser to see the visualizer in action!');

  } catch (error) {
    console.error('❌ Demo failed:', error.response?.data || error.message);
  }
}

// Run the demo
demo();
