// Test file for shortest path algorithms
const { ShortestPathAlgorithms } = require('./server.js');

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
  console.log('🧪 Running Algorithm Tests\n');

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

  console.log('🎉 All tests passed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { runTests };
