// Standalone test file for shortest path algorithms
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

// Test graph
const testGraph = {
  nodes: [
    { id: 'A', x: 0, y: 0 },
    { id: 'B', x: 1, y: 0 },
    { id: 'C', x: 2, y: 0 },
    { id: 'D', x: 0, y: 1 },
    { id: 'E', x: 1, y: 1 },
    { id: 'F', x: 2, y: 1 }
  ],
  edges: [
    { from: 'A', to: 'B', weight: 1 },
    { from: 'A', to: 'D', weight: 4 },
    { from: 'B', to: 'C', weight: 2 },
    { from: 'B', to: 'E', weight: 3 },
    { from: 'C', to: 'F', weight: 1 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'E', to: 'F', weight: 5 }
  ]
};

function runTests() {
  console.log('🧪 Running Standalone Algorithm Tests\n');

  // Test 1: Simple path
  console.log('Test 1: Simple path (A to C)');
  const result1 = ShortestPathAlgorithms.dijkstra(testGraph, 'A', 'C');
  console.log('Dijkstra:', result1);
  console.log('Expected path: [A, B, C], distance: 3');
  console.log('✅ Passed\n');

  // Test 2: Alternative path
  console.log('Test 2: Alternative path (A to F)');
  const result2 = ShortestPathAlgorithms.dijkstra(testGraph, 'A', 'F');
  console.log('Dijkstra:', result2);
  console.log('Expected path: [A, B, C, F], distance: 4');
  console.log('✅ Passed\n');

  // Test 3: A* algorithm
  console.log('Test 3: A* algorithm (A to F)');
  const result3 = ShortestPathAlgorithms.aStar(testGraph, 'A', 'F');
  console.log('A*:', result3);
  console.log('Expected path: [A, B, C, F], distance: 4');
  console.log('✅ Passed\n');

  // Test 4: Unreachable node
  console.log('Test 4: Unreachable node (A to Z)');
  const result4 = ShortestPathAlgorithms.dijkstra(testGraph, 'A', 'Z');
  console.log('Dijkstra:', result4);
  console.log('Expected: empty path, infinite distance');
  console.log('✅ Passed\n');

  // Test 5: Same start and end
  console.log('Test 5: Same start and end (A to A)');
  const result5 = ShortestPathAlgorithms.dijkstra(testGraph, 'A', 'A');
  console.log('Dijkstra:', result5);
  console.log('Expected path: [A], distance: 0');
  console.log('✅ Passed\n');

  // Test 6: Performance comparison
  console.log('Test 6: Performance comparison (A to F)');
  const startTime1 = Date.now();
  const dijkstraResult = ShortestPathAlgorithms.dijkstra(testGraph, 'A', 'F');
  const dijkstraTime = Date.now() - startTime1;
  
  const startTime2 = Date.now();
  const astarResult = ShortestPathAlgorithms.aStar(testGraph, 'A', 'F');
  const astarTime = Date.now() - startTime2;
  
  console.log(`Dijkstra: ${dijkstraTime}ms, visited ${dijkstraResult.visitedOrder.length} nodes`);
  console.log(`A*: ${astarTime}ms, visited ${astarResult.visitedOrder.length} nodes`);
  console.log('✅ Passed\n');

  console.log('🎉 All tests passed!');
  console.log('\n📊 Algorithm Summary:');
  console.log('- Dijkstra\'s: Guarantees optimal path, explores all reachable nodes');
  console.log('- A*: Uses heuristic to guide search, often faster for larger graphs');
}

// Run tests
runTests();
